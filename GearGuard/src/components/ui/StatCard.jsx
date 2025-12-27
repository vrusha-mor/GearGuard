import React from 'react';
import * as LucideIcons from 'lucide-react';

const StatCard = ({ label, value, change, iconName, color }) => {
    const Icon = LucideIcons[iconName] || LucideIcons.HelpCircle;

    // Map color name to variable or value
    const colorMap = {
        primary: 'var(--primary)',
        secondary: 'var(--secondary)',
        success: 'var(--success)',
        warning: 'var(--warning)',
        danger: 'var(--danger)',
    };

    const iconColor = colorMap[color] || 'var(--primary)';
    const isPositive = change.startsWith('+');

    return (
        <div className="card flex flex-col gap-2">
            <div className="flex justify-between items-start">
                <div
                    className="p-3 rounded-lg"
                    style={{
                        backgroundColor: `${iconColor}20`, // 20 hex opacity ~ 12%
                        color: iconColor
                    }}
                >
                    <Icon size={24} />
                </div>
                <span className={`text-sm font-medium ${isPositive ? 'text-success' : 'text-danger'}`}
                    style={{ padding: '0.25rem 0.5rem', borderRadius: '1rem', background: isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)' }}
                >
                    {change}
                </span>
            </div>
            <div>
                <h3 className="text-secondary text-sm font-medium">{label}</h3>
                <p className="text-2xl font-bold mt-1">{value}</p>
            </div>
        </div>
    );
};

export default StatCard;
