import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Card, Title, TextInput, ActivityIndicator } from 'react-native-paper';
import { authAPI } from '../services/api';

interface Props {
    navigation: any;
}

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('newuser@example.com');
    const [phone, setPhone] = useState('9876543210');

    const handleRegister = async () => {
        try {
            setLoading(true);

            const response = await authAPI.register({
                email,
                phone,
                googleToken: 'demo-token'
            });

            if (response.data.success) {
                Alert.alert('Success!', response.data.message);
                navigation.navigate('OTPVerification', { phone });
            }
        } catch (error: any) {
            console.error('Registration error:', error);
            Alert.alert('Registration Failed', error.response?.data?.message || 'Please try again');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.title}>Create Account</Title>

                    <TextInput
                        label="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        mode="outlined"
                        style={styles.input}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <TextInput
                        label="Phone Number"
                        value={phone}
                        onChangeText={setPhone}
                        mode="outlined"
                        style={styles.input}
                        keyboardType="phone-pad"
                    />

                    <Button
                        mode="contained"
                        onPress={handleRegister}
                        disabled={loading}
                        style={styles.button}
                        icon="account-plus"
                    >
                        {loading ? <ActivityIndicator color="white" /> : 'Create Account'}
                    </Button>

                    <Button
                        mode="text"
                        onPress={() => navigation.goBack()}
                        style={styles.button}
                    >
                        Already have an account? Sign In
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
        marginBottom: 30,
        fontSize: 24,
    },
    input: {
        marginBottom: 16,
    },
    button: {
        marginVertical: 8,
        paddingVertical: 8,
    },
});

export default RegisterScreen;