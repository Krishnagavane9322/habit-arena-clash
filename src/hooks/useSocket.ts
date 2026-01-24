import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface ChatMessage {
  _id: string;
  battle: string;
  user: {
    _id: string;
    username: string;
    avatar?: string;
  };
  message: string;
  type: 'text' | 'system' | 'achievement';
  createdAt: string;
}

export function useSocket(battleId: string, userId: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  
  useEffect(() => {
    // Connect to WebSocket server
    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      transports: ['websocket', 'polling'],
      withCredentials: true
    });
    
    setSocket(newSocket);
    
    // Connection handlers
    newSocket.on('connect', () => {
      console.log('Connected to WebSocket');
      setIsConnected(true);
      newSocket.emit('join-battle', { battleId, userId });
    });
    
    newSocket.on('disconnect', () => {
      console.log('Disconnected from WebSocket');
      setIsConnected(false);
    });
    
    // Message handlers
    newSocket.on('previous-messages', (msgs: ChatMessage[]) => {
      setMessages(msgs);
    });
    
    newSocket.on('new-message', (msg: ChatMessage) => {
      setMessages(prev => [...prev, msg]);
    });
    
    newSocket.on('error', (error: { message: string }) => {
      console.error('Socket error:', error);
    });
    
    // Cleanup
    return () => {
      newSocket.emit('leave-battle', { battleId, userId });
      newSocket.disconnect();
    };
  }, [battleId, userId]);
  
  const sendMessage = useCallback((message: string) => {
    if (socket && message.trim()) {
      socket.emit('send-message', { battleId, userId, message: message.trim() });
    }
  }, [socket, battleId, userId]);
  
  return { messages, sendMessage, isConnected };
}
