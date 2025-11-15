# Multi-User Claude Chat

A real-time collaborative chat application where multiple users can interact with Claude AI simultaneously. Built with React, Node.js, WebSocket, and the Anthropic API.

## Features

- **Real-time Collaboration**: Multiple users can chat with Claude in the same conversation
- **Live Updates**: See messages from other users and Claude's responses instantly
- **User Presence**: See who's online and when they're typing
- **Persistent History**: All users see the complete conversation history
- **Beautiful UI**: Modern, responsive design with smooth animations

## Architecture

### Backend (`server/index.js`)
- Express server with WebSocket support
- Anthropic Claude API integration
- Manages conversation history
- Broadcasts messages to all connected clients
- Handles user connections and disconnections

### Frontend (`src/`)
- React application with real-time WebSocket connection
- Chat interface with message history
- User presence indicators
- Typing indicators
- Responsive design

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- An Anthropic API key (get one at https://console.anthropic.com/)

### Installation

1. **Clone the repository** (if not already done):
   ```bash
   git clone <your-repo-url>
   cd group-chat
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Anthropic API key:
   ```
   ANTHROPIC_API_KEY=your_actual_api_key_here
   PORT=3000
   ```

### Running the Application

1. **Start both server and client** (recommended):
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:3000
   - Frontend dev server on http://localhost:5173

2. **Or run them separately**:

   Terminal 1 - Backend:
   ```bash
   npm run server
   ```

   Terminal 2 - Frontend:
   ```bash
   npm run client
   ```

3. **Open your browser**:
   Navigate to http://localhost:5173

4. **Test multi-user collaboration**:
   - Open the app in multiple browser windows or tabs
   - Each window represents a different user
   - Enter different names for each user
   - Start chatting!

### Accessing from Multiple Computers (Local Network)

The app is now configured to work across your local network! Anyone on the same WiFi/network can access it.

**On the host computer** (where the server is running):

1. Find your local IP address:
   ```bash
   # On Linux/Mac:
   hostname -I
   # or
   ifconfig | grep "inet "

   # On Windows:
   ipconfig
   ```
   Look for something like `192.168.1.x` or `10.0.0.x`

2. Start the app as usual:
   ```bash
   npm run dev
   ```

3. Share your IP address with others. The app will show:
   ```
   ➜  Local:   http://localhost:5173/
   ➜  Network: http://YOUR_IP:5173/
   ```

**On other computers** (same network):

1. Open a browser and go to: `http://YOUR_IP:5173`
   - Replace `YOUR_IP` with the host computer's IP address
   - Example: `http://192.168.1.100:5173`

2. Enter your name and start chatting!

**Note**: Make sure:
- Both computers are on the same WiFi/network
- Your firewall allows connections on ports 3000 and 5173
- The host computer keeps the app running

## Usage

1. **Join the chat**:
   - Enter your name when prompted
   - Click "Join Chat"

2. **Send messages**:
   - Type your message in the input box
   - Press Enter or click "Send"
   - All users will see your message
   - Claude will respond to the conversation

3. **See other users**:
   - The sidebar shows all online users
   - Green dot indicates active users
   - Your name is highlighted in blue

4. **Collaboration features**:
   - All users share the same conversation history
   - Anyone can ask questions to Claude
   - Claude's responses are visible to everyone
   - See when others are typing

## Project Structure

```
group-chat/
├── server/
│   └── index.js           # WebSocket server + Claude API
├── src/
│   ├── App.jsx            # Main React component
│   ├── App.css            # Styles
│   ├── main.jsx           # React entry point
│   └── index.css          # Global styles
├── index.html             # HTML template
├── vite.config.js         # Vite configuration
├── package.json           # Dependencies and scripts
├── .env.example           # Environment variables template
└── README.md              # This file
```

## Technologies Used

- **Frontend**:
  - React 18
  - Vite (build tool)
  - WebSocket API
  - CSS3 with animations

- **Backend**:
  - Node.js
  - Express
  - WebSocket (ws library)
  - Anthropic SDK (@anthropic-ai/sdk)

## How It Works

1. **Connection**: When users open the app, a WebSocket connection is established with the server
2. **Join**: Users enter their name and join the chat room
3. **Messaging**: When a user sends a message:
   - The message is sent to the server via WebSocket
   - Server broadcasts it to all connected clients
   - Server sends the conversation to Claude API
   - Claude's response is broadcast to all users
4. **Real-time Updates**: All events (messages, typing, joins, leaves) are synchronized across all clients

## Customization

### Change Claude Model

Edit `server/index.js` line 96:
```javascript
model: 'claude-sonnet-4-20250514',  // Change to your preferred model
```

### Adjust Port

Edit `.env`:
```
PORT=3000  # Change to your preferred port
```

### Modify Max Tokens

Edit `server/index.js` line 97:
```javascript
max_tokens: 4096,  // Adjust as needed
```

## Troubleshooting

### "Cannot connect to server"
- Make sure the backend server is running (`npm run server`)
- Check that PORT in `.env` matches the WebSocket connection in `App.jsx`

### "API key error"
- Verify your Anthropic API key in `.env`
- Ensure you have API credits available

### "Module not found"
- Run `npm install` to install all dependencies
- Delete `node_modules` and `package-lock.json`, then run `npm install` again

## Security Notes

- Never commit your `.env` file or API keys to version control
- The `.gitignore` file excludes `.env` by default
- In production, use environment variables instead of `.env` files
- Consider adding authentication for production use
- Implement rate limiting to prevent API abuse

## Future Enhancements

- User authentication and private rooms
- Message persistence with a database
- File/image sharing capabilities
- Markdown rendering for Claude's responses
- Message editing and deletion
- Admin controls and moderation
- Mobile app version

## License

MIT

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.
