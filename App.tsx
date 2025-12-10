// App.tsx - Main entry point with navigation setup and TripProvider
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Context Provider
import { TripProvider } from './src/context/TripContext';

// Import all screens
import TripListScreen from './src/screens/TripListScreen';
import CreateTripScreen from './src/screens/CreateTripScreen';
import TripSummaryScreen from './src/screens/TripSummaryScreen';
import ItineraryPlannerScreen from './src/screens/ItineraryPlannerScreen';
import ExpenseTrackerScreen from './src/screens/ExpenseTrackerScreen';
import TripGalleryScreen from './src/screens/TripGalleryScreen';
import WebViewScreen from './src/screens/WebViewScreen';

// Types
import { RootStackParamList } from './src/types/Trip';

// Create the stack navigator
const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * App - Root component with navigation and state provider
 * Sets up React Navigation stack and wraps with TripProvider for global state
 */
export default function App() {
    return (
        <TripProvider>
            <NavigationContainer>
                <StatusBar style="light" />
                <Stack.Navigator
                    initialRouteName="TripList"
                    screenOptions={{
                        headerShown: false, // Using custom headers in each screen
                        animation: 'slide_from_right',
                        contentStyle: { backgroundColor: '#F5F7FA' },
                    }}
                >
                    {/* Home Screen - List of all trips */}
                    <Stack.Screen
                        name="TripList"
                        component={TripListScreen}
                        options={{ title: 'My Trips' }}
                    />

                    {/* Create New Trip Form */}
                    <Stack.Screen
                        name="CreateTrip"
                        component={CreateTripScreen}
                        options={{
                            title: 'Create Trip',
                            animation: 'slide_from_bottom',
                        }}
                    />

                    {/* Trip Summary/Overview */}
                    <Stack.Screen
                        name="TripSummary"
                        component={TripSummaryScreen}
                        options={{ title: 'Trip Summary' }}
                    />

                    {/* Itinerary Planner */}
                    <Stack.Screen
                        name="ItineraryPlanner"
                        component={ItineraryPlannerScreen}
                        options={{ title: 'Itinerary' }}
                    />

                    {/* Expense Tracker */}
                    <Stack.Screen
                        name="ExpenseTracker"
                        component={ExpenseTrackerScreen}
                        options={{ title: 'Expenses' }}
                    />

                    {/* Photo Gallery */}
                    <Stack.Screen
                        name="TripGallery"
                        component={TripGalleryScreen}
                        options={{ title: 'Gallery' }}
                    />

                    {/* WebView for Travel Inspiration */}
                    <Stack.Screen
                        name="WebView"
                        component={WebViewScreen}
                        options={{ title: 'Travel Inspiration' }}
                    />
                </Stack.Navigator>
            </NavigationContainer>
        </TripProvider>
    );
}
