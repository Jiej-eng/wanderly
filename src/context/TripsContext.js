import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { persistPhoto, removePersistedPhoto } from '../utils/photos';

const TRIPS_KEY = 'wanderly/trips/v1';
const FAVOURITES_KEY = 'wanderly/favourites/v1';

const TripsContext = createContext(null);

const makeId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/**
 * Single source of truth for user-generated data.
 *
 * Everything lives in React state while the app runs, and every mutation is
 * mirrored to AsyncStorage in an effect. Components never touch storage
 * directly - they call the actions exposed here.
 */
export function TripsProvider({ children }) {
  const [trips, setTrips] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [ready, setReady] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [storageError, setStorageError] = useState(null);

  // 1. Hydrate once on mount.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const entries = await AsyncStorage.multiGet([TRIPS_KEY, FAVOURITES_KEY]);
        if (cancelled) return;
        const storedTrips = entries.find(([key]) => key === TRIPS_KEY)?.[1];
        const storedFavourites = entries.find(([key]) => key === FAVOURITES_KEY)?.[1];
        if (storedTrips) {
          const parsed = JSON.parse(storedTrips);
          if (Array.isArray(parsed)) setTrips(parsed);
        }
        if (storedFavourites) {
          const parsed = JSON.parse(storedFavourites);
          if (Array.isArray(parsed)) setFavourites(parsed);
        }
      } catch (error) {
        console.warn('Failed to read saved trips', error);
        setStorageError('Saved trips could not be loaded.');
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Persist on every change, but only after hydration finished.
  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(TRIPS_KEY, JSON.stringify(trips))
      .then(() => setSavedAt(Date.now()))
      .catch((error) => {
        console.warn('Failed to save trips', error);
        setStorageError('Changes could not be saved to this device.');
      });
  }, [trips, ready]);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites)).catch((error) => {
      console.warn('Failed to save favourites', error);
    });
  }, [favourites, ready]);

  const addTrip = useCallback((draft) => {
    const now = Date.now();
    const trip = {
      id: makeId('trip'),
      destinationId: draft.destinationId,
      startDate: draft.startDate,
      nights: Number(draft.nights) || 1,
      status: draft.status || 'planned',
      notes: draft.notes?.trim() || '',
      photos: [],
      createdAt: now,
      updatedAt: now,
    };
    setTrips((current) => [trip, ...current]);
    return trip;
  }, []);

  const updateTrip = useCallback((id, patch) => {
    setTrips((current) =>
      current.map((trip) =>
        trip.id === id ? { ...trip, ...patch, updatedAt: Date.now() } : trip
      )
    );
  }, []);

  const deleteTrip = useCallback((id) => {
    setTrips((current) => {
      const target = current.find((trip) => trip.id === id);
      target?.photos?.forEach(removePersistedPhoto);
      return current.filter((trip) => trip.id !== id);
    });
  }, []);

  const addPhoto = useCallback((tripId, sourceUri) => {
    const id = makeId('photo');
    const uri = persistPhoto(sourceUri, id);
    setTrips((current) =>
      current.map((trip) =>
        trip.id === tripId
          ? { ...trip, photos: [...(trip.photos || []), uri], updatedAt: Date.now() }
          : trip
      )
    );
    return uri;
  }, []);

  const removePhoto = useCallback((tripId, uri) => {
    removePersistedPhoto(uri);
    setTrips((current) =>
      current.map((trip) =>
        trip.id === tripId
          ? {
              ...trip,
              photos: (trip.photos || []).filter((photo) => photo !== uri),
              updatedAt: Date.now(),
            }
          : trip
      )
    );
  }, []);

  const toggleFavourite = useCallback((destinationId) => {
    setFavourites((current) =>
      current.includes(destinationId)
        ? current.filter((id) => id !== destinationId)
        : [...current, destinationId]
    );
  }, []);

  const resetAll = useCallback(async () => {
    trips.forEach((trip) => trip.photos?.forEach(removePersistedPhoto));
    setTrips([]);
    setFavourites([]);
    try {
      await AsyncStorage.multiRemove([TRIPS_KEY, FAVOURITES_KEY]);
    } catch (error) {
      console.warn('Failed to clear storage', error);
    }
  }, [trips]);

  const value = useMemo(
    () => ({
      trips,
      favourites,
      ready,
      savedAt,
      storageError,
      addTrip,
      updateTrip,
      deleteTrip,
      addPhoto,
      removePhoto,
      toggleFavourite,
      resetAll,
    }),
    [
      trips,
      favourites,
      ready,
      savedAt,
      storageError,
      addTrip,
      updateTrip,
      deleteTrip,
      addPhoto,
      removePhoto,
      toggleFavourite,
      resetAll,
    ]
  );

  return <TripsContext.Provider value={value}>{children}</TripsContext.Provider>;
}

export function useTrips() {
  const context = useContext(TripsContext);
  if (!context) throw new Error('useTrips must be used inside a TripsProvider');
  return context;
}

export const STORAGE_KEYS = { trips: TRIPS_KEY, favourites: FAVOURITES_KEY };