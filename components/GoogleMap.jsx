
import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

const UserMarker = () => (
    <div style={{
        width: '18px',
        height: '18px',
        borderRadius: '50%',
        backgroundColor: '#4285F4',
        border: '2px solid white',
        boxShadow: '0 0 5px rgba(0,0,0,0.5)',
    }} />
);

const DriverMarker = () => (
     <i 
        className="fas fa-car-side fa-2x" 
        style={{ color: 'var(--accent)', textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}
    ></i>
);

const GoogleMap = ({ driverLocation, userLocation, destinationCoords, onRouteUpdate }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const driverMarker = useRef(null);
  const userMarker = useRef(null);
  const directionsService = useRef(null);
  const directionsRenderer = useRef(null);

  // Effect for initialization
  useEffect(() => {
    if (!mapRef.current || !window.google || !window.google.maps || mapInstance.current) {
      return;
    }

    const initialCenter = userLocation || driverLocation || destinationCoords;

    if (initialCenter) {
        mapInstance.current = new window.google.maps.Map(mapRef.current, {
          center: initialCenter,
          zoom: 15,
          mapId: 'CAMPUS_SHUTTLE_MAP_LIVE',
          disableDefaultUI: true,
        });

        directionsService.current = new window.google.maps.DirectionsService();
        directionsRenderer.current = new window.google.maps.DirectionsRenderer({
            suppressMarkers: true, // We use our own custom markers
            polylineOptions: {
                strokeColor: 'var(--accent)',
                strokeOpacity: 0.8,
                strokeWeight: 6,
            }
        });
        directionsRenderer.current.setMap(mapInstance.current);
    }
  }, [userLocation, driverLocation, destinationCoords]);

  // Effect for updating markers
  useEffect(() => {
    if (!mapInstance.current) return;

    // Update or create driver marker
    if (driverLocation) {
        if (!driverMarker.current) {
            const driverMarkerElement = document.createElement('div');
            createRoot(driverMarkerElement).render(<DriverMarker />);
            driverMarker.current = new window.google.maps.marker.AdvancedMarkerElement({
                map: mapInstance.current,
                content: driverMarkerElement,
                title: 'Driver',
            });
        }
        driverMarker.current.position = driverLocation;
        if (!driverMarker.current.map) {
            driverMarker.current.map = mapInstance.current;
        }
    } else if (driverMarker.current) {
        driverMarker.current.map = null;
    }

    // Update or create user marker
    if (userLocation) {
        if (!userMarker.current) {
            const userMarkerElement = document.createElement('div');
            createRoot(userMarkerElement).render(<UserMarker />);
            userMarker.current = new window.google.maps.marker.AdvancedMarkerElement({
                map: mapInstance.current,
                content: userMarkerElement,
                title: 'You are here',
            });
        }
        userMarker.current.position = userLocation;
    }
  }, [driverLocation, userLocation]);


  // Effect for calculating and drawing route
  useEffect(() => {
    if (!mapInstance.current || !directionsService.current || !directionsRenderer.current) return;

    if (!driverLocation) {
        directionsRenderer.current.setDirections({ routes: [] }); // Clear route from map
        onRouteUpdate(null);
        // Recenter map on user if driver disappears
        if (userLocation) {
            mapInstance.current.setCenter(userLocation);
            mapInstance.current.setZoom(15);
        }
        return;
    }

    directionsService.current.route({
        origin: driverLocation,
        destination: destinationCoords,
        travelMode: window.google.maps.TravelMode.DRIVING,
    }, (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK && result) {
            directionsRenderer.current?.setDirections(result);
            const leg = result.routes[0]?.legs[0];
            if (leg?.duration?.text) {
                onRouteUpdate(leg.duration.text);
            }
             // Adjust map bounds to fit user, driver, and destination
            const bounds = new window.google.maps.LatLngBounds();
            if (userLocation) bounds.extend(userLocation);
            bounds.extend(driverLocation);
            bounds.extend(destinationCoords);
            mapInstance.current?.fitBounds(bounds);

        } else {
            console.error(`Directions request failed due to ${status}`);
            onRouteUpdate(null);
            directionsRenderer.current?.setDirections({routes: []}); // Clear route on error
        }
    });

  }, [driverLocation, userLocation, destinationCoords, onRouteUpdate]);

  return <div ref={mapRef} className="w-100 rounded-3" style={{ height: '100%' }} />;
};

export default GoogleMap;
