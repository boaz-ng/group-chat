import express from 'express';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3000;

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Store connected clients and conversation history
const clients = new Map();
const conversationHistory = [];

// Broadcast message to all connected clients
function broadcast(message, excludeClient = null) {
  const messageStr = JSON.stringify(message);
  clients.forEach((client, ws) => {
    if (ws !== excludeClient && ws.readyState === 1) {
      ws.send(messageStr);
    }
  });
}

// Handle WebSocket connections
wss.on('connection', (ws) => {
  const clientId = uuidv4();
  console.log(`New client connected: ${clientId}`);

  // Send client their ID and current conversation history
  ws.send(JSON.stringify({
    type: 'init',
    clientId,
    history: conversationHistory,
    users: Array.from(clients.values()).map(c => ({ id: c.id, name: c.name })),
  }));

  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data.toString());

      switch (message.type) {
        case 'join':
          // User joined with a name
          const userName = message.name || `User ${clients.size + 1}`;
          clients.set(ws, { id: clientId, name: userName, ws });

          // Notify all clients about the new user
          broadcast({
            type: 'user_joined',
            userId: clientId,
            userName,
          });

          console.log(`${userName} (${clientId}) joined`);
          break;

        case 'message':
          // User sent a message
          const userMessage = {
            id: uuidv4(),
            type: 'user_message',
            userId: clientId,
            userName: clients.get(ws)?.name || 'Unknown',
            content: message.content,
            timestamp: new Date().toISOString(),
          };

          conversationHistory.push(userMessage);
          broadcast(userMessage);

          console.log(`Message from ${userMessage.userName}: ${message.content}`);

          // Get Claude's response
          try {
            // Build messages for Claude API
            const claudeMessages = conversationHistory
              .filter(msg => msg.type === 'user_message' || msg.type === 'assistant_message')
              .map(msg => ({
                role: msg.type === 'user_message' ? 'user' : 'assistant',
                content: msg.content,
              }));

            // Send "Claude is thinking" indicator
            broadcast({
              type: 'assistant_thinking',
            });

            const response = await anthropic.messages.create({
              model: 'claude-sonnet-4-20250514',
              max_tokens: 4096,
              messages: claudeMessages,
            });

            const assistantMessage = {
              id: uuidv4(),
              type: 'assistant_message',
              content: response.content[0].text,
              timestamp: new Date().toISOString(),
            };

            conversationHistory.push(assistantMessage);
            broadcast(assistantMessage);

            console.log(`Claude responded: ${assistantMessage.content.substring(0, 100)}...`);
          } catch (error) {
            console.error('Error calling Claude API:', error);
            const errorMessage = {
              id: uuidv4(),
              type: 'error',
              content: `Error: ${error.message}`,
              timestamp: new Date().toISOString(),
            };
            broadcast(errorMessage);
          }
          break;

        case 'typing':
          // User is typing, broadcast to others
          broadcast({
            type: 'user_typing',
            userId: clientId,
            userName: clients.get(ws)?.name || 'Unknown',
            isTyping: message.isTyping,
          }, ws);
          break;

        default:
          console.log('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Error handling message:', error);
    }
  });

  ws.on('close', () => {
    const client = clients.get(ws);
    if (client) {
      console.log(`Client disconnected: ${client.name} (${clientId})`);
      clients.delete(ws);

      // Notify all clients about the disconnection
      broadcast({
        type: 'user_left',
        userId: clientId,
        userName: client.name,
      });
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', clients: clients.size });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`WebSocket server ready for connections`);
});
