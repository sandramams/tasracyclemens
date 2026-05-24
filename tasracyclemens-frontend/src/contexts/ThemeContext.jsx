import { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('theme') || 'LIGHT';
    });

    useEffect(() => {
        localStorage.setItem('theme', theme);
        if (theme === 'DARK') {
            document.documentElement.style.setProperty('--bg-primary', '#1a1a2e');
            document.documentElement.style.setProperty('--bg-secondary', '#16213e');
            document.documentElement.style.setProperty('--bg-card', '#1a1a2e');
            document.documentElement.style.setProperty('--text-primary', '#e0d8e8');
            document.documentElement.style.setProperty('--text-secondary', '#a095a8');
            document.documentElement.style.setProperty('--text-muted', '#706878');
            document.documentElement.style.setProperty('--border', '#2a2a4e');
            document.documentElement.style.setProperty('--shadow', '0 2px 12px rgba(0,0,0,0.3)');
            document.body.style.backgroundColor = '#0f0f23';
            document.body.style.color = '#e0d8e8';
        } else {
            document.documentElement.style.setProperty('--bg-primary', '#FDF6F9');
            document.documentElement.style.setProperty('--bg-secondary', '#FFFFFF');
            document.documentElement.style.setProperty('--bg-card', '#FFFFFF');
            document.documentElement.style.setProperty('--text-primary', '#4A3F47');
            document.documentElement.style.setProperty('--text-secondary', '#8B7E84');
            document.documentElement.style.setProperty('--text-muted', '#B0A5AB');
            document.documentElement.style.setProperty('--border', '#E8D5E0');
            document.documentElement.style.setProperty('--shadow', '0 2px 12px rgba(180,140,160,0.1)');
            document.body.style.backgroundColor = '#FDF6F9';
            document.body.style.color = '#4A3F47';
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'LIGHT' ? 'DARK' : 'LIGHT');
    };

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
