import React, { useEffect, useRef, useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { MapLocation } from '../types';
import { loadGoogleMapsScript } from '../utils/maps';

interface MapProps {
  center?: MapLocation;
  zoom?: number;
  height?: string | number;
  onLocationSelect?: (location: MapLocation) => void;
  pickup?: MapLocation;
  destination?: MapLocation;
  showRoute?: boolean;
}

const Map: React.FC<MapProps> = ({
  center = { lat: 12.9629, lng: 77.5775 }, 
  zoom = 13,
  height = 400,
  onLocationSelect,
  pickup,
  destination,
  showRoute = false,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const directionsRendererRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeMap = async () => {
      try {
        await loadGoogleMapsScript();
        
        if (!mapRef.current) return;

        const map = new window.google.maps.Map(mapRef.current, {
          center: { lat: center.lat, lng: center.lng },
          zoom,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }],
            },
          ],
        });

        mapInstanceRef.current = map;

        if (onLocationSelect) {
          map.addListener('click', (event: any) => {
            if (event.latLng) {
              onLocationSelect({
                lat: event.latLng.lat(),
                lng: event.latLng.lng(),
              });
            }
          });
        }

        setIsLoading(false);
      } catch (err) {
        setError('Failed to load map');
        setIsLoading(false);
      }
    };

    initializeMap();
  }, [center.lat, center.lng, zoom, onLocationSelect]);

  useEffect(() => {
    if (!mapInstanceRef.current || !window.google) return;

    const map = mapInstanceRef.current;

    if (directionsRendererRef.current) {
      directionsRendererRef.current.setMap(null);
    }

    if (pickup) {
      new window.google.maps.Marker({
        position: { lat: pickup.lat, lng: pickup.lng },
        map,
        title: 'Pickup Location',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#4CAF50"/>
              <circle cx="12" cy="9" r="2.5" fill="white"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(24, 24),
        },
      });
    }

    if (destination) {
      new window.google.maps.Marker({
        position: { lat: destination.lat, lng: destination.lng },
        map,
        title: 'Destination',
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#F44336"/>
              <circle cx="12" cy="9" r="2.5" fill="white"/>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(24, 24),
        },
      });
    }

    if (pickup && destination && showRoute) {
      const directionsService = new window.google.maps.DirectionsService();
      const directionsRenderer = new window.google.maps.DirectionsRenderer({
        suppressMarkers: true, 
        polylineOptions: {
          strokeColor: '#000000',
          strokeWeight: 4,
        },
      });

      directionsRenderer.setMap(map);
      directionsRendererRef.current = directionsRenderer;

      directionsService.route(
        {
          origin: { lat: pickup.lat, lng: pickup.lng },
          destination: { lat: destination.lat, lng: destination.lng },
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result: any, status: any) => {
          if (status === 'OK' && result) {
            directionsRenderer.setDirections(result);
          }
        }
      );
    }

    if (pickup && destination) {
      const bounds = new window.google.maps.LatLngBounds();
      bounds.extend({ lat: pickup.lat, lng: pickup.lng });
      bounds.extend({ lat: destination.lat, lng: destination.lng });
      map.fitBounds(bounds);
    } else if (pickup) {
      map.setCenter({ lat: pickup.lat, lng: pickup.lng });
    } else if (destination) {
      map.setCenter({ lat: destination.lat, lng: destination.lng });
    }
  }, [pickup, destination, showRoute]);

  if (error) {
    return (
      <Box
        sx={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'grey.100',
          color: 'error.main',
        }}
      >
        {error}
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative', height }}>
      {isLoading && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'grey.100',
            zIndex: 1,
          }}
        >
          <CircularProgress />
        </Box>
      )}
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </Box>
  );
};

export default Map;
