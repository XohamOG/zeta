const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const musicRoutes = require('./routes/music');
const artistRoutes = require('./routes/artists');
const eventRoutes = require('./routes/events');
const blockchainRoutes = require('./routes/blockchain');
const analyticsRoutes = require('./routes/analytics');
const mockRoutes = require('./routes/mock');
const aiRoutes = require('./routes/ai');
const musicDataRoutes = require('./routes/musicData');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const { connectDB } = require('./config/database');
const { connectRedis } = require('./config/redis');

// Initialize services
let googleAIService, musicDataAggregator;
async function initializeServices() {
  try {
    const { default: GoogleAIService } = await import('./services/GoogleAIService.js');
    const { default: MusicDataAggregator } = await import('./services/MusicDataAggregator.js');
    
    googleAIService = new GoogleAIService();
    musicDataAggregator = new MusicDataAggregator();
    
    console.log('✅ AI and Music services initialized');
  } catch (error) {
    console.error('⚠️ Failed to initialize services:', error.message);
  }
}

// Initialize Express app
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Connect to databases
connectDB();
connectRedis();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Logging
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/music', musicRoutes);
app.use('/api/artists', artistRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/blockchain', blockchainRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/mock', mockRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/music-data', musicDataRoutes);

// Socket.io for real-time features
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Join user to their personal room for notifications
  socket.on('join-user-room', (userId) => {
    socket.join(`user-${userId}`);
  });
  
  // Handle music streaming events
  socket.on('track-play', (data) => {
    // Broadcast to other users in the same room
    socket.broadcast.emit('track-activity', data);
  });
  
  // Handle real-time chat during events
  socket.on('event-chat', (data) => {
    io.to(`event-${data.eventId}`).emit('new-message', data);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware (should be last)
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: 'The requested endpoint does not exist'
  });
});

const PORT = process.env.PORT || 5000;

// Initialize services and start server
async function startServer() {
  await initializeServices();
  
  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🎵 ZetaChain Multichain Event Ticketing Platform`);
    console.log(`🤖 AI-Powered Fan Engagement System Active`);
    console.log(`🎤 Multi-Platform Music Data Aggregation Ready`);
  });
}

startServer().catch(error => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

module.exports = app;
