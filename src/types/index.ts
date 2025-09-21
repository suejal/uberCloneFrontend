export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'rider' | 'driver';
  profilePicture?: string;
  isVerified: boolean;
  rating: number;
  totalRides: number;
  location?: Location;
}

export interface Location {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
  address: string;
}

export interface Vehicle {
  _id: string;
  type: 'economy' | 'premium' | 'suv' | 'luxury';
  name: string;
  description: string;
  capacity: number;
  basePrice: number;
  pricePerKm: number;
  pricePerMinute: number;
  image: string;
  features: string[];
  isActive: boolean;
}

export interface Driver {
  _id: string;
  user: User;
  licenseNumber: string;
  vehicleType: string;
  vehicleDetails: {
    make: string;
    model: string;
    year: number;
    color: string;
    plateNumber: string;
  };
  isOnline: boolean;
  isAvailable: boolean;
  currentLocation: Location;
  rating: number;
  totalRides: number;
  isVerified: boolean;
}

export interface Ride {
  _id: string;
  rider: User;
  driver?: Driver;
  vehicleType: string;
  pickup: {
    location: Location;
    address: string;
    timestamp: string;
  };
  destination: {
    location: Location;
    address: string;
  };
  status: 'requested' | 'accepted' | 'driver_arrived' | 'in_progress' | 'completed' | 'cancelled';
  fare: {
    baseFare: number;
    distanceFare: number;
    timeFare: number;
    total: number;
  };
  distance: number;
  duration: {
    estimated: number;
    actual: number;
  };
  paymentMethod: 'cash' | 'card' | 'wallet';
  rating?: {
    riderRating?: number;
    driverRating?: number;
  };
  notes: string;
  timestamps: {
    requested: string;
    accepted?: string;
    driverArrived?: string;
    started?: string;
    completed?: string;
    cancelled?: string;
  };
}

export interface FareEstimate {
  vehicleType: string;
  vehicleName: string;
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  total: number;
  estimatedTime: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface RideState {
  currentRide: Ride | null;
  rideHistory: Ride[];
  isLoading: boolean;
  fareEstimates: FareEstimate[];
}

export interface MapLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface RouteInfo {
  distance: number;
  duration: number;
  polyline: string;
}
