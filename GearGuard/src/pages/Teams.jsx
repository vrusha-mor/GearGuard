import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { MoreVertical, Plus, UserPlus, ArrowRight, Wrench, Zap, Monitor, PenTool } from 'lucide-react';

const Teams = () => {
    const { allTeams, allUsers, requests } = useData();

    // Mock generic descriptions/icons mapping since they aren't in the DB
    const teamMetadata = {
        'Mechanics': { description: 'Heavy machinery & vehicles', icon: Wrench, color: 'bg-orange-100 text-orange-600' },
        'Electricians': { description: 'Wiring, circuits & power', icon: Zap, color: 'bg-yellow-100 text-yellow-600' },
        'IT Support': { description: 'Servers, laptops & network', icon: Monitor, color: 'bg-blue-100 text-blue-600' },
        'HVAC': { description: 'Heating, ventilation & cooling', icon: PenTool, color: 'bg-green-100 text-green-600' },
    };

    const getTeamStats = (teamId) => {
        const members = allUsers.filter(u => u.teamId === teamId);
        const activeTasks = requests.filter(r => r.teamId === teamId && r.status !== 'Done' && r.status !== 'Repaired').length;
        return { members, activeTasks };
    };

    return (
        <div className="page-container flex flex-col gap-6">
            <div>
                <h2 className="text-2xl font-bold">Maintenance Teams</h2>
                <p className="text-text-secondary">Manage technical squads, assignments and schedules.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {allTeams.map(team => {
                    const { members, activeTasks } = getTeamStats(team.id);
                    const meta = teamMetadata[team.name] || { description: 'Specialized maintenance group', icon: Wrench, color: 'bg-gray-100 text-gray-600' };
                    const Icon = meta.icon;

                    return (
                        <div key={team.id} className="bg-bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow relative group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex gap-4 items-center">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${meta.color}`}>
                                        <Icon size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-text-primary">{team.name}</h3>
                                        <p className="text-xs text-text-secondary">{meta.description}</p>
                                    </div>
                                </div>
                                <button className="text-text-secondary hover:text-text-primary">
                                    <MoreVertical size={20} />
                                </button>
                            </div>

                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Team Members ({members.length})</span>
                                    <button className="text-xs font-bold text-warning flex items-center gap-1 hover:underline">
                                        <UserPlus size={14} /> Add Member
                                    </button>
                                </div>
                                <div className="flex -space-x-3 items-center">
                                    {members.slice(0, 5).map((member, i) => (
                                        <img
                                            key={member.id}
                                            src={member.avatar || `https://ui-avatars.com/api/?name=${member.name}`}
                                            alt={member.name}
                                            className="w-10 h-10 rounded-full border-2 border-bg-card"
                                            title={member.name}
                                        />
                                    ))}
                                    {members.length > 5 && (
                                        <div className="w-10 h-10 rounded-full border-2 border-bg-card bg-bg-subtle flex items-center justify-center text-xs font-bold text-text-secondary">
                                            +{members.length - 5}
                                        </div>
                                    )}
                                    {members.length === 0 && (
                                        <span className="text-xs text-text-muted italic pl-3">No members assigned</span>
                                    )}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-border flex justify-between items-center">
                                <div>
                                    <p className="text-xs text-text-secondary mb-0.5">Active Tasks</p>
                                    <p className="text-xl font-bold text-text-primary">{activeTasks}</p>
                                </div>
                                <button className="text-sm font-medium text-text-secondary hover:text-primary flex items-center gap-1 transition-colors">
                                    View Schedule <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>
                    );
                })}

                {/* Add New Team Card */}
                <div className="border border-dashed border-border rounded-xl p-6 flex flex-col items-center justify-center text-center gap-4 hover:bg-bg-subtle/30 transition-colors cursor-pointer min-h-[250px] group">
                    <div className="w-16 h-16 rounded-full bg-bg-subtle group-hover:bg-bg-hover flex items-center justify-center text-text-secondary transition-colors">
                        <Plus size={32} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-text-primary">Add New Team</h3>
                        <p className="text-sm text-text-secondary mt-1 px-4">Define a new specialized group like 'Plumbing' or 'Security'.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Teams;
