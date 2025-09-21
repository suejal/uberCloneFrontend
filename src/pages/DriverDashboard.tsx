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
  Switch,
  FormControlLabel,
  Chip,
} from '@mui/material';
import { AccountCircle, History, AttachMoney, DirectionsCar } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { driversAPI, ridesAPI } from '../services/api';
import { Driver, Ride } from '../types';

const DriverDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [driver, setDriver] = useState<Driver | null>(null);
  const [recentRides, setRecentRides] = useState<Ride[]>([]);
  const [currentRide, setCurrentRide] = useState<Ride | null>(null);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    loadDriverProfile();
    loadRecentRides();
  }, []);

  const loadDriverProfile = async () => {
    try {
      const driverData = await driversAPI.getProfile();
      setDriver(driverData);
      setIsOnline(driverData.isOnline);
    } catch (err) {
      console.error('Failed to load driver profile:', err);
    }
  };

  const loadRecentRides = async () => {
    try {
      const rides = await ridesAPI.getMyRides();
      setRecentRides(rides.slice(0, 3));
      
      // Check for active ride
      const activeRide = rides.find(ride => 
        ['accepted', 'driver_arrived', 'in_progress'].includes(ride.status)
      );
      setCurrentRide(activeRide || null);
    } catch (err) {
      console.error('Failed to load rides:', err);
    }
  };

  const handleOnlineToggle = async (checked: boolean) => {
    try {
      await driversAPI.updateStatus({ isOnline: checked });
      setIsOnline(checked);
    } catch (err) {
      console.error('Failed to update status:', err);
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
        return 'success';
      case 'cancelled':
        return 'error';
      case 'in_progress':
        return 'warning';
      default:
        return 'info';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'Heading to pickup';
      case 'driver_arrived':
        return 'Arrived at pickup';
      case 'in_progress':
        return 'Trip in progress';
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
            Driver Dashboard
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={isOnline}
                onChange={(e) => handleOnlineToggle(e.target.checked)}
                color="secondary"
              />
            }
            label={isOnline ? "Online" : "Offline"}
            sx={{ color: 'white', mr: 2 }}
          />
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
              <History sx={{ mr: 1 }} /> Trip History
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <AccountCircle sx={{ mr: 1 }} /> Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 3 }}>
        {/* Status Card */}
        <Card sx={{ mb: 3, bgcolor: isOnline ? 'success.light' : 'grey.300' }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6">
                  You're {isOnline ? 'Online' : 'Offline'}
                </Typography>
                <Typography variant="body2">
                  {isOnline ? 'Ready to accept rides' : 'Go online to start earning'}
                </Typography>
              </Box>
              <Chip
                label={isOnline ? 'ONLINE' : 'OFFLINE'}
                color={isOnline ? 'success' : 'default'}
                variant="filled"
              />
            </Box>
          </CardContent>
        </Card>

        {/* Current Ride Section */}
        {currentRide && (
          <Card sx={{ mb: 3, bgcolor: 'primary.light', color: 'white' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Trip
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
                  View Trip
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Earnings Overview */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 4 }}>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1 1 22%' } }}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <AttachMoney sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
                <Typography variant="h6">Today</Typography>
                <Typography variant="h4" color="success.main">
                  $0.00
                </Typography>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1 1 22%' } }}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <AttachMoney sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="h6">This Week</Typography>
                <Typography variant="h4" color="primary.main">
                  $0.00
                </Typography>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1 1 22%' } }}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <DirectionsCar sx={{ fontSize: 48, color: 'info.main', mb: 1 }} />
                <Typography variant="h6">Total Trips</Typography>
                <Typography variant="h4" color="info.main">
                  {driver?.totalRides || 0}
                </Typography>
              </CardContent>
            </Card>
          </Box>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1 1 22%' } }}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h6">Rating</Typography>
                <Typography variant="h4" color="warning.main">
                  ⭐ {driver?.rating.toFixed(1) || '5.0'}
                </Typography>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Recent Trips */}
        <Typography variant="h5" gutterBottom>
          Recent Trips
        </Typography>
        {recentRides.length > 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {recentRides.map((ride) => (
              <Card key={ride._id}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="h6">
                        {ride.pickup.address} → {ride.destination.address}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(ride.timestamps.requested).toLocaleDateString()}
                      </Typography>
                      <Chip
                        label={getStatusText(ride.status)}
                        color={getStatusColor(ride.status) as any}
                        size="small"
                        sx={{ mt: 1 }}
                      />
                    </Box>
                    <Box textAlign="right">
                      <Typography variant="h6" color="success.main">
                        +${ride.fare.total.toFixed(2)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {ride.distance.toFixed(1)} km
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
                No trips yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Go online to start accepting ride requests
              </Typography>
            </CardContent>
          </Card>
        )}
      </Container>
    </>
  );
};

export default DriverDashboard;
