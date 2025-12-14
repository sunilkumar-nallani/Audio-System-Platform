import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Card, Title, Paragraph, TextInput, ActivityIndicator } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

interface Props {
    navigation: any;
    route: any;
}

const OTPVerificationScreen: React.FC<Props> = ({ navigation, route }) => {
    const [loading, setLoading] = useState(false);
    const [otp, setOtp] = useState('123456');
    const { login } = useAuth();
    const { phone } = route.params;

    const handleVerifyOTP = async () => {
        try {
            setLoading(true);

            const response = await authAPI.verifyOTP({
                phone,
                otp
            });

            if (response.data.success) {
                await login(response.data.data.user, response.data.data.tokens);
                Alert.alert('Success!', 'Phone verified successfully!');
                navigation.replace('Home');
            }
        } catch (error: any) {
            console.error('OTP verification error:', error);
            Alert.alert('Verification Failed', error.response?.data?.message || 'Please try again');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Title style={styles.title}>Verify Your Phone</Title>
                    <Paragraph style={styles.subtitle}>
                        Enter the 6-digit code sent to {phone}
                    </Paragraph>
                    <Paragraph style={styles.demoNote}>
                        Demo Mode: Use any 6-digit code (e.g., 123456)
                    </Paragraph>

                    <TextInput
                        label="Verification Code"
                        value={otp}
                        onChangeText={setOtp}
                        mode="outlined"
                        style={styles.input}
                        keyboardType="number-pad"
                        maxLength={6}
                    />

                    <Button
                        mode="contained"
                        onPress={handleVerifyOTP}
                        disabled={loading}
                        style={styles.button}
                        icon="check"
                    >
                        {loading ? <ActivityIndicator color="white" /> : 'Verify & Continue'}
                    </Button>

                    <Button
                        mode="text"
                        onPress={() => navigation.goBack()}
                        style={styles.button}
                    >
                        Change Phone Number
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
        marginBottom: 10,
        color: '#666',
    },
    demoNote: {
        textAlign: 'center',
        marginBottom: 30,
        color: '#6200ee',
        fontStyle: 'italic',
    },
    input: {
        marginBottom: 16,
        textAlign: 'center',
    },
    button: {
        marginVertical: 8,
        paddingVertical: 8,
    },
});

export default OTPVerificationScreen;