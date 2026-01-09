import React from 'react';

const Message = ({ message }) => {
  const isBot = message.sender === 'bot';
  
  return (
    <div className={`message ${isBot ? 'bot-message' : 'user-message'}`}>
      <div className="message-header">
        <strong>{isBot ? '🤖 Bot' : '👤 You'}</strong>
        <span className="message-time">
          {new Date(message.timestamp).toLocaleTimeString()}
        </span>
      </div>
      <div className="message-content">
        {message.text}
      </div>
      {message.metadata && (
        <div className="message-metadata">
          <small>
            Source: {message.metadata.source} | 
            Confidence: {message.metadata.confidence}
          </small>
        </div>
      )}
    </div>
  );
};

export default Message;