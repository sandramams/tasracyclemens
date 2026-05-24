import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Charger le profil au démarrage
    const loadUser = useCallback(async () => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            setLoading(false);
            return;
        }
        try {
            const res = await api.get('/auth/profile');
            setUser(res.data.data);
            setIsAuthenticated(true);
        } catch (error) {
            console.error('Erreur chargement profil:', error);
            localStorage.clear();
            setUser(null);
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    // Connexion
    const login = async (email, password) => {
        const res = await api.post('/auth/login', { email, password });
        const { accessToken, refreshToken, user: userData } = res.data.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        setUser(userData);
        setIsAuthenticated(true);
        return userData;
    };

    // Inscription
    const register = async (data) => {
        const res = await api.post('/auth/register', data);
        const { accessToken, refreshToken, user: userData } = res.data.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        setUser(userData);
        setIsAuthenticated(true);
        return userData;
    };

    // Déconnexion
    const logout = () => {
        localStorage.clear();
        setUser(null);
        setIsAuthenticated(false);
    };

    // 🔥 CORRECTION : Mettre à jour l'utilisateur dans le state
    const updateUser = (userData) => {
        console.log('🔄 Mise à jour du user dans le contexte:', userData);
        setUser(userData);
    };

    return (
        <AuthContext.Provider value={{
            user, loading, isAuthenticated,
            login, register, logout, updateUser, loadUser
        }}>
            {children}
        </AuthContext.Provider>
    );
};
