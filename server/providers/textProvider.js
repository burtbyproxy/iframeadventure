/**
 * Base class for text generation providers.
 * Implement this interface to create custom text generation providers.
 */
export class TextProvider {
  /**
   * Generate a response based on user action and game state
   * @param {string} action - The user's input action
   * @param {Object} gameState - Current game state with history and context
   * @returns {Promise<{text: string, context?: string, iframeUrl?: string}>}
   */
  async generateResponse(action, gameState) {
    throw new Error('generateResponse must be implemented by subclass')
  }
}
