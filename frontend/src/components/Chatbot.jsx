import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import Message from './Message';
import '../styles/ChatBot.css';

const ChatBot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! I can answer questions about travel bookings based on our FAQ document. Ask me anything about flights, trains, or cabs!',
      timestamp: new Date(),
      metadata: null
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!input.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      sender: 'user',
      text: input,
      timestamp: new Date(),
      metadata: null
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('/api/chat', {
        question: input
      });

      const botMessage = {
        id: messages.length + 2,
        sender: 'bot',
        text: response.data.answer,
        timestamp: new Date(),
        metadata: {
          source: response.data.source,
          confidence: response.data.confidence
        }
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: messages.length + 2,
        sender: 'bot',
        text: 'Sorry, I encountered an error processing your question. Please try again.',
        timestamp: new Date(),
        metadata: { source: 'error', confidence: 'none' }
      };
      setMessages(prev => [...prev, errorMessage]);
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: 1,
        sender: 'bot',
        text: 'Chat cleared. How can I help you?',
        timestamp: new Date(),
        metadata: null
      }
    ]);
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <h2>📚 Travel FAQ Chatbot</h2>
        <p>Ask questions about flights, trains, and cab bookings</p>
        <button onClick={handleClear} className="clear-button">
          Clear Chat
        </button>
      </div>

      <div className="messages-container">
        {messages.map(message => (
          <Message key={message.id} message={message} />
        ))}
        {loading && (
          <div className="message bot-message">
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about travel bookings..."
          disabled={loading}
          className="message-input"
        />
        <button type="submit" disabled={loading || !input.trim()} className="send-button">
          {loading ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
};

export default ChatBot;