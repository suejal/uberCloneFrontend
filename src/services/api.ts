import axios from 'axios';
import { User, Vehicle, Driver, Ride, FareEstimate } from '../types';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (userData: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role?: string;
  }) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Users API
export const usersAPI = {
  updateProfile: async (userData: Partial<User>) => {
    const response = await api.put('/users/profile', userData);
    return response.data;
  },

  updateLocation: async (location: { latitude: number; longitude: number; address?: string }) => {
    const response = await api.put('/users/location', location);
    return response.data;
  },
};

// Vehicles API
export const vehiclesAPI = {
  getAll: async (): Promise<Vehicle[]> => {
    const response = await api.get('/vehicles');
    return response.data;
  },

  getByType: async (type: string): Promise<Vehicle> => {
    const response = await api.get(`/vehicles/${type}`);
    return response.data;
  },

  getFareEstimate: async (data: {
    vehicleType: string;
    distance: number;
    duration: number;
  }): Promise<FareEstimate> => {
    const response = await api.post('/vehicles/fare-estimate', data);
    return response.data;
  },
};

// Drivers API
export const driversAPI = {
  register: async (driverData: {
    licenseNumber: string;
    vehicleType: string;
    vehicleDetails: any;
    documents: any;
  }) => {
    const response = await api.post('/drivers/register', driverData);
    return response.data;
  },

  getProfile: async (): Promise<Driver> => {
    const response = await api.get('/drivers/profile');
    return response.data;
  },

  updateStatus: async (status: { isOnline?: boolean; isAvailable?: boolean }) => {
    const response = await api.put('/drivers/status', status);
    return response.data;
  },

  updateLocation: async (location: { latitude: number; longitude: number; address?: string }) => {
    const response = await api.put('/drivers/location', location);
    return response.data;
  },

  getNearby: async (params: {
    latitude: number;
    longitude: number;
    vehicleType?: string;
    radius?: number;
  }): Promise<Driver[]> => {
    const response = await api.get('/drivers/nearby', { params });
    return response.data;
  },
};

// Rides API
export const ridesAPI = {
  request: async (rideData: {
    vehicleType: string;
    pickup: {
      latitude: number;
      longitude: number;
      address: string;
    };
    destination: {
      latitude: number;
      longitude: number;
      address: string;
    };
    paymentMethod?: string;
    notes?: string;
  }) => {
    const response = await api.post('/rides/request', rideData);
    return response.data;
  },

  accept: async (rideId: string) => {
    const response = await api.put(`/rides/${rideId}/accept`);
    return response.data;
  },

  updateStatus: async (rideId: string, status: string) => {
    const response = await api.put(`/rides/${rideId}/status`, { status });
    return response.data;
  },

  getMyRides: async (): Promise<Ride[]> => {
    const response = await api.get('/rides/my-rides');
    return response.data;
  },

  getRideDetails: async (rideId: string): Promise<Ride> => {
    const response = await api.get(`/rides/${rideId}`);
    return response.data;
  },
};

export default api;
