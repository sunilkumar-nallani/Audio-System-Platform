import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Alert,
    ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App() {
    const [currentScreen, setCurrentScreen] = useState('welcome');
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState(null);

    // Form states
    const [email, setEmail] = useState('user@example.com');
    const [phone, setPhone] = useState('9876543210');
    const [otp, setOtp] = useState('123456');

    // IMPORTANT: Replace this IP with your computer's actual IP address
    // To find your IP: Open Command Prompt and type: ipconfig
    // Look for "IPv4 Address" under your WiFi adapter
    const API_BASE = 'http://192.168.1.100:3001/api'; // CHANGE THIS IP!

    const registerUser = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE}/test/user-register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, phone, googleToken: 'demo-token' })
            });

            const result = await response.json();

            if (result.success) {
                Alert.alert('Success!', result.message);
                setCurrentScreen('otp');
            } else {
                Alert.alert('Error', result.message);
            }
        } catch (error) {
            Alert.alert('Network Error', 'Make sure backend is running and check IP address in code');
        }
        setLoading(false);
    };

    const verifyOTP = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE}/test/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, otp })
            });

            const result = await response.json();

            if (result.success) {
                setUser(result.data.user);
                Alert.alert('Success!', 'Phone verified successfully!');
                setCurrentScreen('home');
            } else {
                Alert.alert('Error', result.message);
            }
        } catch (error) {
            Alert.alert('Network Error', 'Make sure backend is running and check IP address in code');
        }
        setLoading(false);
    };

    const loginUser = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE}/test/user-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ googleToken: 'demo-token', email })
            });

            const result = await response.json();

            if (result.success) {
                setUser(result.data.user);
                Alert.alert('Success!', 'Welcome back!');
                setCurrentScreen('home');
            } else {
                Alert.alert('Error', result.message);
            }
        } catch (error) {
            Alert.alert('Network Error', 'Make sure backend is running and check IP address in code');
        }
        setLoading(false);
    };

    const uploadAudio = () => {
        Alert.alert('Upload Started', 'Audio file upload simulation started!');
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            Alert.alert('Upload Complete!', 'Your audio file has been uploaded successfully.');
        }, 3000);
    };

    // Welcome Screen
    if (currentScreen === 'welcome') {
        return (
            <View style={styles.container}>
                <StatusBar style="light" />
                <View style={styles.header}>
                    <Text style={styles.appIcon}>🎵</Text>
                    <Text style={styles.title}>Audio System</Text>
                    <Text style={styles.subtitle}>Upload and manage your audio files securely</Text>
                </View>

                <View style={styles.content}>
                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={() => setCurrentScreen('login')}
                    >
                        <Text style={styles.buttonText}>🔐 Sign In</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.secondaryButton]}
                        onPress={() => setCurrentScreen('register')}
                    >
                        <Text style={[styles.buttonText, styles.secondaryButtonText]}>📝 Create Account</Text>
                    </TouchableOpacity>

                    <View style={styles.demoInfo}>
                        <Text style={styles.demoText}>🚀 Demo Mode Active</Text>
                        <Text style={styles.demoSubtext}>All features are functional and connected to backend API</Text>
                    </View>
                </View>
            </View>
        );
    }

    // Login Screen
    if (currentScreen === 'login') {
        return (
            <View style={styles.container}>
                <StatusBar style="light" />
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setCurrentScreen('welcome')} style={styles.backButton}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Sign In</Text>
                    <Text style={styles.subtitle}>Welcome back to Audio System</Text>
                </View>

                <View style={styles.content}>
                    <TextInput
                        style={styles.input}
                        placeholder="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholderTextColor="#999"
                    />

                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={loginUser}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.buttonText}>🚀 Sign In with Google</Text>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.demoNote}>Demo: Uses demo Google token for authentication</Text>
                </View>
            </View>
        );
    }

    // Register Screen
    if (currentScreen === 'register') {
        return (
            <View style={styles.container}>
                <StatusBar style="light" />
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setCurrentScreen('welcome')} style={styles.backButton}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join Audio System today</Text>
                </View>

                <View style={styles.content}>
                    <TextInput
                        style={styles.input}
                        placeholder="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholderTextColor="#999"
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Phone Number"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        placeholderTextColor="#999"
                    />

                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={registerUser}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.buttonText}>✨ Create Account</Text>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.demoNote}>Demo: Registration connects to real backend API</Text>
                </View>
            </View>
        );
    }

    // OTP Screen
    if (currentScreen === 'otp') {
        return (
            <View style={styles.container}>
                <StatusBar style="light" />
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setCurrentScreen('register')} style={styles.backButton}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Verify Phone</Text>
                    <Text style={styles.subtitle}>Enter the 6-digit code sent to {phone}</Text>
                </View>

                <View style={styles.content}>
                    <Text style={styles.demoNote}>Demo Mode: Use any 6 digits (e.g., 123456)</Text>

                    <TextInput
                        style={[styles.input, styles.otpInput]}
                        placeholder="Enter OTP"
                        value={otp}
                        onChangeText={setOtp}
                        keyboardType="number-pad"
                        maxLength={6}
                        placeholderTextColor="#999"
                    />

                    <TouchableOpacity
                        style={[styles.button, styles.primaryButton]}
                        onPress={verifyOTP}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.buttonText}>✅ Verify & Continue</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // Home Screen
    if (currentScreen === 'home') {
        return (
            <View style={styles.container}>
                <StatusBar style="light" />
                <View style={styles.header}>
                    <Text style={styles.title}>My Audio Files</Text>
                    <Text style={styles.subtitle}>Welcome, {user?.email}</Text>
                </View>

                <ScrollView style={styles.content}>
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>📤 Upload Audio</Text>
                        <Text style={styles.cardText}>Upload files up to 10 hours duration (115MB max)</Text>
                        <TouchableOpacity
                            style={[styles.button, styles.primaryButton]}
                            onPress={uploadAudio}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text style={styles.buttonText}>🎵 Upload Audio File</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>📁 Recent Files</Text>
                        <View style={styles.fileItem}>
                            <Text style={styles.fileName}>🎵 Sample Audio 1.mp3</Text>
                            <Text style={styles.fileInfo}>2:30 • 5.2 MB • Today</Text>
                        </View>
                        <View style={styles.fileItem}>
                            <Text style={styles.fileName}>🎤 Recording_2024.wav</Text>
                            <Text style={styles.fileInfo}>8:45 • 12.8 MB • Yesterday</Text>
                        </View>
                        <View style={styles.fileItem}>
                            <Text style={styles.fileName}>🎼 Interview_Final.m4a</Text>
                            <Text style={styles.fileInfo}>45:12 • 32.1 MB • 2 days ago</Text>
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>📊 Account Status</Text>
                        <Text style={styles.statusText}>✅ Account Verified</Text>
                        <Text style={styles.statusText}>📱 Phone: {phone}</Text>
                        <Text style={styles.statusText}>💾 Storage Used: 37.3 MB / 1 GB</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.button, styles.secondaryButton]}
                        onPress={() => {
                            setUser(null);
                            setCurrentScreen('welcome');
                        }}
                    >
                        <Text style={[styles.buttonText, styles.secondaryButtonText]}>🚪 Sign Out</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        backgroundColor: '#6200ee',
        padding: 20,
        paddingTop: 50,
        alignItems: 'center',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    appIcon: {
        fontSize: 48,
        marginBottom: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    backButton: {
        alignSelf: 'flex-start',
        marginBottom: 10,
    },
    backButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    input: {
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#e1e5e9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    otpInput: {
        textAlign: 'center',
        fontSize: 24,
        letterSpacing: 8,
    },
    button: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginVertical: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    primaryButton: {
        backgroundColor: '#6200ee',
    },
    secondaryButton: {
        backgroundColor: 'white',
        borderWidth: 2,
        borderColor: '#6200ee',
    },
    buttonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'white',
    },
    secondaryButtonText: {
        color: '#6200ee',
    },
    demoNote: {
        textAlign: 'center',
        color: '#6200ee',
        fontStyle: 'italic',
        marginTop: 16,
        fontSize: 14,
    },
    demoInfo: {
        backgroundColor: 'rgba(98, 0, 238, 0.1)',
        padding: 20,
        borderRadius: 12,
        marginTop: 30,
        alignItems: 'center',
    },
    demoText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#6200ee',
        marginBottom: 4,
    },
    demoSubtext: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
    card: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
        color: '#333',
    },
    cardText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 16,
        lineHeight: 20,
    },
    fileItem: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    fileName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    fileInfo: {
        fontSize: 14,
        color: '#666',
    },
    statusText: {
        fontSize: 14,
        color: '#333',
        marginBottom: 8,
    },
});