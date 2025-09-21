import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { MapLocation } from '../types';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinDriverLocation: (location: MapLocation) => void;
  joinRide: (rideId: string) => void;
  requestRide: (rideData: any) => void;
  acceptRide: (rideData: any) => void;
  updateLocation: (data: { rideId: string; location: MapLocation }) => void;
  onNewRideRequest: (callback: (rideData: any) => void) => void;
  onRideAccepted: (callback: (rideData: any) => void) => void;
  onDriverLocation: (callback: (data: any) => void) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, token } = useAuth();

  useEffect(() => {
    if (user && token) {
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: {
          token,
        },
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        setIsConnected(false);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [user, token]);

  const joinDriverLocation = (location: MapLocation) => {
    if (socket && user?.role === 'driver') {
      socket.emit('join-driver', location);
    }
  };

  const joinRide = (rideId: string) => {
    if (socket) {
      socket.emit('join-ride', rideId);
    }
  };

  const requestRide = (rideData: any) => {
    if (socket) {
      socket.emit('request-ride', rideData);
    }
  };

  const acceptRide = (rideData: any) => {
    if (socket) {
      socket.emit('accept-ride', rideData);
    }
  };

  const updateLocation = (data: { rideId: string; location: MapLocation }) => {
    if (socket) {
      socket.emit('location-update', data);
    }
  };

  const onNewRideRequest = (callback: (rideData: any) => void) => {
    if (socket) {
      socket.on('new-ride-request', callback);
      return () => socket.off('new-ride-request', callback);
    }
  };

  const onRideAccepted = (callback: (rideData: any) => void) => {
    if (socket) {
      socket.on('ride-accepted', callback);
      return () => socket.off('ride-accepted', callback);
    }
  };

  const onDriverLocation = (callback: (data: any) => void) => {
    if (socket) {
      socket.on('driver-location', callback);
      return () => socket.off('driver-location', callback);
    }
  };

  const value: SocketContextType = {
    socket,
    isConnected,
    joinDriverLocation,
    joinRide,
    requestRide,
    acceptRide,
    updateLocation,
    onNewRideRequest,
    onRideAccepted,
    onDriverLocation,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
