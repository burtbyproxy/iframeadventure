import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
  const [gameId, setGameId] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [iframeUrl, setIframeUrl] = useState('https://www.example.com')
  const logRef = useRef(null)

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    // Start a new game on load
    startNewGame()
  }, [])

  const startNewGame = async () => {
    try {
      const response = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      const data = await response.json()
      setGameId(data.gameId)
      setMessages([{ type: 'system', text: data.message }])
    } catch (error) {
      setMessages([{ type: 'error', text: 'Failed to start game. Please refresh.' }])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || !gameId) return

    const userInput = input.trim()
    setInput('')
    
    // Add user message to log
    setMessages(prev => [...prev, { type: 'user', text: `> ${userInput}` }])

    try {
      const response = await fetch('/api/game/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, action: userInput })
      })
      const data = await response.json()
      
      // Add response to log
      setMessages(prev => [...prev, { type: 'game', text: data.response }])
      
      // Update iframe URL if provided
      if (data.iframeUrl) {
        setIframeUrl(data.iframeUrl)
      }
    } catch (error) {
      setMessages(prev => [...prev, { type: 'error', text: 'Error processing action.' }])
    }
  }

  return (
    <div className="app">
      <iframe 
        src={iframeUrl}
        className="background-iframe"
        title="Adventure Background"
      />
      
      <div className="terminal-overlay">
        <div className="terminal-header">
          IFRAME ADVENTURE
        </div>
        
        <div className="terminal-log" ref={logRef}>
          {messages.map((msg, idx) => (
            <div key={idx} className={`message message-${msg.type}`}>
              {msg.text}
            </div>
          ))}
        </div>
        
        <form onSubmit={handleSubmit} className="terminal-input-wrapper">
          <span className="prompt">$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="terminal-input"
            placeholder="Enter command..."
            autoFocus
          />
        </form>
      </div>
    </div>
  )
}

export default App
