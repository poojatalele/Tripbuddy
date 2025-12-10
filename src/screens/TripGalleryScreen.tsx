// TripGalleryScreen - Photo gallery for trip using expo-image-picker
import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Image,
    Alert,
    Dimensions,
    ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useTrips } from '../context/TripContext';
import { RootStackParamList } from '../types/Trip';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'TripGallery'>;
    route: RouteProp<RootStackParamList, 'TripGallery'>;
};

// Calculate image dimensions for grid
const SCREEN_WIDTH = Dimensions.get('window').width;
const IMAGE_MARGIN = 4;
const NUM_COLUMNS = 3;
const IMAGE_SIZE = (SCREEN_WIDTH - 40 - IMAGE_MARGIN * (NUM_COLUMNS - 1) * 2) / NUM_COLUMNS;

/**
 * TripGalleryScreen - Photo gallery for trip memories
 * Features: Image picker, grid display, permission handling
 */
const TripGalleryScreen: React.FC<Props> = ({ navigation, route }) => {
    const { tripId } = route.params;
    const { getTripById, addImage } = useTrips();

    const trip = getTripById(tripId);
    const [isLoading, setIsLoading] = useState(false);

    // Handle picking an image from library
    const handlePickImage = async () => {
        try {
            // Request permission
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert(
                    'Permission Denied',
                    'Please allow access to your photo library to add images.',
                    [{ text: 'OK' }]
                );
                return;
            }

            setIsLoading(true);

            // Launch image picker
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            setIsLoading(false);

            // Check if user cancelled
            if (result.canceled) {
                return;
            }

            // Get the selected image URI
            const imageUri = result.assets[0].uri;

            // Add image to trip (auto-saves to AsyncStorage)
            addImage(tripId, imageUri);
        } catch (error) {
            setIsLoading(false);
            console.error('Error picking image:', error);
            Alert.alert('Error', 'Failed to pick image. Please try again.');
        }
    };

    // Handle taking a photo with camera
    const handleTakePhoto = async () => {
        try {
            // Request camera permission
            const { status } = await ImagePicker.requestCameraPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert(
                    'Permission Denied',
                    'Please allow access to your camera to take photos.',
                    [{ text: 'OK' }]
                );
                return;
            }

            setIsLoading(true);

            // Launch camera
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            setIsLoading(false);

            // Check if user cancelled
            if (result.canceled) {
                return;
            }

            // Get the captured image URI
            const imageUri = result.assets[0].uri;

            // Add image to trip
            addImage(tripId, imageUri);
        } catch (error) {
            setIsLoading(false);
            console.error('Error taking photo:', error);
            Alert.alert('Error', 'Failed to take photo. Please try again.');
        }
    };

    // Show options for adding photo
    const showAddOptions = () => {
        Alert.alert(
            'Add Photo',
            'Choose how to add a photo',
            [
                { text: 'Take Photo', onPress: handleTakePhoto },
                { text: 'Choose from Library', onPress: handlePickImage },
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    // Render image item
    const renderImageItem = ({ item }: { item: string }) => (
        <TouchableOpacity style={styles.imageContainer} activeOpacity={0.9}>
            <Image source={{ uri: item }} style={styles.image} />
        </TouchableOpacity>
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
                <Text style={styles.headerTitle}>📷 Gallery</Text>
                <Text style={styles.tripName}>{trip.name}</Text>
                <Text style={styles.photoCount}>{trip.images.length} photos</Text>
            </View>

            {/* Gallery Content */}
            <View style={styles.content}>
                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#9B59B6" />
                        <Text style={styles.loadingText}>Processing image...</Text>
                    </View>
                ) : trip.images.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📸</Text>
                        <Text style={styles.emptyTitle}>No photos yet</Text>
                        <Text style={styles.emptySubtitle}>
                            Add photos to capture your travel memories
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={trip.images}
                        keyExtractor={(item, index) => `${item}-${index}`}
                        renderItem={renderImageItem}
                        numColumns={NUM_COLUMNS}
                        contentContainerStyle={styles.gridContent}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>

            {/* Add Photo Button */}
            <TouchableOpacity
                style={styles.addButton}
                onPress={showAddOptions}
                activeOpacity={0.8}
                disabled={isLoading}
            >
                <Text style={styles.addButtonText}>+ Add Photo</Text>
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
        backgroundColor: '#9B59B6',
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
    photoCount: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        marginTop: 5,
    },
    content: {
        flex: 1,
        padding: 15,
    },
    gridContent: {
        paddingBottom: 80,
    },
    imageContainer: {
        width: IMAGE_SIZE,
        height: IMAGE_SIZE,
        margin: IMAGE_MARGIN,
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: '#E8ECF0',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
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
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2C3E50',
        marginBottom: 10,
    },
    emptySubtitle: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: '#666',
    },
    addButton: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        backgroundColor: '#9B59B6',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#9B59B6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    addButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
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

export default TripGalleryScreen;
