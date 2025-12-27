import React, { useState } from 'react';
import { Package, Truck, Monitor, Database, Search, Filter, Plus, PenSquare, Eye, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import AddEquipmentModal from '../components/forms/AddEquipmentModal';

const Equipment = () => {
    const { allEquipment, requests, addEquipment } = useData();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Filter States
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDept, setFilterDept] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');

    // --- Stats Calculation ---
    const totalAssets = allEquipment.length;
    const criticalRepairs = allEquipment.filter(e => e.status === 'Critical' || e.status === 'Scrapped').length;
    const operationalCount = allEquipment.filter(e => e.status === 'Operational' || e.status === 'Active').length;
    const operationalRate = totalAssets ? ((operationalCount / totalAssets) * 100).toFixed(1) : 0;

    // Upcoming Maintenance (Mock logic: requests due in next 7 days or 'Preventive' type)
    const upcomingMaintenance = requests.filter(r => {
        const diffTime = new Date(r.dueDate) - new Date();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays <= 7;
    }).length;

    // --- Helpers ---
    const getOpenRequestCount = (equipmentId) => {
        const equip = allEquipment.find(e => e.id === equipmentId);
        if (!equip) return 0;
        return requests.filter(req => req.equipment === equip.name && (req.status !== 'Done' && req.status !== 'Repaired')).length;
    };

    const handleSmartClick = (name) => {
        navigate(`/requests?equipment=${encodeURIComponent(name)}`);
    };

    const handleAddEquipment = (data) => {
        addEquipment(data);
    };

    const getIcon = (type) => {
        if (!type) return Package;
        if (type.includes('Vehicle')) return Truck;
        if (type.includes('IT')) return Database;
        if (type.includes('HVAC')) return Package;
        return Package;
    };

    // --- Filtering Logic ---
    const filteredEquipment = allEquipment.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.serial.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = filterDept === 'All' || (item.department === filterDept);
        const matchesStatus = filterStatus === 'All' || (item.status === filterStatus);

        return matchesSearch && matchesDept && matchesStatus;
    });

    // Extract unique departments for dropdown
    const departments = ['All', ...new Set(allEquipment.map(e => e.department).filter(Boolean))];

    return (
        <div className="page-container flex flex-col gap-6">

            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold">Equipment Tracking List</h2>
                <p className="text-text-secondary">Manage asset records, track ownership, and view maintenance status.</p>
            </div>

            {/* Stats Components */}
            <div className="grid grid-cols-4 gap-4">
                <StatBox label="Total Assets" value={totalAssets} icon={Package} color="text-primary" />
                <StatBox label="Critical Repairs" value={criticalRepairs} icon={AlertTriangle} color="text-danger" />
                <StatBox label="Upcoming Maint." value={upcomingMaintenance} icon={Clock} color="text-warning" />
                <StatBox label="Operational Rate" value={`${operationalRate}%`} icon={CheckCircle} color="text-success" />
            </div>

            {/* Filter Actions Bar */}
            <div className="bg-bg-card p-4 rounded-xl border border-border flex flex-wrap gap-4 items-center justify-between shadow-sm">
                <div className="flex gap-4 flex-1">
                    {/* Search */}
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={18} />
                        <input
                            type="text"
                            placeholder="Search by Name, Serial # or Location"
                            className="w-full pl-10 bg-bg-app border-border focus:ring-primary"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Department Dropdown */}
                    <select
                        className="bg-bg-app border-border rounded-md px-3 py-2 text-sm w-48"
                        value={filterDept}
                        onChange={(e) => setFilterDept(e.target.value)}
                    >
                        {departments.map(d => <option key={d} value={d}>{d === 'All' ? 'All Departments' : d}</option>)}
                    </select>

                    {/* Status Dropdown */}
                    <select
                        className="bg-bg-app border-border rounded-md px-3 py-2 text-sm w-40"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Operational">Operational</option>
                        <option value="Active">Active</option>
                        <option value="In Maintenance">In Maintenance</option>
                        <option value="Critical">Critical</option>
                        <option value="Scrapped">Scrapped</option>
                    </select>
                </div>

                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-bg-app border border-border rounded-lg text-sm font-medium hover:bg-bg-hover transition-colors">
                        <Filter size={16} /> Filter
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-warning text-black font-bold rounded-lg text-sm hover:bg-warning/90 transition-colors shadow-lg shadow-warning/10"
                    >
                        <Plus size={16} /> New Equipment
                    </button>
                </div>
            </div>

            {/* List Header */}
            <div className="grid grid-cols-12 gap-4 px-6 text-xs font-bold text-text-secondary uppercase tracking-wider">
                <div className="col-span-3">Equipment Name / Serial</div>
                <div className="col-span-2">Department / Owner</div>
                <div className="col-span-2">Location</div>
                <div className="col-span-2">Warranty & Purchase</div>
                <div className="col-span-2">Active Requests</div>
                <div className="col-span-1 text-right">Actions</div>
            </div>

            {/* List Rows */}
            <div className="flex flex-col gap-3">
                {filteredEquipment.map((item) => {
                    const Icon = getIcon(item.type);
                    const openRequests = getOpenRequestCount(item.id);
                    const isOverdue = false; // Mock, could calculate based on warranty

                    return (
                        <div key={item.id} className="grid grid-cols-12 gap-4 bg-bg-card p-4 rounded-xl border border-border items-center hover:shadow-md transition-shadow group">

                            {/* 1. Name & Serial */}
                            <div className="col-span-3 flex gap-4 items-center">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                    <Icon size={20} />
                                </div>
                                <div className="overflow-hidden">
                                    <h4 className="font-bold text-text-primary text-sm truncate" title={item.name}>{item.name}</h4>
                                    <p className="text-xs text-text-secondary truncate font-mono mt-0.5">{item.serial}</p>
                                </div>
                            </div>

                            {/* 2. Dept & Owner */}
                            <div className="col-span-2">
                                <p className="text-sm font-medium text-text-primary">{item.department || 'Unassigned'}</p>
                                <p className="text-xs text-text-secondary mt-0.5">Assigned: <span className="text-text-muted">{item.assignedTo || 'None'}</span></p>
                            </div>

                            {/* 3. Location */}
                            <div className="col-span-2">
                                <p className="text-sm text-text-primary">{item.location ? item.location.split(',')[0] : 'Unknown'}</p>
                                {item.location && item.location.includes(',') && (
                                    <span className="inline-block mt-1 bg-green-500/10 text-success text-[10px] font-bold px-1.5 py-0.5 rounded">
                                        {item.location.split(',')[1]}
                                    </span>
                                )}
                            </div>

                            {/* 4. Warranty & Purchase */}
                            <div className="col-span-2">
                                <p className="text-xs text-text-secondary">Exp: <span className="text-danger font-medium">Oct 2024</span></p>
                                <p className="text-[10px] text-text-muted mt-0.5">Purchased: Oct 2021</p>
                            </div>

                            {/* 5. Active Requests Badge */}
                            <div className="col-span-2">
                                {openRequests > 0 ? (
                                    <button
                                        onClick={() => handleSmartClick(item.name)}
                                        className="flex items-center gap-2 bg-warning text-black px-3 py-1.5 rounded-full text-xs font-bold hover:bg-warning/90 transition-colors w-fit"
                                    >
                                        <AlertTriangle size={12} fill="currentColor" />
                                        Maintenance
                                        <span className="bg-white/30 px-1.5 rounded-full text-[10px] ml-1">{openRequests}</span>
                                    </button>
                                ) : (
                                    <div className="flex items-center gap-2 bg-bg-app border border-border px-3 py-1.5 rounded-full text-xs font-medium text-text-secondary w-fit">
                                        <CheckCircle size={12} />
                                        No Requests
                                    </div>
                                )}
                            </div>

                            {/* 6. Actions */}
                            <div className="col-span-1 flex justify-end">
                                <button className="text-xs font-medium text-warning hover:text-warning/80">Edit</button>
                            </div>
                        </div>
                    );
                })}

                {filteredEquipment.length === 0 && (
                    <div className="text-center py-12 text-text-secondary opacity-50">
                        <p>No equipment found matching your filters.</p>
                    </div>
                )}
            </div>

            <AddEquipmentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleAddEquipment}
            />
        </div>
    );
};

// Simple Stat Component
const StatBox = ({ label, value, icon: Icon, color }) => (
    <div className="bg-bg-card p-4 rounded-xl border border-border flex items-center gap-4 shadow-sm">
        <div className={`p-3 rounded-lg bg-bg-app ${color}`}>
            <Icon size={24} />
        </div>
        <div>
            <p className="text-text-secondary text-xs uppercase font-bold tracking-wider">{label}</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{value}</p>
        </div>
    </div>
);

export default Equipment;
