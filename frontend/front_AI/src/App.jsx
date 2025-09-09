import React, { useState } from 'react';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Handle sending a message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;
    
    const userMessage = inputValue;
    setInputValue('');
    
    // Add user message to chat
    setMessages(prev => [...prev, { text: userMessage, isUser: true }]);
    setIsLoading(true);
    
    try {
      // Send request to backend
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: userMessage, history: [] })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Add AI response to chat
        setMessages(prev => [...prev, { text: data.reply, isUser: false }]);
      } else {
        // Handle error
        setMessages(prev => [...prev, { 
          text: '⚠️ Something went wrong. Please try again.',
          isUser: false,
          isError: true
        }]);
      }
    } catch {
      setMessages(prev => [...prev, { 
        text: '⚠️ Network error. Please check your connection.',
        isUser: false,
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>AI Chatbox</h2>
        <p className="subtitle">Powered by Google Gemini</p>
      </div>
      
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            <p>👋 Hello! How can I help you today?</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div 
              key={index} 
              className={`message ${message.isUser ? 'user-message' : 'ai-message'} ${message.isError ? 'error-message' : ''}`}
            >
              <div className="message-bubble">
                <p>{message.text}</p>
              </div>
              <div className="avatar">
                {message.isUser ? '👤' : '🤖'}
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="message ai-message">
            <div className="message-bubble">AI is typing...</div>
            <div className="avatar">🤖</div>
          </div>
        )}
      </div>
      
      <form onSubmit={handleSendMessage} className="input-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
        />
        <button type="submit" disabled={!inputValue.trim() || isLoading}>
          {isLoading ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
}

export default App;