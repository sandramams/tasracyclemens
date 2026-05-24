import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

export const useNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const notify = useCallback((message, type = 'success') => {
        const styles = {
            success: { icon: '✅', style: { background: '#B5E8C3', color: '#2D5A3A' } },
            error: { icon: '❌', style: { background: '#FFB8B8', color: '#5A2D2D' } },
            warning: { icon: '⚠️', style: { background: '#FFE5B4', color: '#5A4A2D' } },
            info: { icon: '🌸', style: { background: '#E8D5E0', color: '#4A3F47' } }
        };
        const s = styles[type] || styles.info;
        toast(`${s.icon} ${message}`, { style: s.style });
    }, []);

    const addNotification = (notification) => {
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
    };

    const markAsRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    return { notifications, unreadCount, notify, addNotification, markAsRead };
};