// ExpenseTrackerScreen - Track and manage trip expenses
import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useTrips } from '../context/TripContext';
import { RootStackParamList, Expense } from '../types/Trip';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'ExpenseTracker'>;
    route: RouteProp<RootStackParamList, 'ExpenseTracker'>;
};

// Expense categories with icons
const EXPENSE_CATEGORIES = [
    { id: 'Food', label: 'Food', icon: '🍽️' },
    { id: 'Travel', label: 'Travel', icon: '🚗' },
    { id: 'Stay', label: 'Stay', icon: '🏨' },
    { id: 'Other', label: 'Other', icon: '📦' },
];

/**
 * ExpenseTrackerScreen - Add and view expenses for a trip
 * Features: Add expense form, category selection, expense list, total calculation
 */
const ExpenseTrackerScreen: React.FC<Props> = ({ navigation, route }) => {
    const { tripId } = route.params;
    const { getTripById, addExpense } = useTrips();

    const trip = getTripById(tripId);

    // Form state
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Food');

    // Calculate total expenses
    const totalExpenses = useMemo(() => {
        if (!trip) return 0;
        return trip.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    }, [trip]);

    // Generate unique ID for expense
    const generateId = (): string => {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };

    // Handle adding new expense
    const handleAddExpense = () => {
        const parsedAmount = parseFloat(amount);

        // Validate amount
        if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0');
            return;
        }

        // Create new expense object
        const newExpense: Expense = {
            id: generateId(),
            amount: parsedAmount,
            category: selectedCategory,
            description: description.trim() || `${selectedCategory} expense`,
        };

        // Add expense to context (auto-saves to AsyncStorage)
        addExpense(tripId, newExpense);

        // Clear form
        setAmount('');
        setDescription('');
        setSelectedCategory('Food');
    };

    // Get category icon
    const getCategoryIcon = (categoryId: string): string => {
        const category = EXPENSE_CATEGORIES.find((c) => c.id === categoryId);
        return category ? category.icon : '📦';
    };

    // Render expense item
    const renderExpenseItem = ({ item }: { item: Expense }) => (
        <View style={styles.expenseItem}>
            <View style={styles.expenseIcon}>
                <Text style={styles.expenseIconText}>{getCategoryIcon(item.category)}</Text>
            </View>
            <View style={styles.expenseDetails}>
                <Text style={styles.expenseDescription}>{item.description}</Text>
                <Text style={styles.expenseCategory}>{item.category}</Text>
            </View>
            <Text style={styles.expenseAmount}>₹{item.amount.toLocaleString()}</Text>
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
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Header with Total */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>💰 Expenses</Text>
                <Text style={styles.tripName}>{trip.name}</Text>
                <View style={styles.totalContainer}>
                    <Text style={styles.totalLabel}>Total Spent</Text>
                    <Text style={styles.totalAmount}>₹{totalExpenses.toLocaleString()}</Text>
                </View>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Add Expense Form */}
                <View style={styles.formCard}>
                    <Text style={styles.formTitle}>Add New Expense</Text>

                    {/* Amount Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Amount (₹)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter amount"
                            placeholderTextColor="#999"
                            keyboardType="decimal-pad"
                            value={amount}
                            onChangeText={setAmount}
                        />
                    </View>

                    {/* Category Selection */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Category</Text>
                        <View style={styles.categoryContainer}>
                            {EXPENSE_CATEGORIES.map((category) => (
                                <TouchableOpacity
                                    key={category.id}
                                    style={[
                                        styles.categoryButton,
                                        selectedCategory === category.id && styles.categoryButtonSelected,
                                    ]}
                                    onPress={() => setSelectedCategory(category.id)}
                                    activeOpacity={0.7}
                                >
                                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                                    <Text
                                        style={[
                                            styles.categoryLabel,
                                            selectedCategory === category.id && styles.categoryLabelSelected,
                                        ]}
                                    >
                                        {category.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Description Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description (Optional)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., Lunch at local restaurant"
                            placeholderTextColor="#999"
                            value={description}
                            onChangeText={setDescription}
                        />
                    </View>

                    {/* Add Button */}
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={handleAddExpense}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.addButtonText}>Add Expense</Text>
                    </TouchableOpacity>
                </View>

                {/* Expense List */}
                <View style={styles.listSection}>
                    <Text style={styles.listTitle}>
                        Expense History ({trip.expenses.length})
                    </Text>
                    {trip.expenses.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>📊</Text>
                            <Text style={styles.emptyText}>No expenses recorded yet</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={[...trip.expenses].reverse()}
                            keyExtractor={(item) => item.id}
                            renderItem={renderExpenseItem}
                            scrollEnabled={false}
                            contentContainerStyle={styles.listContent}
                        />
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    header: {
        backgroundColor: '#27AE60',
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
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.9)',
        marginTop: 5,
    },
    totalContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
        padding: 15,
        marginTop: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    totalAmount: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    content: {
        flex: 1,
        padding: 15,
    },
    formCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    formTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2C3E50',
        marginBottom: 16,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2C3E50',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F5F7FA',
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: '#2C3E50',
    },
    categoryContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    categoryButton: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        marginHorizontal: 4,
        borderRadius: 10,
        backgroundColor: '#F5F7FA',
    },
    categoryButtonSelected: {
        backgroundColor: '#E8F5E9',
        borderWidth: 2,
        borderColor: '#27AE60',
    },
    categoryIcon: {
        fontSize: 24,
        marginBottom: 4,
    },
    categoryLabel: {
        fontSize: 12,
        color: '#666',
    },
    categoryLabelSelected: {
        color: '#27AE60',
        fontWeight: '600',
    },
    addButton: {
        backgroundColor: '#27AE60',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    addButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    listSection: {
        marginBottom: 30,
    },
    listTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2C3E50',
        marginBottom: 12,
    },
    listContent: {
        paddingBottom: 10,
    },
    expenseItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    expenseIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F5F7FA',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    expenseIconText: {
        fontSize: 22,
    },
    expenseDetails: {
        flex: 1,
    },
    expenseDescription: {
        fontSize: 15,
        fontWeight: '500',
        color: '#2C3E50',
    },
    expenseCategory: {
        fontSize: 13,
        color: '#888',
        marginTop: 2,
    },
    expenseAmount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#27AE60',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
    },
    emptyIcon: {
        fontSize: 50,
        marginBottom: 10,
    },
    emptyText: {
        fontSize: 16,
        color: '#888',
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

export default ExpenseTrackerScreen;
