// ItineraryPlannerScreen - Daily activities management for a trip
import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useTrips } from '../context/TripContext';
import { RootStackParamList, ItineraryDay } from '../types/Trip';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'ItineraryPlanner'>;
    route: RouteProp<RootStackParamList, 'ItineraryPlanner'>;
};

// Interface for day display
interface DayItem {
    date: string;
    dateDisplay: string;
    dayNumber: number;
    activities: string[];
}

/**
 * ItineraryPlannerScreen - Plan daily activities for each day of the trip
 * Features: Shows all days, add activities, save to context + AsyncStorage
 */
const ItineraryPlannerScreen: React.FC<Props> = ({ navigation, route }) => {
    const { tripId } = route.params;
    const { getTripById, addActivity } = useTrips();

    const trip = getTripById(tripId);

    // State for activity input per day
    const [activityInputs, setActivityInputs] = useState<Record<string, string>>({});

    // Generate all days between start and end date
    const allDays = useMemo((): DayItem[] => {
        if (!trip) return [];

        const days: DayItem[] = [];
        const start = new Date(trip.startDate);
        const end = new Date(trip.endDate);
        let currentDate = new Date(start);
        let dayNumber = 1;

        while (currentDate <= end) {
            const dateString = currentDate.toISOString().split('T')[0];
            const dateDisplay = currentDate.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
            });

            // Find activities for this date from trip itinerary
            const itineraryDay = trip.itinerary.find((d) => d.date === dateString);
            const activities = itineraryDay ? itineraryDay.activities : [];

            days.push({
                date: dateString,
                dateDisplay,
                dayNumber,
                activities,
            });

            currentDate.setDate(currentDate.getDate() + 1);
            dayNumber++;
        }

        return days;
    }, [trip]);

    // Handle adding activity to a specific day
    const handleAddActivity = (date: string) => {
        const input = activityInputs[date]?.trim();

        if (!input) {
            Alert.alert('Error', 'Please enter an activity');
            return;
        }

        addActivity(tripId, date, input);

        // Clear the input for this day
        setActivityInputs({
            ...activityInputs,
            [date]: '',
        });
    };

    // Update input for specific day
    const updateActivityInput = (date: string, text: string) => {
        setActivityInputs({
            ...activityInputs,
            [date]: text,
        });
    };

    // Render day card
    const renderDayCard = ({ item }: { item: DayItem }) => (
        <View style={styles.dayCard}>
            {/* Day Header */}
            <View style={styles.dayHeader}>
                <View style={styles.dayBadge}>
                    <Text style={styles.dayNumber}>Day {item.dayNumber}</Text>
                </View>
                <Text style={styles.dateDisplay}>{item.dateDisplay}</Text>
            </View>

            {/* Activities List */}
            <View style={styles.activitiesContainer}>
                {item.activities.length === 0 ? (
                    <Text style={styles.noActivities}>No activities planned yet</Text>
                ) : (
                    item.activities.map((activity, index) => (
                        <View key={index} style={styles.activityItem}>
                            <Text style={styles.activityBullet}>•</Text>
                            <Text style={styles.activityText}>{activity}</Text>
                        </View>
                    ))
                )}
            </View>

            {/* Add Activity Input */}
            <View style={styles.addActivityContainer}>
                <TextInput
                    style={styles.activityInput}
                    placeholder="Add an activity..."
                    placeholderTextColor="#999"
                    value={activityInputs[item.date] || ''}
                    onChangeText={(text) => updateActivityInput(item.date, text)}
                    onSubmitEditing={() => handleAddActivity(item.date)}
                />
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => handleAddActivity(item.date)}
                    activeOpacity={0.8}
                >
                    <Text style={styles.addButtonText}>+</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    // Error state if trip not found
    if (!trip) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Trip not found</Text>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>📋 Itinerary</Text>
                <Text style={styles.tripName}>{trip.name}</Text>
                <Text style={styles.subtitle}>
                    {allDays.length} days • {trip.itinerary.reduce((sum, d) => sum + d.activities.length, 0)} activities
                </Text>
            </View>

            {/* Days List */}
            <FlatList
                data={allDays}
                keyExtractor={(item) => item.date}
                renderItem={renderDayCard}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    header: {
        backgroundColor: '#FF9800',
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
    tripName: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.9)',
        marginTop: 5,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        marginTop: 5,
    },
    listContent: {
        padding: 15,
        paddingBottom: 30,
    },
    dayCard: {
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
    dayHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    dayBadge: {
        backgroundColor: '#FF9800',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginRight: 12,
    },
    dayNumber: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 14,
    },
    dateDisplay: {
        fontSize: 16,
        color: '#666',
        fontWeight: '500',
    },
    activitiesContainer: {
        marginBottom: 12,
        paddingLeft: 8,
    },
    noActivities: {
        fontSize: 14,
        color: '#999',
        fontStyle: 'italic',
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    activityBullet: {
        fontSize: 18,
        color: '#FF9800',
        marginRight: 10,
        lineHeight: 22,
    },
    activityText: {
        fontSize: 15,
        color: '#2C3E50',
        flex: 1,
        lineHeight: 22,
    },
    addActivityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#E8ECF0',
        paddingTop: 12,
    },
    activityInput: {
        flex: 1,
        backgroundColor: '#F5F7FA',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 15,
        marginRight: 10,
    },
    addButton: {
        backgroundColor: '#FF9800',
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addButtonText: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: '600',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F7FA',
    },
    errorText: {
        fontSize: 18,
        color: '#E74C3C',
        marginBottom: 20,
    },
    backButton: {
        backgroundColor: '#4A90E2',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 10,
    },
    backButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default ItineraryPlannerScreen;
