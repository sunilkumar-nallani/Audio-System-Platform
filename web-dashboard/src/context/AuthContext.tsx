import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { EnterpriseUser, AuthTokens } from '../types';

interface AuthContextType {
    user: EnterpriseUser | null;
    tokens: AuthTokens | null;
    isLoading: boolean;
    login: (user: EnterpriseUser, tokens: AuthTokens) => Promise<void>;
    logout: () => void;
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
    const [user, setUser] = useState<EnterpriseUser | null>(null);
    const [tokens, setTokens] = useState<AuthTokens | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadStoredAuth();
    }, []);

    const loadStoredAuth = () => {
        try {
            const storedUser = Cookies.get('user');
            const storedTokens = Cookies.get('tokens');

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

    const login = async (userData: EnterpriseUser, tokenData: AuthTokens) => {
        try {
            // Store in cookies with 8 hour expiry
            Cookies.set('user', JSON.stringify(userData), { expires: 1 / 3 });
            Cookies.set('tokens', JSON.stringify(tokenData), { expires: 1 / 3 });

            setUser(userData);
            setTokens(tokenData);
        } catch (error) {
            console.error('Failed to store auth data:', error);
            throw error;
        }
    };

    const logout = () => {
        Cookies.remove('user');
        Cookies.remove('tokens');
        setUser(null);
        setTokens(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                tokens,
                isLoading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};