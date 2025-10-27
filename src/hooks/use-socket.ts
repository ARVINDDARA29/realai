'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  conversationId?: string;
  timestamp: string;
}

export const useSocket = (url: string = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000') => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(url, {
      transports: ['websocket', 'polling'],
    });

    const socket = socketRef.current;

    // Connection events
    socket.on('connect', () => {
      console.log('Connected to socket server');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from socket server');
      setIsConnected(false);
    });

    // Chat message events
    socket.on('chat-message', (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);
    });

    // Error events
    socket.on('chat-error', (error: { message: string; error: string }) => {
      console.error('Socket error:', error);
    });

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [url]);

  // Send chat message
  const sendMessage = (message: Omit<ChatMessage, 'timestamp'>) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('chat-message', message);
    }
  };

  // Join conversation room
  const joinConversation = (conversationId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('join-conversation', conversationId);
    }
  };

  // Leave conversation room
  const leaveConversation = (conversationId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('leave-conversation', conversationId);
    }
  };

  // Send typing indicator
  const sendTypingIndicator = (conversationId: string, isTyping: boolean) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('typing', { conversationId, isTyping });
    }
  };

  return {
    isConnected,
    messages,
    sendMessage,
    joinConversation,
    leaveConversation,
    sendTypingIndicator,
    socket: socketRef.current,
  };
};