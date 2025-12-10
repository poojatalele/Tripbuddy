// TripListScreen - Home screen displaying all trips with FlatList
import React from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTrips } from '../context/TripContext';
import { Trip, RootStackParamList } from '../types/Trip';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'TripList'>;
};

/**
 * TripListScreen - Main home screen showing all trips
 * Features: FlatList of trips, navigation to create/view trips
 */
const TripListScreen: React.FC<Props> = ({ navigation }) => {
    const { trips, isLoading } = useTrips();

    // Calculate total expenses for a trip
    const getTotalExpenses = (trip: Trip): number => {
        return trip.expenses.reduce((total, expense) => total + expense.amount, 0);
    };

    // Format date for display
    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Render individual trip card
    const renderTripItem = ({ item }: { item: Trip }) => {
        const totalExpenses = getTotalExpenses(item);

        return (
            <TouchableOpacity
                style={styles.tripCard}
                onPress={() => navigation.navigate('TripSummary', { tripId: item.id })}
                activeOpacity={0.7}
            >
                <View style={styles.tripHeader}>
                    <Text style={styles.tripName}>{item.name}</Text>
                    <View style={styles.expenseBadge}>
                        <Text style={styles.expenseText}>₹{totalExpenses.toLocaleString()}</Text>
                    </View>
                </View>
                <View style={styles.tripDates}>
                    <Text style={styles.dateText}>
                        📅 {formatDate(item.startDate)} - {formatDate(item.endDate)}
                    </Text>
                </View>
                <View style={styles.tripStats}>
                    <Text style={styles.statText}>
                        🗓️ {item.itinerary.length} days planned
                    </Text>
                    <Text style={styles.statText}>
                        📷 {item.images.length} photos
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    // Loading state
    if (isLoading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#4A90E2" />
                <Text style={styles.loadingText}>Loading trips...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>🌍 Travel Buddy</Text>
                <Text style={styles.headerSubtitle}>Your Trip Planner</Text>
            </View>

            {/* Trip List or Empty State */}
            {trips.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>✈️</Text>
                    <Text style={styles.emptyTitle}>No trips yet!</Text>
                    <Text style={styles.emptySubtitle}>
                        Start planning your next adventure
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={trips}
                    keyExtractor={(item) => item.id}
                    renderItem={renderTripItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Create New Trip Button */}
            <TouchableOpacity
                style={styles.createButton}
                onPress={() => navigation.navigate('CreateTrip')}
                activeOpacity={0.8}
            >
                <Text style={styles.createButtonText}>+ Create New Trip</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    header: {
        backgroundColor: '#4A90E2',
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    headerSubtitle: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 5,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F7FA',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
    listContent: {
        padding: 15,
        paddingBottom: 100,
    },
    tripCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    tripHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    tripName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#2C3E50',
        flex: 1,
    },
    expenseBadge: {
        backgroundColor: '#E8F5E9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    expenseText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2E7D32',
    },
    tripDates: {
        marginBottom: 10,
    },
    dateText: {
        fontSize: 14,
        color: '#666',
    },
    tripStats: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        gap: 20,
    },
    statText: {
        fontSize: 13,
        color: '#888',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 80,
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#2C3E50',
        marginBottom: 10,
    },
    emptySubtitle: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
    },
    createButton: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        backgroundColor: '#4A90E2',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#4A90E2',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    createButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '600',
    },
});

export default TripListScreen;
