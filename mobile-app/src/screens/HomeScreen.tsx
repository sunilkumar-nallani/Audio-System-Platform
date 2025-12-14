import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import {
    Card,
    Title,
    Paragraph,
    Button,
    List,
    Divider,
    ActivityIndicator,
    FAB
} from 'react-native-paper';
import { useAuth } from '../context/AuthContext';

interface Props {
    navigation: any;
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
    const { user, logout } = useAuth();
    const [uploads, setUploads] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadUploads();
    }, []);

    const loadUploads = async () => {
        try {
            setLoading(true);
            // Simulate loading uploads
            setTimeout(() => {
                setUploads([
                    {
                        id: '1',
                        original_name: 'Sample Audio 1.mp3',
                        duration: 150,
                        file_size: 5242880,
                        uploaded_at: new Date().toISOString()
                    },
                    {
                        id: '2',
                        original_name: 'Recording_2024.wav',
                        duration: 525,
                        file_size: 13421772,
                        uploaded_at: new Date(Date.now() - 86400000).toISOString()
                    }
                ]);
                setLoading(false);
                setRefreshing(false);
            }, 1000);
        } catch (error) {
            console.error('Failed to load uploads:', error);
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadUploads();
    };

    const formatDuration = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const formatFileSize = (bytes: number) => {
        const mb = bytes / (1024 * 1024);
        return `${mb.toFixed(1)} MB`;
    };

    const handleLogout = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', onPress: logout, style: 'destructive' }
            ]
        );
    };

    if (loading && uploads.length === 0) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" />
                <Paragraph style={styles.loadingText}>Loading your audio files...</Paragraph>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Welcome Card */}
                <Card style={styles.welcomeCard}>
                    <Card.Content>
                        <Title>Welcome back!</Title>
                        <Paragraph>{user?.email}</Paragraph>
                        <Paragraph style={styles.statusText}>
                            {user?.isVerified ? '✅ Account Verified' : '⚠️ Account Pending Verification'}
                        </Paragraph>
                    </Card.Content>
                </Card>

                {/* Quick Actions */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Title>Quick Actions</Title>
                        <Button
                            mode="contained"
                            onPress={() => navigation.navigate('AudioUpload')}
                            style={styles.actionButton}
                            icon="upload"
                        >
                            Upload Audio File
                        </Button>
                        <Button
                            mode="outlined"
                            onPress={() => Alert.alert('Coming Soon', 'Pricing calculator will be available soon!')}
                            style={styles.actionButton}
                            icon="calculator"
                        >
                            Calculate Pricing
                        </Button>
                    </Card.Content>
                </Card>

                {/* Recent Uploads */}
                <Card style={styles.card}>
                    <Card.Content>
                        <Title>Recent Uploads</Title>
                        {uploads.length === 0 ? (
                            <Paragraph style={styles.emptyText}>
                                No uploads yet. Upload your first audio file!
                            </Paragraph>
                        ) : (
                            uploads.map((upload: any, index) => (
                                <View key={upload.id}>
                                    <List.Item
                                        title={upload.original_name}
                                        description={`${formatDuration(upload.duration)} • ${formatFileSize(upload.file_size)}`}
                                        left={(props) => <List.Icon {...props} icon="music" />}
                                        right={(props) => (
                                            <Paragraph {...props} style={styles.uploadDate}>
                                                {new Date(upload.uploaded_at).toLocaleDateString()}
                                            </Paragraph>
                                        )}
                                    />
                                    {index < uploads.length - 1 && <Divider />}
                                </View>
                            ))
                        )}
                    </Card.Content>
                </Card>

                {/* Logout Button */}
                <Button
                    mode="outlined"
                    onPress={handleLogout}
                    style={styles.logoutButton}
                    textColor="#d32f2f"
                >
                    Sign Out
                </Button>
            </ScrollView>

            {/* Floating Action Button */}
            <FAB
                style={styles.fab}
                icon="plus"
                onPress={() => navigation.navigate('AudioUpload')}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 16,
        textAlign: 'center',
    },
    welcomeCard: {
        margin: 16,
        marginBottom: 8,
    },
    card: {
        margin: 16,
        marginVertical: 8,
    },
    actionButton: {
        marginVertical: 4,
    },
    emptyText: {
        textAlign: 'center',
        color: '#666',
        fontStyle: 'italic',
        marginTop: 16,
    },
    uploadDate: {
        fontSize: 12,
        color: '#666',
        alignSelf: 'center',
    },
    logoutButton: {
        margin: 16,
        marginTop: 8,
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
    },
    statusText: {
        marginTop: 4,
        fontSize: 14,
    },
});

export default HomeScreen;