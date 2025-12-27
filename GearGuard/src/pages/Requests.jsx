import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Filter, Download, Plus, LayoutList, Kanban as KanbanIcon } from 'lucide-react';
import NewRequestModal from '../components/forms/NewRequestModal';
import format from 'date-fns/format';
import KanbanBoard from './KanbanBoard';

import { useSearchParams } from 'react-router-dom';

const Requests = () => {
    const { requests, addRequest } = useData();
    const [searchParams, setSearchParams] = useSearchParams();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState('kanban');

    const [showFilter, setShowFilter] = useState(false);

    // Filter Logic
    const equipmentFilter = searchParams.get('equipment');
    const statusFilter = searchParams.get('status');
    const priorityFilter = searchParams.get('priority');

    const filteredRequests = requests.filter(req => {
        if (equipmentFilter && req.equipment !== equipmentFilter) return false;
        if (statusFilter && req.status !== statusFilter) return false;
        if (priorityFilter && req.priority !== priorityFilter) return false;
        return true;
    });

    const updateFilter = (key, value) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) {
            newParams.set(key, value);
        } else {
            newParams.delete(key);
        }
        setSearchParams(newParams);
    };

    const clearFilters = () => {
        setSearchParams({});
        setShowFilter(false);
    };

    const handleNewRequest = (data) => {
        addRequest(data);
    };

    const handleExport = () => {
        const headers = ['ID', 'Title', 'Description', 'Equipment', 'Team', 'Status', 'Priority', 'Date'];
        const csvContent = [
            headers.join(','),
            ...filteredRequests.map(req => [
                req.id,
                `"${req.title}"`,
                `"${req.description || ''}"`,
                `"${req.equipment}"`,
                `"${req.team}"`,
                req.status,
                req.priority,
                req.date
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'maintenance_requests.csv';
        link.click();
    };

    return (
        <div className="page-container flex flex-col gap-6 h-[calc(100vh-100px)]">

            {/* Controls */}
            <div className="flex justify-between items-center z-20">
                <div className="flex gap-2 items-center relative">
                    {/* View Toggle */}
                    <div className="bg-bg-card border border-border rounded-lg p-1 flex mr-2">
                        <button
                            className={`p-2 rounded transition-colors ${viewMode === 'list' ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary'}`}
                            onClick={() => setViewMode('list')}
                            title="List View"
                        >
                            <LayoutList size={20} />
                        </button>
                        <button
                            className={`p-2 rounded transition-colors ${viewMode === 'kanban' ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary'}`}
                            onClick={() => setViewMode('kanban')}
                            title="Kanban Board"
                        >
                            <KanbanIcon size={20} />
                        </button>
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setShowFilter(!showFilter)}
                            className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${showFilter || statusFilter || priorityFilter ? 'bg-primary/10 border-primary text-primary' : 'bg-card border-border hover:bg-hover'}`}
                        >
                            <Filter size={16} /> Filter
                        </button>

                        {/* Filter Dropdown */}
                        {showFilter && (
                            <div className="absolute top-full mt-2 left-0 bg-bg-card border border-border p-4 rounded-lg shadow-xl w-64 flex flex-col gap-4 animate-in fade-in slide-in-from-top-2">
                                <div>
                                    <label className="text-xs font-semibold text-text-secondary mb-1 block">Status</label>
                                    <select
                                        className="w-full bg-bg-subtle border border-border rounded p-2 text-sm"
                                        value={statusFilter || ''}
                                        onChange={(e) => updateFilter('status', e.target.value)}
                                    >
                                        <option value="">All Statuses</option>
                                        <option value="New">New</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Repaired">Repaired</option>
                                        <option value="Scrap">Scrap</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-text-secondary mb-1 block">Priority</label>
                                    <select
                                        className="w-full bg-bg-subtle border border-border rounded p-2 text-sm"
                                        value={priorityFilter || ''}
                                        onChange={(e) => updateFilter('priority', e.target.value)}
                                    >
                                        <option value="">All Priorities</option>
                                        <option value="Critical">Critical</option>
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                    </select>
                                </div>
                                <div className="flex justify-end pt-2 border-t border-border">
                                    <button onClick={clearFilters} className="text-xs text-danger hover:underline">Clear All</button>
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg text-sm font-medium hover:bg-hover transition-colors"
                    >
                        <Download size={16} /> Export
                    </button>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20"
                >
                    <Plus size={18} /> New Request
                </button>
            </div>

            {viewMode === 'kanban' ? (
                <KanbanBoard requests={filteredRequests} />
            ) : (
                /* Request Table (Using context data) */
                <div className="card w-full overflow-hidden flex-1 overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                                <th className="p-4 text-secondary text-sm font-medium">ID</th>
                                <th className="p-4 text-secondary text-sm font-medium">Issue</th>
                                <th className="p-4 text-secondary text-sm font-medium">Equipment</th>
                                <th className="p-4 text-secondary text-sm font-medium">Assigned To</th>
                                <th className="p-4 text-secondary text-sm font-medium">Date Reports</th>
                                <th className="p-4 text-secondary text-sm font-medium">Status</th>
                                <th className="p-4 text-secondary text-sm font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map((req, idx) => (
                                <tr key={`${req.id}-${idx}`} style={{ borderBottom: '1px solid var(--border)' }} className="hover:bg-hover transition-colors">
                                    <td className="p-4 text-sm font-medium">{req.id}</td>
                                    <td className="p-4 text-sm font-medium">
                                        <div className="flex flex-col">
                                            <span>{req.title}</span>
                                            {req.priority === 'Critical' && <span className="text-[10px] text-danger font-bold mt-0.5">CRITICAL</span>}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-secondary">{req.equipment}</td>
                                    <td className="p-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-[10px] text-white font-bold">
                                                {req.team ? req.team.charAt(0) : '-'}
                                            </div>
                                            {req.team}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-secondary">
                                        {req.date ? format(new Date(req.date), 'MMM dd, yyyy') : 'N/A'}
                                    </td>
                                    <td className="p-4">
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
                                    <td className="p-4">
                                        <button className="text-primary text-sm hover:underline">Edit</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <NewRequestModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleNewRequest}
            />
        </div>
    );
};

export default Requests;
