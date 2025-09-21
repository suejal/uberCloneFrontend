import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Fab,
} from '@mui/material';
import { Add, AccountCircle, History, LocationOn } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ridesAPI } from '../services/api';
import { Ride } from '../types';

const RiderDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [recentRides, setRecentRides] = useState<Ride[]>([]);
  const [currentRide, setCurrentRide] = useState<Ride | null>(null);

  useEffect(() => {
    loadRecentRides();
  }, []);

  const loadRecentRides = async () => {
    try {
      const rides = await ridesAPI.getMyRides();
      setRecentRides(rides.slice(0, 3)); // Show only 3 recent rides
      
      // Check for active ride
      const activeRide = rides.find(ride => 
        ['requested', 'accepted', 'driver_arrived', 'in_progress'].includes(ride.status)
      );
      setCurrentRide(activeRide || null);
    } catch (err) {
      console.error('Failed to load rides:', err);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success.main';
      case 'cancelled':
        return 'error.main';
      case 'in_progress':
        return 'warning.main';
      default:
        return 'info.main';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'requested':
        return 'Looking for driver';
      case 'accepted':
        return 'Driver assigned';
      case 'driver_arrived':
        return 'Driver arrived';
      case 'in_progress':
        return 'In progress';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Welcome, {user?.name}
          </Typography>
          <IconButton color="inherit" onClick={handleMenuOpen}>
            <Avatar sx={{ width: 32, height: 32 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={() => navigate('/ride-history')}>
              <History sx={{ mr: 1 }} /> Ride History
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <AccountCircle sx={{ mr: 1 }} /> Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 3 }}>
        {/* Current Ride Section */}
        {currentRide && (
          <Card sx={{ mb: 3, bgcolor: 'primary.light', color: 'white' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Ride
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body1">
                    Status: {getStatusText(currentRide.status)}
                  </Typography>
                  <Typography variant="body2">
                    To: {currentRide.destination.address}
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => navigate(`/ride/${currentRide._id}`)}
                >
                  View Details
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1 1 30%' } }}>
            <Card sx={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/book-ride')}>
              <CardContent>
                <LocationOn sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6">Book a Ride</Typography>
                <Typography variant="body2" color="text.secondary">
                  Get a ride to your destination
                </Typography>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1 1 30%' } }}>
            <Card sx={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/ride-history')}>
              <CardContent>
                <History sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6">Ride History</Typography>
                <Typography variant="body2" color="text.secondary">
                  View your past rides
                </Typography>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1 1 30%' } }}>
            <Card sx={{ textAlign: 'center' }}>
              <CardContent>
                <AccountCircle sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6">Profile</Typography>
                <Typography variant="body2" color="text.secondary">
                  Manage your account
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Recent Rides */}
        <Typography variant="h5" gutterBottom>
          Recent Rides
        </Typography>
        {recentRides.length > 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {recentRides.map((ride) => (
              <Card key={ride._id}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="h6">
                        {ride.destination.address}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(ride.timestamps.requested).toLocaleDateString()}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ color: getStatusColor(ride.status), fontWeight: 'bold' }}
                      >
                        {getStatusText(ride.status)}
                      </Typography>
                    </Box>
                    <Box textAlign="right">
                      <Typography variant="h6">
                        ${ride.fare.total.toFixed(2)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {ride.vehicleType}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        ) : (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary">
                No rides yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Book your first ride to get started
              </Typography>
              <Button variant="contained" onClick={() => navigate('/book-ride')}>
                Book Now
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Floating Action Button */}
        <Fab
          color="primary"
          aria-label="book ride"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => navigate('/book-ride')}
        >
          <Add />
        </Fab>
      </Container>
    </>
  );
};

export default RiderDashboard;
