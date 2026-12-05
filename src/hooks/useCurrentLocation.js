import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

const initialState = {
  status: 'idle', // idle | loading | ready | denied | error
  coords: null,
  place: null,
  accuracy: null,
  updatedAt: null,
  message: null,
};

/**
 * Wraps expo-location so screens only deal with a simple state machine.
 * Handles the permission flow, a hardware check, reverse geocoding and the
 * "permission permanently denied" case.
 */
export function useCurrentLocation({ autoStart = true } = {}) {
  const [state, setState] = useState(initialState);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setState((current) => ({ ...current, status: 'loading', message: null }));

    try {
      const serviceEnabled = await Location.hasServicesEnabledAsync();
      if (!serviceEnabled) {
        if (mounted.current) {
          setState({
            ...initialState,
            status: 'error',
            message: 'Location services are turned off. Enable GPS and try again.',
          });
        }
        return;
      }

      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        if (mounted.current) {
          setState({
            ...initialState,
            status: 'denied',
            message: 'Wanderly needs location access to rank places by distance.',
          });
        }
        return;
      }

      let position = await Location.getLastKnownPositionAsync({ maxAge: 60_000 });
      if (!position) {
        position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      }

      let place = null;
      try {
        const results = await Location.reverseGeocodeAsync({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        const first = results?.[0];
        if (first) {
          place = {
            city: first.city || first.subregion || first.district || first.region,
            region: first.region,
            country: first.country,
          };
        }
      } catch (geoError) {
        // Reverse geocoding needs a data connection; coordinates are still useful.
        console.warn('Reverse geocoding failed', geoError);
      }

      if (!mounted.current) return;
      setState({
        status: 'ready',
        coords: {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        },
        place,
        accuracy: position.coords.accuracy,
        updatedAt: Date.now(),
        message: null,
      });
    } catch (error) {
      console.warn('Location lookup failed', error);
      if (!mounted.current) return;
      setState({
        ...initialState,
        status: 'error',
        message: 'Could not get a GPS fix. Move somewhere with a clearer view of the sky.',
      });
    }
  }, []);

  useEffect(() => {
    if (autoStart) refresh();
  }, [autoStart, refresh]);

  return { ...state, refresh };
}