import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Card,
  CardContent,
  Alert,
  Autocomplete,
  Chip,
  AppBar,
  Toolbar,
  IconButton,
} from '@mui/material';
import { ArrowBack, LocationOn, MyLocation } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Map from '../components/Map';
import { MapLocation, Vehicle, FareEstimate } from '../types';
import { vehiclesAPI, ridesAPI } from '../services/api';
import { getCurrentLocation, geocodeAddress, calculateRoute } from '../utils/maps';

const BookRide: React.FC = () => {
  const navigate = useNavigate();
  const [pickup, setPickup] = useState<MapLocation | null>(null);
  const [destination, setDestination] = useState<MapLocation | null>(null);
  const [pickupAddress, setPickupAddress] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fareEstimates, setFareEstimates] = useState<FareEstimate[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'locations' | 'vehicles' | 'booking'>('locations');

  useEffect(() => {
    loadVehicles();
    getCurrentUserLocation();
  }, []);

  const loadVehicles = async () => {
    try {
      const vehicleData = await vehiclesAPI.getAll();
      setVehicles(vehicleData);
    } catch (err) {
      console.error('Failed to load vehicles:', err);
    }
  };

  const getCurrentUserLocation = async () => {
    try {
      const location = await getCurrentLocation();
      setPickup(location);
      // You might want to reverse geocode to get the address
    } catch (err) {
      console.error('Failed to get current location:', err);
    }
  };

  const handlePickupAddressChange = async (address: string) => {
    setPickupAddress(address);
    if (address.length > 3) {
      try {
        const location = await geocodeAddress(address);
        setPickup(location);
      } catch (err) {
        console.error('Geocoding failed:', err);
      }
    }
  };

  const handleDestinationAddressChange = async (address: string) => {
    setDestinationAddress(address);
    if (address.length > 3) {
      try {
        const location = await geocodeAddress(address);
        setDestination(location);
      } catch (err) {
        console.error('Geocoding failed:', err);
      }
    }
  };

  const calculateFares = async () => {
    if (!pickup || !destination) return;

    setLoading(true);
    try {
      const routeInfo = await calculateRoute(pickup, destination);
      const estimates: FareEstimate[] = [];

      for (const vehicle of vehicles) {
        const estimate = await vehiclesAPI.getFareEstimate({
          vehicleType: vehicle.type,
          distance: routeInfo.distance / 1000, // Convert to km
          duration: routeInfo.duration,
        });
        estimates.push(estimate);
      }

      setFareEstimates(estimates);
      setStep('vehicles');
    } catch (err) {
      setError('Failed to calculate fares');
    } finally {
      setLoading(false);
    }
  };

  const handleBookRide = async () => {
    if (!pickup || !destination || !selectedVehicle) return;

    setLoading(true);
    try {
      await ridesAPI.request({
        vehicleType: selectedVehicle,
        pickup: {
          latitude: pickup.lat,
          longitude: pickup.lng,
          address: pickupAddress || pickup.address || '',
        },
        destination: {
          latitude: destination.lat,
          longitude: destination.lng,
          address: destinationAddress || destination.address || '',
        },
        paymentMethod: 'cash',
      });

      setStep('booking');
      // Navigate to ride tracking page or show success message
      setTimeout(() => {
        navigate('/rider');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to book ride');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={() => navigate('/rider')}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Book a Ride
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          {/* Map Section */}
          <Box sx={{ flex: { xs: '1 1 100%', md: '2 1 66%' } }}>
            <Paper sx={{ p: 2 }}>
              <Map
                center={pickup || { lat: 37.7749, lng: -122.4194 }}
                pickup={pickup || undefined}
                destination={destination || undefined}
                showRoute={!!pickup && !!destination}
                height={500}
              />
            </Paper>
          </Box>

          {/* Booking Form Section */}
          <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 33%' } }}>
            <Paper sx={{ p: 3 }}>
              {step === 'locations' && (
                <>
                  <Typography variant="h6" gutterBottom>
                    Where to?
                  </Typography>

                  {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {error}
                    </Alert>
                  )}

                  <Box sx={{ mb: 2 }}>
                    <TextField
                      fullWidth
                      label="Pickup Location"
                      value={pickupAddress}
                      onChange={(e) => handlePickupAddressChange(e.target.value)}
                      InputProps={{
                        startAdornment: <MyLocation sx={{ mr: 1, color: 'green' }} />,
                      }}
                      sx={{ mb: 2 }}
                    />
                    <TextField
                      fullWidth
                      label="Destination"
                      value={destinationAddress}
                      onChange={(e) => handleDestinationAddressChange(e.target.value)}
                      InputProps={{
                        startAdornment: <LocationOn sx={{ mr: 1, color: 'red' }} />,
                      }}
                    />
                  </Box>

                  <Button
                    fullWidth
                    variant="contained"
                    onClick={calculateFares}
                    disabled={!pickup || !destination || loading}
                    sx={{ mt: 2 }}
                  >
                    {loading ? 'Calculating...' : 'Get Fare Estimates'}
                  </Button>
                </>
              )}

              {step === 'vehicles' && (
                <>
                  <Typography variant="h6" gutterBottom>
                    Choose a Vehicle
                  </Typography>

                  <Box sx={{ mb: 2 }}>
                    {fareEstimates.map((estimate) => (
                      <Card
                        key={estimate.vehicleType}
                        sx={{
                          mb: 2,
                          cursor: 'pointer',
                          border: selectedVehicle === estimate.vehicleType ? 2 : 1,
                          borderColor: selectedVehicle === estimate.vehicleType ? 'primary.main' : 'grey.300',
                        }}
                        onClick={() => setSelectedVehicle(estimate.vehicleType)}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box>
                              <Typography variant="h6">{estimate.vehicleName}</Typography>
                              <Typography variant="body2" color="text.secondary">
                                {estimate.estimatedTime} min away
                              </Typography>
                            </Box>
                            <Typography variant="h6" color="primary">
                              ${estimate.total.toFixed(2)}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    ))}
                  </Box>

                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleBookRide}
                    disabled={!selectedVehicle || loading}
                  >
                    {loading ? 'Booking...' : 'Book Ride'}
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => setStep('locations')}
                    sx={{ mt: 1 }}
                  >
                    Back
                  </Button>
                </>
              )}

              {step === 'booking' && (
                <Box textAlign="center">
                  <Typography variant="h6" gutterBottom>
                    Ride Booked Successfully!
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Looking for nearby drivers...
                  </Typography>
                </Box>
              )}
            </Paper>
          </Box>
        </Box>
      </Container>
    </>
  );
};

export default BookRide;
