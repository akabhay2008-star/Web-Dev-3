require('dotenv').config();

const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const setupChatSocket = require('./socket/chatSocket');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('[server] Fatal error: JWT_SECRET is missing from environment variables.');
    process.exit(1);
  }

  try {
    await connectDB();
  } catch (err) {
    console.error('[server] Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  setupChatSocket(io);

  server.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    console.log('[server] Shutting down gracefully...');
    io.close();
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
