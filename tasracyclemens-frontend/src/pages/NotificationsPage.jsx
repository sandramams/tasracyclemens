import { useState, useEffect } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { useTranslation } from '../hooks/useTranslation';
import api from '../api/axios';
import { FiBell, FiCheck, FiTrash2, FiMail } from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const NotificationsPage = () => {
    const { notify } = useNotifications();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all | unread

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async () => {
        setLoading(true);
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data.data || []);
        } catch (err) {
            console.error('Erreur chargement notifications:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n));
            notify('✅ Notification marquée comme lue', 'success');
        } catch (err) {
            notify('❌ Erreur', 'error');
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })));
            notify('✅ Toutes les notifications sont lues', 'success');
        } catch (err) {
            notify('❌ Erreur', 'error');
        }
    };

    const filtered = filter === 'unread' 
        ? notifications.filter(n => !n.read_at) 
        : notifications;
    
    const unreadCount = notifications.filter(n => !n.read_at).length;

    const getIcon = (type) => {
        const icons = {
            'PERIOD_REMINDER': '🌸',
            'OVULATION_ALERT': '🥚',
            'FERTILE_WINDOW': '✨',
            'PILL_REMINDER': '💊',
            'DAILY_TIP': '💡',
            'ACHIEVEMENT': '🏆',
            'CUSTOM': '📌'
        };
        return icons[type] || '🔔';
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: 60, color: '#B0A5AB' }}>⏳ Chargement...</div>;
    }

    return (
        <div style={{ maxWidth: 700, margin: '0 auto', padding: '0 16px' }}>
            <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: '1.8rem', color: '#4A3F47', margin: 0 }}>
                    🔔 Notifications
                </h1>
                <p style={{ color: '#8B7E84', marginTop: 4 }}>
                    {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                </p>
            </div>

            {/* Filtres */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                <button onClick={() => setFilter('all')} style={filterBtnStyle(filter === 'all')}>
                    Toutes
                </button>
                <button onClick={() => setFilter('unread')} style={filterBtnStyle(filter === 'unread')}>
                    Non lues ({unreadCount})
                </button>
                {unreadCount > 0 && (
                    <button onClick={handleMarkAllAsRead} style={markAllBtnStyle}>
                        <FiCheck /> Tout marquer comme lu
                    </button>
                )}
            </div>

            {/* Liste */}
            {filtered.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 60, color: '#B0A5AB' }}>
                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: 12 }}>🔔</span>
                    <p>Aucune notification</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {filtered.map(notif => (
                        <div key={notif.id} style={{
                            background: notif.read_at ? 'white' : '#FDF0F7',
                            borderRadius: 16, padding: '16px 20px',
                            display: 'flex', alignItems: 'center', gap: 14,
                            boxShadow: '0 1px 4px rgba(180,140,160,0.06)',
                            border: notif.read_at ? '1px solid #F0E8ED' : '1px solid #E8D5E0',
                            transition: 'all 0.2s'
                        }}>
                            <div style={{
                                width: 44, height: 44, borderRadius: 14,
                                background: notif.read_at ? '#F5F0F3' : '#FDF0F7',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '1.3rem', flexShrink: 0
                            }}>
                                {getIcon(notif.type)}
                            </div>
                            <div style={{ flex: 1 }}>
                                <p style={{ fontWeight: notif.read_at ? 400 : 600, color: '#4A3F47', margin: 0, fontSize: '0.9rem' }}>
                                    {notif.title}
                                </p>
                                <p style={{ color: '#8B7E84', fontSize: '0.8rem', margin: '2px 0' }}>
                                    {notif.message}
                                </p>
                                <p style={{ color: '#B0A5AB', fontSize: '0.7rem', margin: 0 }}>
                                    {notif.sent_at ? format(new Date(notif.sent_at), 'd MMM à HH:mm', { locale: fr }) : ''}
                                </p>
                            </div>
                            {!notif.read_at && (
                                <button onClick={() => handleMarkAsRead(notif.id)}
                                    style={{
                                        padding: '6px 14px', borderRadius: 20,
                                        background: '#D4A5C8', color: 'white', border: 'none',
                                        cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500
                                    }}>
                                    <FiCheck size={14} /> Lu
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const filterBtnStyle = (active) => ({
    padding: '8px 18px', borderRadius: 20, border: active ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
    background: active ? '#FDF0F7' : 'white', cursor: 'pointer',
    fontWeight: active ? 600 : 400, color: '#4A3F47', fontSize: '0.85rem', transition: 'all 0.2s'
});

const markAllBtnStyle = {
    marginLeft: 'auto', padding: '8px 18px', borderRadius: 20,
    background: '#D4A5C8', color: 'white', border: 'none',
    cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500,
    display: 'flex', alignItems: 'center', gap: 6
};
