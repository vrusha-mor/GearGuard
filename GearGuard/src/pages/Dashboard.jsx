import React, { useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import NewRequestModal from '../components/forms/NewRequestModal';
import StatCard from '../components/ui/StatCard';
import { useData } from '../context/DataContext';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

const Dashboard = () => {
    const { stats, requestsPerMonth, requestsByTeam, requestsByCategory, requests, addRequest } = useData();
    const [pieView, setPieView] = useState('team'); // 'team' or 'category'
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);

    // Prepare Calendar Events (Preventive Focus)
    const calendarEvents = requests.map(req => ({
        title: req.title,
        start: new Date(req.dueDate || req.date),
        end: new Date(req.dueDate || req.date),
        allDay: true,
        resource: req
    }));

    const eventStyleGetter = (event) => {
        let backgroundColor = event.resource.type === 'Preventive' ? 'var(--primary)' : 'var(--bg-subtle)';
        let color = event.resource.type === 'Preventive' ? '#fff' : 'var(--text-secondary)';
        return { style: { backgroundColor, color, borderRadius: '4px', border: 'none' } };
    };

    const handleSelectSlot = ({ start }) => {
        setSelectedDate(start);
        setIsModalOpen(true);
    };

    const handleNewRequest = (data) => {
        addRequest(data);
    };

    // Custom Tooltip for Charts
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', padding: '10px', borderRadius: '8px' }}>
                    <p style={{ color: 'var(--text-secondary)' }}>{label}</p>
                    <p style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                        {`${payload[0].value} Requests`}
                    </p>
                </div>
            );
        }
        return null;
    };

    const pieData = pieView === 'team' ? requestsByTeam : requestsByCategory;

    return (
        <div className="page-container flex flex-col gap-6">
            {/* Stats Grid */}
            <section className="grid-cols-4">
                {stats.map((stat, index) => (
                    <StatCard
                        key={index}
                        label={stat.label}
                        value={stat.value}
                        change={stat.change}
                        iconName={stat.icon}
                        color={stat.color}
                    />
                ))}
            </section>

            {/* Charts Section */}
            <section className="grid-cols-2">
                <div className="card" style={{ height: '400px' }}>
                    <h3 className="text-lg font-bold mb-4">Request Activity (Monthly)</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={requestsPerMonth}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                                <YAxis stroke="var(--text-secondary)" />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-hover)' }} />
                                <Bar dataKey="requests" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card" style={{ height: '400px' }}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">Requests Distribution</h3>
                        <div className="flex bg-bg-subtle rounded-lg p-1">
                            <button
                                onClick={() => setPieView('team')}
                                className={`px-3 py-1 text-xs rounded-md transition-colors ${pieView === 'team' ? 'bg-bg-card shadow text-text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                            >
                                By Team
                            </button>
                            <button
                                onClick={() => setPieView('category')}
                                className={`px-3 py-1 text-xs rounded-md transition-colors ${pieView === 'category' ? 'bg-bg-card shadow text-text-primary' : 'text-text-secondary hover:text-text-primary'}`}
                            >
                                By Category
                            </button>
                        </div>
                    </div>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </section>

            {/* Calendar Section */}
            <section className="card w-full h-[500px] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold">Planned Maintenance Calendar</h3>
                </div>
                <div className="flex-1">
                    <Calendar
                        localizer={localizer}
                        events={calendarEvents}
                        startAccessor="start"
                        endAccessor="end"
                        style={{ height: '100%' }}
                        eventPropGetter={eventStyleGetter}
                        views={['month', 'agenda']}
                        defaultView="month"
                        className="dashboard-calendar"
                        selectable
                        onSelectSlot={handleSelectSlot}
                        onDrillDown={(date) => {
                            // Optional: Navigate to granular view or do nothing
                            console.log(date);
                        }}
                    />
                </div>
            </section>

            {/* Recent Activity Table */}
            <section className="card w-full">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold">Recent Maintenance Requests</h3>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table className="w-full" style={{ borderCollapse: 'collapse', minWidth: '600px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                                <th className="p-3 text-secondary text-sm font-medium">ID</th>
                                <th className="p-3 text-secondary text-sm font-medium">Issue</th>
                                <th className="p-3 text-secondary text-sm font-medium">Equipment</th>
                                <th className="p-3 text-secondary text-sm font-medium">Assigned To</th>
                                <th className="p-3 text-secondary text-sm font-medium">Status</th>
                                <th className="p-3 text-secondary text-sm font-medium">Priority</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.slice(0, 5).map((req) => (
                                <tr key={req.id} style={{ borderBottom: '1px solid var(--border)' }} className="hover:bg-hover transition-colors">
                                    <td className="p-3 text-sm font-medium">{req.id}</td>
                                    <td className="p-3 text-sm">{req.title}</td>
                                    <td className="p-3 text-sm text-secondary">{req.equipment}</td>
                                    <td className="p-3 text-sm">{req.team}</td>
                                    <td className="p-3">
                                        <span
                                            className="text-xs font-semibold px-2 py-1 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    req.status === 'Done' || req.status === 'Repaired' ? 'rgba(16, 185, 129, 0.1)' :
                                                        req.status === 'In Progress' ? 'rgba(245, 158, 11, 0.1)' :
                                                            'rgba(59, 130, 246, 0.1)',
                                                color:
                                                    req.status === 'Done' || req.status === 'Repaired' ? 'var(--success)' :
                                                        req.status === 'In Progress' ? 'var(--warning)' :
                                                            'var(--info)'
                                            }}
                                        >
                                            {req.status}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <span className={`text-xs font-medium ${req.priority === 'Critical' ? 'text-danger' :
                                            req.priority === 'High' ? 'text-warning' : 'text-secondary'
                                            }`}>
                                            {req.priority}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <NewRequestModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleNewRequest}
                initialDate={selectedDate}
            />
        </div>
    );
};

export default Dashboard;
