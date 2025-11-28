import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { messageAPI } from '../services/api';
import type { Message } from '../types';
import './Chat.css';

const Chat: React.FC = () => {
  const { user, logout } = useAuth();
  const [receiverId, setReceiverId] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isConversationLoaded, setIsConversationLoaded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadConversation = useCallback(async () => {
    if (!receiverId.trim()) {
      setMessages([]);
      setIsConversationLoaded(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await messageAPI.getConversation(receiverId.trim());
      if (Array.isArray(response.data)) {
        setMessages(response.data);
        setIsConversationLoaded(true);
      }
    } catch (err: any) {
      // Only show error, don't let it trigger logout
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load conversation';
      setError(errorMessage);
      setIsConversationLoaded(false);
      // Don't clear messages on error, keep existing ones
    } finally {
      setLoading(false);
    }
  }, [receiverId]);

  // Auto-refresh messages every 3 seconds when conversation is loaded
  useEffect(() => {
    if (isConversationLoaded && receiverId.trim()) {
      const interval = setInterval(() => {
        loadConversation();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isConversationLoaded, receiverId, loadConversation]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !receiverId.trim()) return;

    setError('');
    try {
      await messageAPI.sendMessage(receiverId.trim(), message.trim());
      setMessage('');
      // Reload conversation after sending
      await loadConversation();
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to send message';
      setError(errorMessage);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>Chat Application</h2>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
          <button onClick={logout} className="logout-button">
            Logout
          </button>
        </div>
      </div>

      <div className="chat-main">
        <div className="chat-sidebar">
          <div className="receiver-input-section">
            <h3>Start Conversation</h3>
            <input
              type="text"
              placeholder="Enter Receiver ID"
              value={receiverId}
              onChange={(e) => setReceiverId(e.target.value)}
              className="receiver-input"
            />
            <button 
              onClick={loadConversation} 
              className="load-button" 
              disabled={!receiverId.trim() || loading}
            >
              {loading ? 'Loading...' : 'Load Conversation'}
            </button>
          </div>
        </div>

        <div className="chat-content">
          {error && <div className="error-message">{error}</div>}
          
          {!receiverId ? (
            <div className="empty-state">
              <p>Enter a Receiver ID to start a conversation</p>
            </div>
          ) : (
            <>
              <div className="messages-container">
                {loading && messages.length === 0 ? (
                  <div className="loading">Loading messages...</div>
                ) : messages.length === 0 ? (
                  <div className="empty-state">No messages yet. Start the conversation!</div>
                ) : (
                  messages.map((msg) => {
                    const isOwnMessage = msg.senderId === user?.id;
                    return (
                      <div
                        key={msg._id}
                        className={`message ${isOwnMessage ? 'own-message' : 'other-message'}`}
                      >
                        <div className="message-content">
                          <p>{msg.message}</p>
                          <span className="message-time">{formatDate(msg.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="message-form">
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="message-input"
                />
                <button type="submit" className="send-button" disabled={!message.trim()}>
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;

