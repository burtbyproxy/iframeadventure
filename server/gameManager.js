import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export class GameManager {
  constructor(textProvider) {
    this.textProvider = textProvider
    this.runsDir = path.join(__dirname, '../runs')
    this.maxRunsPerCleanup = 100 // Maximum number of run files before cleanup
    this.maxRunAge = 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    this.ensureRunsDirectory()
  }

  async ensureRunsDirectory() {
    try {
      await fs.access(this.runsDir)
    } catch {
      await fs.mkdir(this.runsDir, { recursive: true })
    }
  }

  generateGameId() {
    return `game_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  }

  getGameFilePath(gameId) {
    // Validate gameId to prevent path traversal
    if (!gameId || typeof gameId !== 'string' || !/^game_\d+_[a-z0-9]+$/.test(gameId)) {
      throw new Error('Invalid gameId format')
    }
    // Use basename to ensure no path traversal and explicitly construct safe path
    const safeGameId = path.basename(gameId)
    return path.join(this.runsDir, `${safeGameId}.json`)
  }

  async startNewGame() {
    const gameId = this.generateGameId()
    const initialState = {
      gameId,
      startTime: new Date().toISOString(),
      lastUpdateTime: new Date().toISOString(),
      history: [],
      currentContext: 'start'
    }

    await this.saveGameState(gameId, initialState)
    await this.performCleanup()
    
    return gameId
  }

  async saveGameState(gameId, state) {
    const filePath = this.getGameFilePath(gameId)
    state.lastUpdateTime = new Date().toISOString()
    await fs.writeFile(filePath, JSON.stringify(state, null, 2))
  }

  async getGameState(gameId) {
    try {
      const filePath = this.getGameFilePath(gameId)
      const data = await fs.readFile(filePath, 'utf-8')
      return JSON.parse(data)
    } catch (error) {
      return null
    }
  }

  async processAction(gameId, action) {
    const gameState = await this.getGameState(gameId)
    
    if (!gameState) {
      throw new Error('Game not found')
    }

    // Add action to history
    gameState.history.push({
      timestamp: new Date().toISOString(),
      type: 'user',
      content: action
    })

    // Generate response using text provider
    const response = await this.textProvider.generateResponse(action, gameState)
    
    // Add response to history
    gameState.history.push({
      timestamp: new Date().toISOString(),
      type: 'game',
      content: response.text
    })

    // Update context if provided
    if (response.context) {
      gameState.currentContext = response.context
    }

    // Save updated state
    await this.saveGameState(gameId, gameState)

    return {
      response: response.text,
      iframeUrl: response.iframeUrl
    }
  }

  async performCleanup() {
    try {
      const files = await fs.readdir(this.runsDir)
      const gameFiles = files.filter(f => f.endsWith('.json'))

      // Check if cleanup is needed
      if (gameFiles.length <= this.maxRunsPerCleanup) {
        return
      }

      // Get file stats
      const fileStats = await Promise.all(
        gameFiles.map(async (file) => {
          const filePath = path.join(this.runsDir, file)
          const stats = await fs.stat(filePath)
          return { file, mtime: stats.mtime.getTime() }
        })
      )

      // Sort by modification time (oldest first)
      fileStats.sort((a, b) => a.mtime - b.mtime)

      // Delete old files
      const now = Date.now()
      let deleted = 0

      for (const { file, mtime } of fileStats) {
        // Delete if too old or if we need to reduce file count
        if (now - mtime > this.maxRunAge || gameFiles.length - deleted > this.maxRunsPerCleanup) {
          const filePath = path.join(this.runsDir, file)
          await fs.unlink(filePath)
          deleted++
        }
      }

      if (deleted > 0) {
        console.log(`Cleaned up ${deleted} old game files`)
      }
    } catch (error) {
      console.error('Error during cleanup:', error)
    }
  }
}
