import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Wrench, Settings, LogOut, Shield, Calendar, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const navItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard },
        { name: 'Requests', path: '/requests', icon: FileText },
        { name: 'Teams', path: '/teams', icon: Users }, // Added Teams
        { name: 'Calendar', path: '/calendar', icon: Calendar },
        { name: 'Equipment', path: '/equipment', icon: Wrench },
        { name: 'Settings', path: '/settings', icon: Settings },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="sidebar">
            <div className="logo-container">
                <Shield className="w-8 h-8 text-primary" color="var(--primary)" size={28} />
                <span className="logo-text">GearGuard</span>
            </div>

            <ul className="nav-links">
                {navItems.map((item) => (
                    <li key={item.name} className="nav-item">
                        <NavLink
                            to={item.path}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        >
                            <item.icon size={20} />
                            <span>{item.name}</span>
                        </NavLink>
                    </li>
                ))}
            </ul>

            <div className="user-profile">
                <div className="avatar">
                    {user?.name ? user.name.charAt(0) : 'U'}
                </div>
                <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-bold text-white truncate">{user?.name || 'Guest'}</span>
                    <span className="text-xs text-secondary truncate">{user?.role || 'Viewer'}</span>
                </div>
                <button
                    onClick={handleLogout}
                    style={{ marginLeft: 'auto', color: 'var(--text-secondary)' }}
                    title="Sign Out"
                    className="hover:text-danger hover:bg-danger/10 p-2 rounded-full transition-colors"
                >
                    <LogOut size={18} />
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
