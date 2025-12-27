import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); // { name, email, role }

    const login = (email, password) => {
        // Mock Login Logic
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (email === 'admin@gearguard.com' && password === 'admin123') {
                    setUser({ name: 'Admin User', email, role: 'Admin' });
                    resolve(true);
                } else if (email === 'tech@gearguard.com' && password === 'tech123') {
                    setUser({ name: 'Technician John', email, role: 'Technician' });
                    resolve(true);
                } else {
                    reject({ message: 'Invalid credentials' });
                }
            }, 800);
        });
    };

    const signup = (name, email, password, role) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                setUser({ name, email, role });
                resolve(true);
            }, 800);
        });
    }

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};
