import React, { createContext, useState, useContext, useEffect } from 'react';
import { recentRequests, statsData, requestsPerMonth, requestsByTeam, users, teams, equipmentData, initialRequests } from '../data/mockData';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
    const [requestsData, setRequestsData] = useState([]);
    const [equipment, setEquipment] = useState(equipmentData);
    const [teamsState, setTeamsState] = useState(teams);
    const [usersState, setUsersState] = useState(users);

    const [stats, setStats] = useState(statsData);
    const [loading, setLoading] = useState(true);

    // Initial Load
    useEffect(() => {
        setRequestsData(initialRequests);
        setLoading(false);
    }, []);

    // Helper to join data for UI consumption (like a SQL View)
    const getEnrichedRequests = () => {
        return requestsData.map(req => {
            const equip = equipment.find(e => e.id === parseInt(req.equipmentId));
            const team = teamsState.find(t => t.id === req.teamId);
            const assignee = usersState.find(u => u.id === req.assigneeId);

            return {
                ...req,
                equipment: equip ? equip.name : 'Unknown Equipment',
                team: team ? team.name : 'Unassigned',
                assignee: assignee ? assignee.name : null,
                avatar: assignee ? assignee.avatar : null,
                date: req.dueDate // Alias for older components
            };
        });
    };

    const addRequest = (newRequestData) => {
        // Auto-fill Logic: If Equipment is selected, find its default team
        const equipId = parseInt(newRequestData.equipmentId);
        const equip = equipment.find(e => e.id === equipId);
        let teamId = newRequestData.teamId;

        if (!teamId && equip) {
            teamId = equip.teamId; // Auto-fill
        }

        const request = {
            id: `REQ-00${requestsData.length + 10}`,
            ...newRequestData,
            equipmentId: equipId,
            teamId: teamId,
            status: 'New',
            dueDate: newRequestData.date || new Date().toISOString()
        };

        setRequestsData([request, ...requestsData]);

        // Update stats
        const newStats = [...stats];
        newStats[0].value += 1;
        setStats(newStats);
    };

    const updateRequestStatus = (id, status) => {
        setRequestsData(prev => prev.map(req => req.id === id ? { ...req, status } : req));

        // Scrap Logic: If status is Scrap, update Equipment status
        if (status === 'Scrap') {
            const req = requestsData.find(r => r.id === id);
            if (req) {
                setEquipment(prev => prev.map(e => e.id === parseInt(req.equipmentId) ? { ...e, status: 'Scrapped' } : e));
            }
        }
    };

    // --- Dynamic Stats Calculation ---
    const calculateStats = () => {
        const total = requestsData.length;
        const inProgress = requestsData.filter(r => r.status === 'In Progress').length;
        const repaired = requestsData.filter(r => r.status === 'Repaired' || r.status === 'Done').length;
        const critical = requestsData.filter(r => r.priority === 'Critical').length; // Ensure this matches your priority values

        return [
            { label: 'Total Requests', value: total, change: '+0%', icon: 'FileText', color: 'primary' },
            { label: 'In Progress', value: inProgress, change: '-0%', icon: 'Clock', color: 'warning' },
            { label: 'Repaired', value: repaired, change: '+0%', icon: 'CheckCircle', color: 'success' },
            { label: 'Critical Issues', value: critical, change: '+0%', icon: 'AlertTriangle', color: 'danger' },
        ];
    };

    const calculateRequestsPerMonth = () => {
        const months = {};
        requestsData.forEach(req => {
            const date = new Date(req.dueDate || req.date); // Handle both fields
            const monthObj = date.toLocaleString('default', { month: 'short' });
            if (!months[monthObj]) months[monthObj] = 0;
            months[monthObj]++;
        });

        // Convert to array and sort (simple sort by month index)
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return Object.keys(months)
            .sort((a, b) => monthNames.indexOf(a) - monthNames.indexOf(b))
            .map(m => ({ name: m, requests: months[m] }));
    };

    const calculateRequestsByTeam = () => {
        const counts = {};
        requestsData.forEach(req => {
            const team = teamsState.find(t => t.id === req.teamId);
            const teamName = team ? team.name : 'Unassigned';
            if (!counts[teamName]) counts[teamName] = 0;
            counts[teamName]++;
        });

        return Object.keys(counts).map((name, index) => ({
            name,
            value: counts[name],
            color: ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'][index % 5]
        }));
    };

    const calculateRequestsByCategory = () => {
        const counts = {};
        requestsData.forEach(req => {
            const equip = equipment.find(e => e.id === parseInt(req.equipmentId));
            const category = equip ? equip.type : 'Unknown';
            if (!counts[category]) counts[category] = 0;
            counts[category]++;
        });

        return Object.keys(counts).map((name, index) => ({
            name,
            value: counts[name],
            color: ['#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#3b82f6'][index % 5]
        }));
    };

    const addEquipment = (newEquipData) => {
        const id = equipment.length > 0 ? Math.max(...equipment.map(e => e.id)) + 1 : 1;
        const newEquipment = {
            id,
            status: 'Operational',
            ...newEquipData
        };
        setEquipment([...equipment, newEquipment]);
    };

    const value = {
        requests: getEnrichedRequests(),
        allEquipment: equipment,
        allTeams: teamsState,
        allUsers: usersState, // Expose users for assignment
        stats: calculateStats(),
        requestsPerMonth: calculateRequestsPerMonth(),
        requestsByTeam: calculateRequestsByTeam(),
        requestsByCategory: calculateRequestsByCategory(),
        addRequest,
        addEquipment,
        updateRequestStatus,
        loading
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};
