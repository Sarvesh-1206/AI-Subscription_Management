import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { initializeCronService } from './services/cronService.js';
import User from './models/User.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  },
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
  });
});

// Socket.io connection handling
io.on('connection', async (socket) => {
  // 1. Log every connection attempt for debugging
  console.log(`📡 New connection attempt: ${socket.id}`);

  // Extract user ID from handshake auth
  const userId = socket.handshake.auth?.userId;

  if (userId) {
    try {
      // 2. Map userId to socketId in Database
      await User.findByIdAndUpdate(userId, { socketId: socket.id });
      console.log(`✅ SUCCESS: User ${userId} mapped to socket ${socket.id}`);

      // Join user to their personal room
      socket.join(`user-${userId}`);
    } catch (err) {
      console.error(`❌ DB Error mapping socket: ${err.message}`);
    }
  } else {
    console.log("⚠️ WARNING: Connection established but no userId provided in handshake");
  }

  // Handle disconnect
  socket.on('disconnect', async () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
    if (userId) {
      try {
        // 3. Only clear socketId if it's still the SAME socket that disconnected
        // This prevents a "refresh" from wiping a newly created socket ID
        const currentUser = await User.findById(userId);
        if (currentUser && currentUser.socketId === socket.id) {
          await User.findByIdAndUpdate(userId, { socketId: null });
          console.log(`🗑️ Cleared socketId for user ${userId}`);
        }
      } catch (err) {
        console.error("Error clearing socketId:", err);
      }
    }
  });

  // Handle subscription updates across all user's tabs
  socket.on('subscription-updated', () => {
    if (userId) {
      io.to(`user-${userId}`).emit('subscription-refresh');
    }
  });
});

// ... (rest of the server code)

// Initialize cron service with Socket.io instance
initializeCronService(io);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Server error',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
