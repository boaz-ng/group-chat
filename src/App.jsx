import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [ws, setWs] = useState(null);
  const [clientId, setClientId] = useState(null);
  const [userName, setUserName] = useState('');
  const [joined, setJoined] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [isAssistantThinking, setIsAssistantThinking] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Connect to WebSocket server
    // Use current hostname so it works with localhost or IP address
    const wsHost = window.location.hostname;
    const websocket = new WebSocket(`ws://${wsHost}:3000`);

    websocket.onopen = () => {
      console.log('Connected to server');
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case 'init':
          setClientId(data.clientId);
          setMessages(data.history);
          setUsers(data.users);
          break;

        case 'user_joined':
          setUsers(prev => [...prev, { id: data.userId, name: data.userName }]);
          setMessages(prev => [...prev, {
            id: Date.now(),
            type: 'system',
            content: `${data.userName} joined the chat`,
            timestamp: new Date().toISOString(),
          }]);
          break;

        case 'user_left':
          setUsers(prev => prev.filter(u => u.id !== data.userId));
          setMessages(prev => [...prev, {
            id: Date.now(),
            type: 'system',
            content: `${data.userName} left the chat`,
            timestamp: new Date().toISOString(),
          }]);
          break;

        case 'user_message':
        case 'assistant_message':
          setMessages(prev => [...prev, data]);
          setIsAssistantThinking(false);
          break;

        case 'assistant_thinking':
          setIsAssistantThinking(true);
          break;

        case 'user_typing':
          if (data.isTyping) {
            setTypingUsers(prev => new Set(prev).add(data.userName));
          } else {
            setTypingUsers(prev => {
              const newSet = new Set(prev);
              newSet.delete(data.userName);
              return newSet;
            });
          }
          break;

        case 'error':
          setMessages(prev => [...prev, data]);
          setIsAssistantThinking(false);
          break;

        default:
          console.log('Unknown message type:', data.type);
      }
    };

    websocket.onclose = () => {
      console.log('Disconnected from server');
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    setWs(websocket);

    return () => {
      websocket.close();
    };
  }, []);

  const handleJoin = (e) => {
    e.preventDefault();
    if (userName.trim() && ws) {
      ws.send(JSON.stringify({
        type: 'join',
        name: userName.trim(),
      }));
      setJoined(true);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (inputMessage.trim() && ws) {
      ws.send(JSON.stringify({
        type: 'message',
        content: inputMessage.trim(),
      }));
      setInputMessage('');

      // Stop typing indicator
      ws.send(JSON.stringify({
        type: 'typing',
        isTyping: false,
      }));
    }
  };

  const handleInputChange = (e) => {
    setInputMessage(e.target.value);

    if (ws && joined) {
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Send typing indicator
      ws.send(JSON.stringify({
        type: 'typing',
        isTyping: true,
      }));

      // Stop typing after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        ws.send(JSON.stringify({
          type: 'typing',
          isTyping: false,
        }));
      }, 2000);
    }
  };

  if (!joined) {
    return (
      <div className="join-container">
        <div className="join-card">
          <h1>Multi-User Claude Chat</h1>
          <p>Collaborate with others in real-time with Claude AI</p>
          <form onSubmit={handleJoin}>
            <input
              type="text"
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              autoFocus
            />
            <button type="submit" disabled={!userName.trim()}>
              Join Chat
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="sidebar">
        <h2>Online Users ({users.length})</h2>
        <ul className="user-list">
          {users.map(user => (
            <li key={user.id} className={user.id === clientId ? 'current-user' : ''}>
              <span className="user-indicator"></span>
              {user.name} {user.id === clientId && '(You)'}
            </li>
          ))}
        </ul>
      </div>

      <div className="chat-container">
        <div className="chat-header">
          <h1>Multi-User Claude Chat</h1>
          <p>Welcome, {userName}!</p>
        </div>

        <div className="messages-container">
          {messages.map((msg, index) => (
            <div
              key={msg.id || index}
              className={`message ${msg.type === 'user_message' ? 'user-message' : ''} ${
                msg.type === 'assistant_message' ? 'assistant-message' : ''
              } ${msg.type === 'system' ? 'system-message' : ''} ${
                msg.type === 'error' ? 'error-message' : ''
              } ${msg.userId === clientId ? 'own-message' : ''}`}
            >
              {msg.type === 'user_message' && (
                <div className="message-header">
                  <strong>{msg.userName}</strong>
                  <span className="timestamp">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              )}
              {msg.type === 'assistant_message' && (
                <div className="message-header">
                  <strong>Claude</strong>
                  <span className="timestamp">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              )}
              <div className="message-content">
                {msg.content}
              </div>
            </div>
          ))}

          {isAssistantThinking && (
            <div className="message assistant-message">
              <div className="message-header">
                <strong>Claude</strong>
              </div>
              <div className="message-content typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          {typingUsers.size > 0 && (
            <div className="typing-status">
              {Array.from(typingUsers).join(', ')} {typingUsers.size === 1 ? 'is' : 'are'} typing...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="input-container" onSubmit={handleSendMessage}>
          <input
            type="text"
            placeholder="Type a message..."
            value={inputMessage}
            onChange={handleInputChange}
            autoFocus
          />
          <button type="submit" disabled={!inputMessage.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
