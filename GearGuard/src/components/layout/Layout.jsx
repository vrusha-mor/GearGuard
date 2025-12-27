import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Bell, Search } from 'lucide-react';
import './Layout.css';

const Layout = () => {
    const location = useLocation();

    const getPageTitle = (pathname) => {
        if (pathname === '/') return 'Dashboard Overview';
        const path = pathname.split('/')[1];
        return path.charAt(0).toUpperCase() + path.slice(1);
    };

    return (
        <div className="app-layout">
            <Sidebar />
            <main className="main-content">
                <header className="top-bar">
                    <h2 className="text-xl font-bold">{getPageTitle(location.pathname)}</h2>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2"
                            style={{
                                background: 'var(--bg-card)',
                                padding: '0.5rem 1rem',
                                borderRadius: '2rem',
                                border: '1px solid var(--border)'
                            }}>
                            <Search size={18} className="text-secondary" />
                            <input
                                type="text"
                                placeholder="Search..."
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-primary)',
                                    outline: 'none',
                                    fontSize: '0.875rem'
                                }}
                            />
                        </div>
                        <button className="relative p-2 rounded-full hover:bg-hover transition-colors">
                            <Bell size={20} className="text-secondary" />
                            <span style={{
                                position: 'absolute', top: 4, right: 4, width: 8, height: 8,
                                background: 'var(--danger)', borderRadius: '50%'
                            }}></span>
                        </button>
                    </div>
                </header>

                <div className="page-content" style={{ flex: 1 }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
