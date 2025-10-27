import { Server } from 'socket.io';

interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  conversationId?: string;
  timestamp: Date;
}

export const setupSocket = (io: Server) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Handle chat messages
    socket.on('chat-message', async (msg: ChatMessage) => {
      try {
        // Broadcast the user message to all clients in the room
        io.emit('chat-message', {
          ...msg,
          timestamp: new Date().toISOString(),
        });

        // Simulate AI processing (in real implementation, this would call the AI service)
        setTimeout(() => {
          const aiResponse: ChatMessage = {
            id: Date.now().toString(),
            content: 'This is a simulated AI response. In a real implementation, this would come from the AI service.',
            role: 'assistant',
            conversationId: msg.conversationId,
            timestamp: new Date(),
          };
          
          // Broadcast AI response to all clients
          io.emit('chat-message', {
            ...aiResponse,
            timestamp: new Date().toISOString(),
          });
        }, 1000);

      } catch (error) {
        console.error('Error handling chat message:', error);
        socket.emit('chat-error', {
          message: 'Failed to process message',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    });

    // Handle joining conversation rooms
    socket.on('join-conversation', (conversationId: string) => {
      socket.join(`conversation-${conversationId}`);
      console.log(`Client ${socket.id} joined conversation ${conversationId}`);
    });

    // Handle leaving conversation rooms
    socket.on('leave-conversation', (conversationId: string) => {
      socket.leave(`conversation-${conversationId}`);
      console.log(`Client ${socket.id} left conversation ${conversationId}`);
    });

    // Handle typing indicators
    socket.on('typing', (data: { conversationId: string; isTyping: boolean }) => {
      socket.to(`conversation-${data.conversationId}`).emit('typing', {
        userId: socket.id,
        isTyping: data.isTyping,
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });

    // Send welcome message
    socket.emit('connected', {
      message: 'Connected to AI Chat Server',
      timestamp: new Date().toISOString(),
    });
  });
};