import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  IconButton,
  Chip,
  TextField,
  MenuItem,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ridesAPI } from '../services/api';
import { Ride } from '../types';

const RideHistory: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rides, setRides] = useState<Ride[]>([]);
  const [filteredRides, setFilteredRides] = useState<Ride[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRides();
  }, []);

  useEffect(() => {
    filterRides();
  }, [rides, statusFilter]);

  const loadRides = async () => {
    try {
      const ridesData = await ridesAPI.getMyRides();
      setRides(ridesData);
    } catch (err) {
      console.error('Failed to load rides:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterRides = () => {
    if (statusFilter === 'all') {
      setFilteredRides(rides);
    } else {
      setFilteredRides(rides.filter(ride => ride.status === statusFilter));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'error';
      case 'in_progress':
        return 'warning';
      case 'requested':
        return 'info';
      case 'accepted':
        return 'primary';
      default:
        return 'default';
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <IconButton 
            edge="start" 
            color="inherit" 
            onClick={() => navigate(user?.role === 'driver' ? '/driver' : '/rider')}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {user?.role === 'driver' ? 'Trip History' : 'Ride History'}
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 3 }}>
        {/* Filter Section */}
        <Box sx={{ mb: 3 }}>
          <TextField
            select
            label="Filter by Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="cancelled">Cancelled</MenuItem>
            <MenuItem value="in_progress">In Progress</MenuItem>
            <MenuItem value="requested">Requested</MenuItem>
            <MenuItem value="accepted">Accepted</MenuItem>
          </TextField>
        </Box>

        {/* Rides List */}
        {filteredRides.length > 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {filteredRides.map((ride) => (
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" gutterBottom>
                          {user?.role === 'driver' ? 'Trip' : 'Ride'} on {formatDate(ride.timestamps.requested)}
                        </Typography>
                        
                        <Box sx={{ mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            From:
                          </Typography>
                          <Typography variant="body1">
                            {ride.pickup.address}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            To:
                          </Typography>
                          <Typography variant="body1">
                            {ride.destination.address}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                          <Chip
                            label={getStatusText(ride.status)}
                            color={getStatusColor(ride.status) as any}
                            size="small"
                          />
                          <Chip
                            label={ride.vehicleType}
                            variant="outlined"
                            size="small"
                          />
                          {ride.paymentMethod && (
                            <Chip
                              label={ride.paymentMethod}
                              variant="outlined"
                              size="small"
                            />
                          )}
                        </Box>
                      </Box>

                      <Box sx={{ textAlign: 'right', ml: 2 }}>
                        <Typography variant="h6" color={ride.status === 'completed' ? 'success.main' : 'text.primary'}>
                          ${ride.fare.total.toFixed(2)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {ride.distance > 0 && `${ride.distance.toFixed(1)} km`}
                        </Typography>
                        {ride.duration.actual > 0 && (
                          <Typography variant="body2" color="text.secondary">
                            {Math.round(ride.duration.actual / 60)} min
                          </Typography>
                        )}
                      </Box>
                    </Box>

                    {/* Additional Details for Completed Rides */}
                    {ride.status === 'completed' && (
                      <Box sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                          <Box sx={{ flex: { xs: '1 1 45%', sm: '1 1 22%' } }}>
                            <Typography variant="body2" color="text.secondary">
                              Base Fare
                            </Typography>
                            <Typography variant="body1">
                              ${ride.fare.baseFare.toFixed(2)}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: { xs: '1 1 45%', sm: '1 1 22%' } }}>
                            <Typography variant="body2" color="text.secondary">
                              Distance
                            </Typography>
                            <Typography variant="body1">
                              ${ride.fare.distanceFare.toFixed(2)}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: { xs: '1 1 45%', sm: '1 1 22%' } }}>
                            <Typography variant="body2" color="text.secondary">
                              Time
                            </Typography>
                            <Typography variant="body1">
                              ${ride.fare.timeFare.toFixed(2)}
                            </Typography>
                          </Box>
                          <Box sx={{ flex: { xs: '1 1 45%', sm: '1 1 22%' } }}>
                            <Typography variant="body2" color="text.secondary">
                              Total
                            </Typography>
                            <Typography variant="body1" fontWeight="bold">
                              ${ride.fare.total.toFixed(2)}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </Card>
            ))}
          </Box>
        ) : (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary">
                No {statusFilter === 'all' ? '' : statusFilter} {user?.role === 'driver' ? 'trips' : 'rides'} found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statusFilter === 'all' 
                  ? `Start ${user?.role === 'driver' ? 'driving' : 'booking rides'} to see your history here`
                  : 'Try changing the filter to see more results'
                }
              </Typography>
            </CardContent>
          </Card>
        )}
      </Container>
    </>
  );
};

export default RideHistory;
