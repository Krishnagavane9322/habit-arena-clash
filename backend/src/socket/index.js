const socketIO = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const redisClient = require('../config/redis');
const ChatMessage = require('../models/ChatMessage');

function initializeSocket(server) {
  const io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:8080',
      methods: ['GET', 'POST'],
      credentials: true
    },
    transports: ['websocket', 'polling']
  });
  
  // Setup Redis adapter for horizontal scaling
  try {
    const pubClient = redisClient.getPublisher();
    const subClient = redisClient.getSubscriber();
    io.adapter(createAdapter(pubClient, subClient));
    console.log('Socket.IO Redis adapter initialized for horizontal scaling');
  } catch (error) {
    console.warn('Redis adapter not available, Socket.IO will run in single-instance mode');
  }
  
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    
    // Join battle room
    socket.on('join-battle', async ({ battleId, userId }) => {
      try {
        socket.join(`battle-${battleId}`);
        console.log(`User ${userId} joined battle ${battleId}`);
        
        // Load recent messages (last 50)
        const messages = await ChatMessage.find({ battle: battleId })
          .populate('user', 'username avatar')
          .sort({ createdAt: -1 })
          .limit(50)
          .lean();
        
        socket.emit('previous-messages', messages.reverse());
        
        // Notify others
        socket.to(`battle-${battleId}`).emit('user-joined', {
          userId,
          timestamp: new Date()
        });
      } catch (error) {
        console.error('Error joining battle:', error);
        socket.emit('error', { message: 'Failed to join battle chat' });
      }
    });
    
    // Send message
    socket.on('send-message', async ({ battleId, userId, message }) => {
      try {
        if (!message || !message.trim()) {
          return;
        }
        
        const chatMessage = await ChatMessage.create({
          battle: battleId,
          user: userId,
          message: message.trim(),
          type: 'text'
        });
        
        await chatMessage.populate('user', 'username avatar');
        
        // Broadcast to all users in the battle room
        io.to(`battle-${battleId}`).emit('new-message', chatMessage);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });
    
    // Leave battle room
    socket.on('leave-battle', ({ battleId, userId }) => {
      socket.leave(`battle-${battleId}`);
      socket.to(`battle-${battleId}`).emit('user-left', {
        userId,
        timestamp: new Date()
      });
      console.log(`User ${userId} left battle ${battleId}`);
    });
    
    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
  
  return io;
}

module.exports = initializeSocket;
