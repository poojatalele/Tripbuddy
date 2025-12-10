// TripSummaryScreen - Overview of trip with currency conversion
import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useTrips } from '../context/TripContext';
import { RootStackParamList } from '../types/Trip';
import { convertCurrency, SUPPORTED_CURRENCIES } from '../services/currencyService';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'TripSummary'>;
    route: RouteProp<RootStackParamList, 'TripSummary'>;
};

// Currency symbols mapping
const CURRENCY_SYMBOLS: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    AUD: 'A$',
    CAD: 'C$',
};

/**
 * TripSummaryScreen - Complete overview of a trip
 * Features: Stats, navigation to sub-screens, currency conversion API
 */
const TripSummaryScreen: React.FC<Props> = ({ navigation, route }) => {
    const { tripId } = route.params;
    const { getTripById } = useTrips();

    const trip = getTripById(tripId);

    // Currency conversion state
    const [selectedCurrency, setSelectedCurrency] = useState('USD');
    const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const [conversionError, setConversionError] = useState<string | null>(null);

    // Calculate total expenses
    const totalExpenses = useMemo(() => {
        if (!trip) return 0;
        return trip.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    }, [trip]);

    // Calculate number of days
    const numberOfDays = useMemo(() => {
        if (!trip) return 0;
        const start = new Date(trip.startDate);
        const end = new Date(trip.endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }, [trip]);

    // Calculate total activities
    const totalActivities = useMemo(() => {
        if (!trip) return 0;
        return trip.itinerary.reduce((sum, day) => sum + day.activities.length, 0);
    }, [trip]);

    // Format date for display
    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Handle currency conversion
    const handleCurrencyConversion = async (currency: string) => {
        setSelectedCurrency(currency);
        setConversionError(null);
        setIsConverting(true);

        try {
            const converted = await convertCurrency(totalExpenses, 'INR', currency);
            setConvertedAmount(converted);
        } catch (error) {
            console.error('Currency conversion failed:', error);
            setConversionError('Failed to convert. Please try again.');
            setConvertedAmount(null);
        } finally {
            setIsConverting(false);
        }
    };

    // Convert on mount and when total changes
    useEffect(() => {
        if (totalExpenses > 0) {
            handleCurrencyConversion(selectedCurrency);
        }
    }, [totalExpenses]);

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
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{trip.name}</Text>
                <Text style={styles.dateRange}>
                    📅 {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                </Text>
            </View>

            {/* Stats Grid */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <Text style={styles.statIcon}>📆</Text>
                    <Text style={styles.statValue}>{numberOfDays}</Text>
                    <Text style={styles.statLabel}>Days</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statIcon}>📝</Text>
                    <Text style={styles.statValue}>{totalActivities}</Text>
                    <Text style={styles.statLabel}>Activities</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statIcon}>💸</Text>
                    <Text style={styles.statValue}>{trip.expenses.length}</Text>
                    <Text style={styles.statLabel}>Expenses</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statIcon}>📷</Text>
                    <Text style={styles.statValue}>{trip.images.length}</Text>
                    <Text style={styles.statLabel}>Photos</Text>
                </View>
            </View>

            {/* Expenses Summary with Currency Conversion */}
            <View style={styles.expenseCard}>
                <Text style={styles.sectionTitle}>💰 Expense Summary</Text>

                {/* Base Currency Total */}
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total in INR</Text>
                    <Text style={styles.totalValue}>₹{totalExpenses.toLocaleString()}</Text>
                </View>

                {/* Currency Selector */}
                <View style={styles.currencySection}>
                    <Text style={styles.currencyLabel}>Convert to:</Text>
                    <View style={styles.currencyButtons}>
                        {['USD', 'EUR', 'GBP', 'JPY'].map((currency) => (
                            <TouchableOpacity
                                key={currency}
                                style={[
                                    styles.currencyButton,
                                    selectedCurrency === currency && styles.currencyButtonActive,
                                ]}
                                onPress={() => handleCurrencyConversion(currency)}
                                activeOpacity={0.7}
                            >
                                <Text
                                    style={[
                                        styles.currencyButtonText,
                                        selectedCurrency === currency && styles.currencyButtonTextActive,
                                    ]}
                                >
                                    {currency}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Converted Amount */}
                <View style={styles.convertedContainer}>
                    {isConverting ? (
                        <ActivityIndicator size="small" color="#4A90E2" />
                    ) : conversionError ? (
                        <Text style={styles.conversionError}>{conversionError}</Text>
                    ) : convertedAmount !== null ? (
                        <View style={styles.convertedRow}>
                            <Text style={styles.convertedLabel}>Total in {selectedCurrency}</Text>
                            <Text style={styles.convertedValue}>
                                {CURRENCY_SYMBOLS[selectedCurrency] || ''}{convertedAmount.toLocaleString()}
                            </Text>
                        </View>
                    ) : null}
                </View>
            </View>

            {/* Navigation Buttons */}
            <View style={styles.navigationSection}>
                <Text style={styles.sectionTitle}>📋 Manage Trip</Text>

                <TouchableOpacity
                    style={[styles.navButton, { backgroundColor: '#FF9800' }]}
                    onPress={() => navigation.navigate('ItineraryPlanner', { tripId })}
                    activeOpacity={0.8}
                >
                    <Text style={styles.navButtonIcon}>📋</Text>
                    <View style={styles.navButtonContent}>
                        <Text style={styles.navButtonTitle}>Itinerary Planner</Text>
                        <Text style={styles.navButtonSubtitle}>
                            Plan daily activities
                        </Text>
                    </View>
                    <Text style={styles.navButtonArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.navButton, { backgroundColor: '#27AE60' }]}
                    onPress={() => navigation.navigate('ExpenseTracker', { tripId })}
                    activeOpacity={0.8}
                >
                    <Text style={styles.navButtonIcon}>💰</Text>
                    <View style={styles.navButtonContent}>
                        <Text style={styles.navButtonTitle}>Expense Tracker</Text>
                        <Text style={styles.navButtonSubtitle}>
                            Track your spending
                        </Text>
                    </View>
                    <Text style={styles.navButtonArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.navButton, { backgroundColor: '#9B59B6' }]}
                    onPress={() => navigation.navigate('TripGallery', { tripId })}
                    activeOpacity={0.8}
                >
                    <Text style={styles.navButtonIcon}>📷</Text>
                    <View style={styles.navButtonContent}>
                        <Text style={styles.navButtonTitle}>Photo Gallery</Text>
                        <Text style={styles.navButtonSubtitle}>
                            View your memories
                        </Text>
                    </View>
                    <Text style={styles.navButtonArrow}>→</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.navButton, { backgroundColor: '#3498DB' }]}
                    onPress={() => navigation.navigate('WebView', {
                        url: 'https://www.lonelyplanet.com/',
                        title: 'Travel Inspiration',
                    })}
                    activeOpacity={0.8}
                >
                    <Text style={styles.navButtonIcon}>🌍</Text>
                    <View style={styles.navButtonContent}>
                        <Text style={styles.navButtonTitle}>Travel Inspiration</Text>
                        <Text style={styles.navButtonSubtitle}>
                            Discover new destinations
                        </Text>
                    </View>
                    <Text style={styles.navButtonArrow}>→</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.bottomSpacing} />
        </ScrollView>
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
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 8,
    },
    dateRange: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    statsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        padding: 15,
        marginTop: -20,
    },
    statCard: {
        width: '48%',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    statIcon: {
        fontSize: 28,
        marginBottom: 8,
    },
    statValue: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2C3E50',
    },
    statLabel: {
        fontSize: 14,
        color: '#888',
        marginTop: 4,
    },
    expenseCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        marginHorizontal: 15,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#2C3E50',
        marginBottom: 16,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E8ECF0',
    },
    totalLabel: {
        fontSize: 16,
        color: '#666',
    },
    totalValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#27AE60',
    },
    currencySection: {
        marginBottom: 16,
    },
    currencyLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 10,
    },
    currencyButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    currencyButton: {
        flex: 1,
        paddingVertical: 10,
        marginHorizontal: 4,
        borderRadius: 8,
        backgroundColor: '#F5F7FA',
        alignItems: 'center',
    },
    currencyButtonActive: {
        backgroundColor: '#4A90E2',
    },
    currencyButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    currencyButtonTextActive: {
        color: '#FFFFFF',
    },
    convertedContainer: {
        alignItems: 'center',
        paddingTop: 10,
        minHeight: 50,
    },
    convertedRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
    },
    convertedLabel: {
        fontSize: 16,
        color: '#666',
    },
    convertedValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#4A90E2',
    },
    conversionError: {
        fontSize: 14,
        color: '#E74C3C',
    },
    navigationSection: {
        paddingHorizontal: 15,
        marginBottom: 20,
    },
    navButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
    },
    navButtonIcon: {
        fontSize: 28,
        marginRight: 14,
    },
    navButtonContent: {
        flex: 1,
    },
    navButtonTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    navButtonSubtitle: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 2,
    },
    navButtonArrow: {
        fontSize: 22,
        color: '#FFFFFF',
    },
    bottomSpacing: {
        height: 30,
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

export default TripSummaryScreen;
