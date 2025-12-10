// TripContext - Global state management for trips using React Context
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Trip, Expense, ItineraryDay } from '../types/Trip';
import { saveTrips, loadTrips } from '../storage/tripStorage';

// Context type definition
interface TripContextType {
    trips: Trip[];
    isLoading: boolean;
    addTrip: (trip: Trip) => void;
    updateTrip: (tripId: string, updates: Partial<Trip>) => void;
    deleteTrip: (tripId: string) => void;
    getTripById: (tripId: string) => Trip | undefined;
    addExpense: (tripId: string, expense: Expense) => void;
    addActivity: (tripId: string, date: string, activity: string) => void;
    addImage: (tripId: string, imageUri: string) => void;
}

// Create the context with undefined default
const TripContext = createContext<TripContextType | undefined>(undefined);

// Provider component props
interface TripProviderProps {
    children: ReactNode;
}

/**
 * TripProvider - Wraps the app and provides trip state to all components
 * Handles loading from and saving to AsyncStorage automatically
 */
export const TripProvider: React.FC<TripProviderProps> = ({ children }) => {
    const [trips, setTrips] = useState<Trip[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load trips from AsyncStorage on mount
    useEffect(() => {
        const initializeTrips = async () => {
            try {
                const storedTrips = await loadTrips();
                setTrips(storedTrips);
            } catch (error) {
                console.error('Failed to load trips:', error);
            } finally {
                setIsLoading(false);
            }
        };
        initializeTrips();
    }, []);

    // Save trips to AsyncStorage whenever they change
    useEffect(() => {
        if (!isLoading) {
            saveTrips(trips).catch((error) => {
                console.error('Failed to save trips:', error);
            });
        }
    }, [trips, isLoading]);

    // Add a new trip
    const addTrip = useCallback((trip: Trip) => {
        setTrips((prevTrips) => [...prevTrips, trip]);
    }, []);

    // Update an existing trip with partial data
    const updateTrip = useCallback((tripId: string, updates: Partial<Trip>) => {
        setTrips((prevTrips) =>
            prevTrips.map((trip) =>
                trip.id === tripId ? { ...trip, ...updates } : trip
            )
        );
    }, []);

    // Delete a trip by ID
    const deleteTrip = useCallback((tripId: string) => {
        setTrips((prevTrips) => prevTrips.filter((trip) => trip.id !== tripId));
    }, []);

    // Get a single trip by ID
    const getTripById = useCallback(
        (tripId: string): Trip | undefined => {
            return trips.find((trip) => trip.id === tripId);
        },
        [trips]
    );

    // Add an expense to a specific trip
    const addExpense = useCallback((tripId: string, expense: Expense) => {
        setTrips((prevTrips) =>
            prevTrips.map((trip) =>
                trip.id === tripId
                    ? { ...trip, expenses: [...trip.expenses, expense] }
                    : trip
            )
        );
    }, []);

    // Add an activity to a specific date in a trip's itinerary
    const addActivity = useCallback((tripId: string, date: string, activity: string) => {
        setTrips((prevTrips) =>
            prevTrips.map((trip) => {
                if (trip.id !== tripId) return trip;

                // Check if the date already exists in itinerary
                const existingDayIndex = trip.itinerary.findIndex((day) => day.date === date);

                if (existingDayIndex >= 0) {
                    // Add activity to existing day
                    const updatedItinerary = [...trip.itinerary];
                    updatedItinerary[existingDayIndex] = {
                        ...updatedItinerary[existingDayIndex],
                        activities: [...updatedItinerary[existingDayIndex].activities, activity],
                    };
                    return { ...trip, itinerary: updatedItinerary };
                } else {
                    // Create new day with the activity
                    const newDay: ItineraryDay = { date, activities: [activity] };
                    return { ...trip, itinerary: [...trip.itinerary, newDay] };
                }
            })
        );
    }, []);

    // Add an image URI to a trip's gallery
    const addImage = useCallback((tripId: string, imageUri: string) => {
        setTrips((prevTrips) =>
            prevTrips.map((trip) =>
                trip.id === tripId
                    ? { ...trip, images: [...trip.images, imageUri] }
                    : trip
            )
        );
    }, []);

    // Context value object
    const value: TripContextType = {
        trips,
        isLoading,
        addTrip,
        updateTrip,
        deleteTrip,
        getTripById,
        addExpense,
        addActivity,
        addImage,
    };

    return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
};

/**
 * Custom hook to access the TripContext
 * Throws an error if used outside of TripProvider
 */
export const useTrips = (): TripContextType => {
    const context = useContext(TripContext);
    if (context === undefined) {
        throw new Error('useTrips must be used within a TripProvider');
    }
    return context;
};
