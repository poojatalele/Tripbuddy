// WebViewScreen - Travel inspiration using react-native-webview
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types/Trip';

type Props = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'WebView'>;
    route: RouteProp<RootStackParamList, 'WebView'>;
};

/**
 * WebViewScreen - Display travel websites for inspiration
 * Features: WebView integration, loading indicator, error handling
 */
const WebViewScreen: React.FC<Props> = ({ navigation, route }) => {
    const { url, title } = route.params;
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    // Handle WebView load start
    const handleLoadStart = () => {
        setIsLoading(true);
        setHasError(false);
    };

    // Handle WebView load end
    const handleLoadEnd = () => {
        setIsLoading(false);
    };

    // Handle WebView error
    const handleError = () => {
        setIsLoading(false);
        setHasError(true);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.7}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <View style={styles.headerTitle}>
                    <Text style={styles.title} numberOfLines={1}>
                        🌍 {title}
                    </Text>
                    <Text style={styles.url} numberOfLines={1}>
                        {url}
                    </Text>
                </View>
            </View>

            {/* Loading Indicator */}
            {isLoading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#4A90E2" />
                    <Text style={styles.loadingText}>Loading travel inspiration...</Text>
                </View>
            )}

            {/* Error State */}
            {hasError ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorIcon}>🌐</Text>
                    <Text style={styles.errorTitle}>Unable to load page</Text>
                    <Text style={styles.errorSubtitle}>
                        Please check your internet connection and try again.
                    </Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={() => setHasError(false)}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                // WebView
                <WebView
                    source={{ uri: url }}
                    style={styles.webView}
                    onLoadStart={handleLoadStart}
                    onLoadEnd={handleLoadEnd}
                    onError={handleError}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    startInLoadingState={false}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#3498DB',
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 15,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    backButtonText: {
        fontSize: 22,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    headerTitle: {
        flex: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    url: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
        marginTop: 2,
    },
    webView: {
        flex: 1,
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F7FA',
        zIndex: 10,
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: '#666',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    errorIcon: {
        fontSize: 60,
        marginBottom: 20,
    },
    errorTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2C3E50',
        marginBottom: 10,
    },
    errorSubtitle: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
        marginBottom: 25,
    },
    retryButton: {
        backgroundColor: '#4A90E2',
        paddingHorizontal: 30,
        paddingVertical: 14,
        borderRadius: 10,
    },
    retryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default WebViewScreen;
