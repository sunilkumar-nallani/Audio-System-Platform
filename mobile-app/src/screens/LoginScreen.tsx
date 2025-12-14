import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Card, Title, Paragraph, ActivityIndicator, TextInput } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

interface Props {
    navigation: any;
}

const LoginScreen: React.FC<Props> = ({ navigation }) => {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('user@example.com');
    const { login } = useAuth();

    const handleLogin = async () => {
        try {
            setLoading(true);

            const response = await authAPI.login({
                googleToken: 'demo-token',
                email: email
            });

            if (response.data.success) {
                await login(response.data.data.user, response.data.data.tokens);
                navigation.replace('Home');
            }
        } catch (error: any) {
            console.error('Login error:', error);

            if (error.response?.status === 404) {
                Alert.alert(
                    'Account Not Found',
                    'Please register first.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Register', onPress: () => navigation.navigate('Register') }
                    ]
                );
            } else {
                Alert.alert('Login Failed', error.response?.data?.message || 'Please try again');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.title}>Welcome Back!</Title>
                    <Paragraph style={styles.subtitle}>
                        Sign in to access your audio files
                    </Paragraph>

                    <TextInput
                        label="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        mode="outlined"
                        style={styles.input}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <Button
                        mode="contained"
                        onPress={handleLogin}
                        disabled={loading}
                        style={styles.button}
                        icon="google"
                    >
                        {loading ? <ActivityIndicator color="white" /> : 'Sign In with Google'}
                    </Button>

                    <Button
                        mode="outlined"
                        onPress={() => navigation.navigate('Register')}
                        style={styles.button}
                    >
                        Create New Account
                    </Button>
                </Card.Content>
            </Card>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    card: {
        padding: 20,
    },
    title: {
        textAlign: 'center',
        marginBottom: 10,
        fontSize: 24,
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: 30,
        color: '#666',
    },
    input: {
        marginBottom: 16,
    },
    button: {
        marginVertical: 8,
        paddingVertical: 8,
    },
});

export default LoginScreen;