import { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    // Role can be decoding from token or stored in localstorage. 
    // For simplicity, we can store role in localstorage on login.
    const [role, setRole] = useState(localStorage.getItem('role') || null);

    useEffect(() => {
        // Here we could validate token or fetch profile
        const token = localStorage.getItem('access');
        if (token) {
            // Decode or fetch user info?
            // Since we track role, we assume logged in.
            // We can check if token is valid via a simple call or rely on interceptor 401 to logout.
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const response = await api.post('auth/login/', { email, password });
        localStorage.setItem('access', response.data.access);
        localStorage.setItem('refresh', response.data.refresh);
        localStorage.setItem('role', response.data.role);
        setRole(response.data.role);
        setUser({ email, role: response.data.role });
    };

    const signup = async (email, password, role) => {
        return await api.post('auth/signup/', { email, password, role });
    };

    const verifyOtp = async (email, otp) => {
        await api.post('auth/verify-email/', { email, otp });
    };

    const logout = () => {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        localStorage.removeItem('role');
        setUser(null);
        setRole(null);
    };

    return (
        <AuthContext.Provider value={{ user, role, login, signup, verifyOtp, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
