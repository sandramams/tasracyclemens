import { NavLink } from 'react-router-dom';
import { FiHome, FiCalendar, FiEdit3, FiBarChart2, FiMessageCircle, FiUsers, FiSettings, FiHeart } from 'react-icons/fi';
import './Sidebar.css';

const menuItems = [
    { path: '/dashboard', icon: <FiHome size={20} />, label: 'Tableau de bord' },
    { path: '/calendar', icon: <FiCalendar size={20} />, label: 'Calendrier' },
    { path: '/daily-log', icon: <FiEdit3 size={20} />, label: 'Journal quotidien' },
    { path: '/stats', icon: <FiBarChart2 size={20} />, label: 'Statistiques' },
    { path: '/community', icon: <FiUsers size={20} />, label: 'Communauté' },
    { path: '/messages', icon: <FiMessageCircle size={20} />, label: 'Messages' },
    { path: '/settings', icon: <FiSettings size={20} />, label: 'Paramètres' },
];

export const Sidebar = ({ isOpen, onClose }) => {
    return (
        <>
            {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}
            <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
                <div className="sidebar-header">
                    <FiHeart className="sidebar-logo-icon" />
                    <h2>TasraCycle</h2>
                </div>
                <nav className="sidebar-nav">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                            onClick={onClose}
                        >
                            <span className="sidebar-link-icon">{item.icon}</span>
                            <span className="sidebar-link-label">{item.label}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="sidebar-footer">
                    <p>🌸 Prenez soin de vous</p>
                </div>
            </aside>
        </>
    );
};
