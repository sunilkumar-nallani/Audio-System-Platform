import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, AuthTokens } from '../types';

interface AuthContextType {
    user: User | null;
    tokens: AuthTokens | null;
    isLoading: boolean;
    login: (user: User, tokens: AuthTokens) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [tokens, setTokens] = useState<AuthTokens | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadStoredAuth();
    }, []);

    const loadStoredAuth = async () => {
        try {
            const storedUser = await AsyncStorage.getItem('user');
            const storedTokens = await AsyncStorage.getItem('tokens');

            if (storedUser && storedTokens) {
                setUser(JSON.parse(storedUser));
                setTokens(JSON.parse(storedTokens));
            }
        } catch (error) {
            console.error('Failed to load stored auth:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (userData: User, tokenData: AuthTokens) => {
        try {
            await AsyncStorage.setItem('user', JSON.stringify(userData));
            await AsyncStorage.setItem('tokens', JSON.stringify(tokenData));

            setUser(userData);
            setTokens(tokenData);
        } catch (error) {
            console.error('Failed to store auth data:', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('user');
            await AsyncStorage.removeItem('tokens');

            setUser(null);
            setTokens(null);
        } catch (error) {
            console.error('Failed to clear auth data:', error);
        }
    };

    const updateUser = (userData: User) => {
        setUser(userData);
        AsyncStorage.setItem('user', JSON.stringify(userData));
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                tokens,
                isLoading,
                login,
                logout,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};