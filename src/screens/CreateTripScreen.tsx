// CreateTripScreen - Form to create a new trip with validation
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTrips } from '../context/TripContext';
import { Trip, RootStackParamList } from '../types/Trip';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'CreateTrip'>;
};

/**
 * CreateTripScreen - Form to create a new trip
 * Features: Name input, date pickers, validation, error messages
 */
const CreateTripScreen: React.FC<Props> = ({ navigation }) => {
    const { addTrip } = useTrips();

    // Form state
    const [tripName, setTripName] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [errors, setErrors] = useState<{ name?: string; dates?: string }>({});

    // Generate unique ID for new trip
    const generateId = (): string => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };

    // Validate form inputs
    const validateForm = (): boolean => {
        const newErrors: { name?: string; dates?: string } = {};

        // Validate trip name
        if (!tripName.trim()) {
            newErrors.name = 'Trip name is required';
        }

        // Validate dates
        if (!startDate || !endDate) {
            newErrors.dates = 'Both start and end dates are required';
        } else {
            const start = new Date(startDate);
            const end = new Date(endDate);

            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                newErrors.dates = 'Please enter valid dates (YYYY-MM-DD)';
            } else if (start >= end) {
                newErrors.dates = 'Start date must be before end date';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleCreateTrip = () => {
        if (!validateForm()) {
            return;
        }

        // Create new trip object
        const newTrip: Trip = {
            id: generateId(),
            name: tripName.trim(),
            startDate: new Date(startDate).toISOString(),
            endDate: new Date(endDate).toISOString(),
            itinerary: [],
            expenses: [],
            images: [],
        };

        // Add to context (auto-saves to AsyncStorage)
        addTrip(newTrip);

        // Show success and navigate back
        Alert.alert(
            'Success! 🎉',
            `Trip "${newTrip.name}" has been created!`,
            [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
    };

    // Format today's date as placeholder
    const getTodayString = (): string => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    return (
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
            <View style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.headerIcon}>✈️</Text>
                    <Text style={styles.headerTitle}>Create New Trip</Text>
                    <Text style={styles.headerSubtitle}>
                        Plan your next adventure
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {/* Trip Name Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Trip Name *</Text>
                        <TextInput
                            style={[styles.input, errors.name && styles.inputError]}
                            placeholder="e.g., Summer Vacation 2024"
                            placeholderTextColor="#999"
                            value={tripName}
                            onChangeText={(text) => {
                                setTripName(text);
                                if (errors.name) setErrors({ ...errors, name: undefined });
                            }}
                        />
                        {errors.name && (
                            <Text style={styles.errorText}>{errors.name}</Text>
                        )}
                    </View>

                    {/* Start Date Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Start Date *</Text>
                        <TextInput
                            style={[styles.input, errors.dates && styles.inputError]}
                            placeholder={`e.g., ${getTodayString()}`}
                            placeholderTextColor="#999"
                            value={startDate}
                            onChangeText={(text) => {
                                setStartDate(text);
                                if (errors.dates) setErrors({ ...errors, dates: undefined });
                            }}
                            keyboardType="default"
                        />
                        <Text style={styles.helperText}>Format: YYYY-MM-DD</Text>
                    </View>

                    {/* End Date Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>End Date *</Text>
                        <TextInput
                            style={[styles.input, errors.dates && styles.inputError]}
                            placeholder="e.g., 2024-12-31"
                            placeholderTextColor="#999"
                            value={endDate}
                            onChangeText={(text) => {
                                setEndDate(text);
                                if (errors.dates) setErrors({ ...errors, dates: undefined });
                            }}
                            keyboardType="default"
                        />
                        <Text style={styles.helperText}>Format: YYYY-MM-DD</Text>
                        {errors.dates && (
                            <Text style={styles.errorText}>{errors.dates}</Text>
                        )}
                    </View>

                    {/* Quick Date Buttons */}
                    <View style={styles.quickDates}>
                        <Text style={styles.quickDatesLabel}>Quick Fill:</Text>
                        <View style={styles.quickDateButtons}>
                            <TouchableOpacity
                                style={styles.quickDateButton}
                                onPress={() => {
                                    const today = new Date();
                                    const weekLater = new Date(today);
                                    weekLater.setDate(today.getDate() + 7);
                                    setStartDate(today.toISOString().split('T')[0]);
                                    setEndDate(weekLater.toISOString().split('T')[0]);
                                }}
                            >
                                <Text style={styles.quickDateButtonText}>1 Week</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.quickDateButton}
                                onPress={() => {
                                    const today = new Date();
                                    const twoWeeks = new Date(today);
                                    twoWeeks.setDate(today.getDate() + 14);
                                    setStartDate(today.toISOString().split('T')[0]);
                                    setEndDate(twoWeeks.toISOString().split('T')[0]);
                                }}
                            >
                                <Text style={styles.quickDateButtonText}>2 Weeks</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.quickDateButton}
                                onPress={() => {
                                    const today = new Date();
                                    const month = new Date(today);
                                    month.setMonth(today.getMonth() + 1);
                                    setStartDate(today.toISOString().split('T')[0]);
                                    setEndDate(month.toISOString().split('T')[0]);
                                }}
                            >
                                <Text style={styles.quickDateButtonText}>1 Month</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        style={styles.createButton}
                        onPress={handleCreateTrip}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.createButtonText}>Create Trip</Text>
                    </TouchableOpacity>

                    {/* Cancel Button */}
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => navigation.goBack()}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    content: {
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 20,
    },
    headerIcon: {
        fontSize: 60,
        marginBottom: 15,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2C3E50',
        marginBottom: 8,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#666',
    },
    form: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2C3E50',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F5F7FA',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#2C3E50',
        borderWidth: 2,
        borderColor: '#E8ECF0',
    },
    inputError: {
        borderColor: '#E74C3C',
    },
    helperText: {
        fontSize: 12,
        color: '#888',
        marginTop: 5,
        marginLeft: 5,
    },
    errorText: {
        fontSize: 14,
        color: '#E74C3C',
        marginTop: 5,
        marginLeft: 5,
    },
    quickDates: {
        marginBottom: 25,
    },
    quickDatesLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 10,
    },
    quickDateButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    quickDateButton: {
        flex: 1,
        backgroundColor: '#E8F4FD',
        paddingVertical: 12,
        borderRadius: 10,
        marginHorizontal: 5,
        alignItems: 'center',
    },
    quickDateButtonText: {
        color: '#4A90E2',
        fontWeight: '600',
        fontSize: 14,
    },
    createButton: {
        backgroundColor: '#4A90E2',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 12,
    },
    createButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '600',
    },
    cancelButton: {
        backgroundColor: '#F5F7FA',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default CreateTripScreen;
