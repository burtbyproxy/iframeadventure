import express from 'express'
import cors from 'cors'
import { GameManager } from './gameManager.js'
import { SimpleTextProvider } from './providers/simpleTextProvider.js'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Initialize game manager with text provider
const textProvider = new SimpleTextProvider()
const gameManager = new GameManager(textProvider)

// Start a new game
app.post('/api/game/start', async (req, res) => {
  try {
    const gameId = await gameManager.startNewGame()
    res.json({
      gameId,
      message: 'Welcome to Iframe Adventure! You find yourself in a mysterious place. What do you do?'
    })
  } catch (error) {
    console.error('Error starting game:', error)
    res.status(500).json({ error: 'Failed to start game' })
  }
})

// Process game action
app.post('/api/game/action', async (req, res) => {
  try {
    const { gameId, action } = req.body
    
    if (!gameId || !action) {
      return res.status(400).json({ error: 'Missing gameId or action' })
    }

    const result = await gameManager.processAction(gameId, action)
    res.json(result)
  } catch (error) {
    console.error('Error processing action:', error)
    res.status(500).json({ error: 'Failed to process action' })
  }
})

// Get game state
app.get('/api/game/:gameId', async (req, res) => {
  try {
    const { gameId } = req.params
    const gameState = await gameManager.getGameState(gameId)
    
    if (!gameState) {
      return res.status(404).json({ error: 'Game not found' })
    }
    
    res.json(gameState)
  } catch (error) {
    console.error('Error getting game state:', error)
    res.status(500).json({ error: 'Failed to get game state' })
  }
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
