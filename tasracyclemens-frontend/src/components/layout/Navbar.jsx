import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiBell, FiUser, FiLogOut, FiSettings, FiMessageCircle } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import api from '../../api/axios';
import './Navbar.css';

export const Navbar = ({ onToggleSidebar }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        loadUnreadCount();
        const interval = setInterval(loadUnreadCount, 30000); // Toutes les 30s
        return () => clearInterval(interval);
    }, []);

    const loadUnreadCount = async () => {
        try {
            const res = await api.get('/notifications');
            const all = res.data.data || [];
            const unread = all.filter(n => !n.read_at);
            setUnreadCount(unread.length);
            setNotifications(unread.slice(0, 5));
        } catch (err) {}
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleMarkAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            loadUnreadCount();
        } catch (err) {}
    };

    return (
        <nav className="navbar">
            <div className="navbar-left">
                <button className="navbar-toggle" onClick={onToggleSidebar}>
                    <FiMenu size={22} />
                </button>
                <Link to="/dashboard" className="navbar-brand">
                    🌸 <span>TasraCycleMens</span>
                </Link>
            </div>
            
            <div className="navbar-right">
                {/* 🔔 Cloche notifications */}
                <div style={{ position: 'relative' }}>
                    <button 
                        className="navbar-icon-btn" 
                        onClick={() => setShowNotifications(!showNotifications)}
                        title="Notifications"
                    >
                        <FiBell size={20} />
                        {unreadCount > 0 && (
                            <span className="navbar-badge">{unreadCount}</span>
                        )}
                    </button>

                    {/* Dropdown notifications */}
                    {showNotifications && (
                        <>
                            <div className="notif-overlay" onClick={() => setShowNotifications(false)}></div>
                            <div className="notif-dropdown">
                                <div className="notif-header">
                                    <h4>🔔 Notifications</h4>
                                    <button onClick={() => { navigate('/notifications'); setShowNotifications(false); }} className="notif-see-all">
                                        Voir tout
                                    </button>
                                </div>
                                <div className="notif-list">
                                    {notifications.length === 0 ? (
                                        <p className="notif-empty">Aucune notification</p>
                                    ) : (
                                        notifications.map(n => (
                                            <div key={n.id} className={`notif-item ${!n.read_at ? 'notif-unread' : ''}`}
                                                onClick={() => handleMarkAsRead(n.id)}>
                                                <span className="notif-icon">
                                                    {n.type === 'SHARING_INVITATION' ? '📨' : 
                                                     n.type === 'SHARING_ACCEPTED' ? '✅' :
                                                     n.type === 'PERIOD_REMINDER' ? '🌸' : 
                                                     n.type === 'OVULATION_ALERT' ? '🥚' : '🔔'}
                                                </span>
                                                <div className="notif-content">
                                                    <p className="notif-title">{n.title}</p>
                                                    <p className="notif-message">{n.message}</p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Menu utilisateur */}
                <div className="navbar-user">
                    <div className="navbar-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="navbar-username">{user?.name}</span>
                    <div className="navbar-dropdown">
                        <button onClick={() => navigate('/profile')}>
                            <FiUser size={16} /> Profil
                        </button>
                        <button onClick={() => navigate('/settings')}>
                            <FiSettings size={16} /> Paramètres
                        </button>
                        <button onClick={handleLogout}>
                            <FiLogOut size={16} /> Déconnexion
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};
