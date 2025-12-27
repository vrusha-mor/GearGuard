import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Wrench } from 'lucide-react';

import { useData } from '../../context/DataContext';

const NewRequestModal = ({ isOpen, onClose, onSubmit, initialDate }) => {
    const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm();
    const { allEquipment, allTeams } = useData();

    // Watch equipment selection for auto-fill
    const selectedEquipmentId = watch('equipmentId');

    useEffect(() => {
        if (selectedEquipmentId) {
            const equip = allEquipment.find(e => e.id === parseInt(selectedEquipmentId));
            if (equip && equip.teamId) {
                setValue('teamId', equip.teamId);
            }
        }
    }, [selectedEquipmentId, allEquipment, setValue]);

    useEffect(() => {
        if (isOpen) {
            reset();
        }
    }, [isOpen, reset, initialDate]);

    if (!isOpen) return null;

    const onFormSubmit = (data) => {
        // Convert IDs to numbers
        const finalData = {
            ...data,
            equipmentId: parseInt(data.equipmentId),
            teamId: parseInt(data.teamId),
            date: initialDate || new Date(),
            type: data.type || 'Corrective'
        };
        onSubmit(finalData);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-bg-card border border-border rounded-xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="relative pt-8 pb-4 px-6 flex flex-col items-center">
                    <button
                        onClick={onClose}
                        className="absolute right-6 top-6 text-text-secondary hover:text-text-primary transition-colors"
                    >
                        <X size={24} />
                    </button>
                    <div className="p-3 bg-primary/20 rounded-xl mb-4 text-primary">
                        <Wrench size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-center">New Request</h2>
                    <p className="text-text-secondary text-sm text-center">Schedule maintenance for equipment</p>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto">
                    <form id="request-form" onSubmit={handleSubmit(onFormSubmit)} className="flex flex-col gap-5">

                        {/* Type */}
                        <div>
                            <label className="text-sm font-medium text-text-secondary mb-1 block">Request Type</label>
                            <select
                                {...register('type', { required: 'Type is required' })}
                                className="w-full bg-bg-app border border-border rounded-lg p-3 text-sm focus:outline-none focus:border-primary text-white"
                            >
                                <option value="Corrective">Corrective Maintenance</option>
                                <option value="Preventive">Preventive Maintenance</option>
                            </select>
                        </div>

                        {/* Title */}
                        <div>
                            <label className="text-sm font-medium text-text-secondary mb-1 block">Issue Title <span className="text-danger">*</span></label>
                            <input
                                {...register('title', { required: 'Title is required' })}
                                className={`w-full bg-bg-app border ${errors.title ? 'border-danger' : 'border-border'} rounded-lg p-3 text-sm focus:outline-none focus:border-primary text-white`}
                                placeholder="e.g. Broken Conveyor Belt"
                            />
                            {errors.title && <span className="text-xs text-danger mt-1">{errors.title.message}</span>}
                        </div>

                        {/* Equipment & Team Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-text-secondary mb-1 block">Equipment <span className="text-danger">*</span></label>
                                <select
                                    {...register('equipmentId', { required: 'Equipment is required' })}
                                    className="w-full bg-bg-app border border-border rounded-lg p-3 text-sm focus:outline-none focus:border-primary text-white"
                                >
                                    <option value="">Select Equipment</option>
                                    {allEquipment.map(eq => (
                                        <option key={eq.id} value={eq.id}>{eq.name}</option>
                                    ))}
                                </select>
                                {errors.equipmentId && <span className="text-xs text-danger mt-1">{errors.equipmentId.message}</span>}
                            </div>

                            <div>
                                <label className="text-sm font-medium text-text-secondary mb-1 block">Assign Team</label>
                                <select
                                    {...register('teamId', { required: 'Team is required' })}
                                    className="w-full bg-bg-app border border-border rounded-lg p-3 text-sm focus:outline-none focus:border-primary text-white"
                                >
                                    <option value="">Select Team</option>
                                    {allTeams.map(team => (
                                        <option key={team.id} value={team.id}>{team.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Priority */}
                        <div>
                            <label className="text-sm font-medium text-text-secondary mb-1 block">Priority</label>
                            <div className="flex gap-4">
                                {['Low', 'Medium', 'High', 'Critical'].map((level) => (
                                    <label key={level} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            value={level}
                                            {...register('priority', { required: true })}
                                            defaultChecked={level === 'Medium'}
                                            className="accent-primary w-4 h-4"
                                        />
                                        <span className="text-sm text-text-primary">{level}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-sm font-medium text-text-secondary mb-1 block">Description</label>
                            <textarea
                                {...register('description')}
                                rows={4}
                                className="w-full bg-bg-app border border-border rounded-lg p-3 text-sm focus:outline-none focus:border-primary text-white resize-none"
                                placeholder="Describe the issue in detail..."
                            />
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-border bg-bg-app/50 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-text-secondary hover:text-text-primary font-medium text-sm transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        form="request-form"
                        type="submit"
                        className="px-6 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg shadow-lg shadow-primary/20 transition-all text-sm"
                    >
                        Submit Request
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NewRequestModal;
