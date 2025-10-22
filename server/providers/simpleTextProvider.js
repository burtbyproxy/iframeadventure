import { TextProvider } from './textProvider.js'

/**
 * Simple rule-based text provider for demonstration.
 * Replace this with AI/LLM providers for more sophisticated responses.
 */
export class SimpleTextProvider extends TextProvider {
  constructor() {
    super()
    this.locations = {
      start: {
        description: 'You are standing in a dark forest. Paths lead north and east.',
        urls: ['https://www.example.com']
      },
      north: {
        description: 'You enter a bright clearing with a mysterious portal.',
        urls: ['https://www.wikipedia.org', 'https://en.wikipedia.org/wiki/Adventure_game']
      },
      east: {
        description: 'You find yourself at the edge of a vast ocean.',
        urls: ['https://www.nationalgeographic.com']
      },
      portal: {
        description: 'You step through the portal and find yourself in a digital realm!',
        urls: ['https://github.com', 'https://www.github.com']
      }
    }
  }

  async generateResponse(action, gameState) {
    const lowercaseAction = action.toLowerCase().trim()
    const currentContext = gameState.currentContext || 'start'

    // Check for navigation commands
    if (lowercaseAction.includes('north') || lowercaseAction.includes('go north')) {
      return this.createResponse('north', this.locations.north.description)
    }

    if (lowercaseAction.includes('east') || lowercaseAction.includes('go east')) {
      return this.createResponse('east', this.locations.east.description)
    }

    if (lowercaseAction.includes('portal') || lowercaseAction.includes('enter portal')) {
      if (currentContext === 'north') {
        return this.createResponse('portal', this.locations.portal.description)
      } else {
        return this.createResponse(currentContext, 'You don\'t see a portal here.')
      }
    }

    if (lowercaseAction.includes('look') || lowercaseAction.includes('examine')) {
      const location = this.locations[currentContext] || this.locations.start
      return this.createResponse(currentContext, `You look around. ${location.description}`)
    }

    if (lowercaseAction.includes('help')) {
      return this.createResponse(
        currentContext,
        'Available commands: look, go north, go east, enter portal (when available), help'
      )
    }

    // Default response
    const responses = [
      'Interesting choice. What happens next?',
      'You try that, but nothing obvious happens.',
      'The world responds to your action in mysterious ways.',
      'You sense something shifting around you.',
      'Perhaps try a different approach?'
    ]

    return this.createResponse(
      currentContext,
      responses[Math.floor(Math.random() * responses.length)]
    )
  }

  createResponse(context, text) {
    const location = this.locations[context] || this.locations.start
    const urls = location.urls || this.locations.start.urls
    const iframeUrl = urls[Math.floor(Math.random() * urls.length)]

    return {
      text,
      context,
      iframeUrl
    }
  }
}
