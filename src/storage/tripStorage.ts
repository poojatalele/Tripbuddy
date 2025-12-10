// AsyncStorage utility for persisting trips data
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Trip } from '../types/Trip';

// Key used to store trips in AsyncStorage
const STORAGE_KEY = 'TRAVEL_BUDDY_TRIPS';

/**
 * Save all trips to AsyncStorage
 * @param trips - Array of Trip objects to save
 */
export const saveTrips = async (trips: Trip[]): Promise<void> => {
    try {
        const jsonValue = JSON.stringify(trips);
        await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    } catch (error) {
        console.error('Error saving trips to AsyncStorage:', error);
        throw error;
    }
};

/**
 * Load all trips from AsyncStorage
 * @returns Array of Trip objects, or empty array if none exist
 */
export const loadTrips = async (): Promise<Trip[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        if (jsonValue !== null) {
            return JSON.parse(jsonValue) as Trip[];
        }
        return [];
    } catch (error) {
        console.error('Error loading trips from AsyncStorage:', error);
        return [];
    }
};

/**
 * Clear all trips from AsyncStorage (useful for testing)
 */
export const clearTrips = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Error clearing trips from AsyncStorage:', error);
        throw error;
    }
};
