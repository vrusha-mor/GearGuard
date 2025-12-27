import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Package } from 'lucide-react';
import { useData } from '../../context/DataContext';

const AddEquipmentModal = ({ isOpen, onClose, onSubmit }) => {
    const { register, handleSubmit, formState: { errors }, reset } = useForm();
    const { allTeams, allUsers } = useData();

    useEffect(() => {
        if (isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    if (!isOpen) return null;

    const onFormSubmit = (data) => {
        onSubmit({
            ...data,
            teamId: parseInt(data.teamId),
            technicianId: data.technicianId ? parseInt(data.technicianId) : null
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-bg-card border border-border rounded-xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="relative pt-6 pb-2 px-6 flex items-center gap-4 border-b border-border/50">
                    <div className="p-2 bg-primary/20 rounded-lg text-primary">
                        <Package size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">Add New Equipment</h2>
                        <p className="text-text-secondary text-xs">Register new asset into the specific department</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="absolute right-6 top-6 text-text-secondary hover:text-text-primary transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto">
                    <form id="equipment-form" onSubmit={handleSubmit(onFormSubmit)} className="flex flex-col gap-4">

                        {/* Row 1: Basic Info */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Equipment Name <span className="text-danger">*</span></label>
                                <input
                                    {...register('name', { required: 'Name is required' })}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                    placeholder="e.g. Lathe Machine X1"
                                />
                                {errors.name && <span className="text-xs text-danger mt-1">{errors.name.message}</span>}
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Serial Number <span className="text-danger">*</span></label>
                                <input
                                    {...register('serial', { required: 'Serial No. is required' })}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                    placeholder="e.g. SN-2024-001"
                                />
                                {errors.serial && <span className="text-xs text-danger mt-1">{errors.serial.message}</span>}
                            </div>
                        </div>

                        {/* Row 2: Type & Location */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Category/Type <span className="text-danger">*</span></label>
                                <select
                                    {...register('type', { required: 'Type is required' })}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                >
                                    <option value="">Select Category</option>
                                    <option value="Manufacturing">Manufacturing</option>
                                    <option value="Vehicle">Vehicle</option>
                                    <option value="IT Infrastructure">IT Infrastructure</option>
                                    <option value="HVAC">HVAC</option>
                                    <option value="Other">Other</option>
                                </select>
                                {errors.type && <span className="text-xs text-danger mt-1">{errors.type.message}</span>}
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Location <span className="text-danger">*</span></label>
                                <input
                                    {...register('location', { required: 'Location is required' })}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                    placeholder="e.g. Warehouse B, Floor 2"
                                />
                                {errors.location && <span className="text-xs text-danger mt-1">{errors.location.message}</span>}
                            </div>
                        </div>

                        {/* Section Separator */}
                        <div className="h-px bg-border/50 my-2"></div>

                        {/* Row 3: Ownership/Tracking */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Department (Owner) <span className="text-danger">*</span></label>
                                <input
                                    {...register('department', { required: 'Department is required' })}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                    placeholder="e.g. Production"
                                />
                                {errors.department && <span className="text-xs text-danger mt-1">{errors.department.message}</span>}
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Assigned Employee (Optional)</label>
                                <input
                                    {...register('assignedTo')}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                    placeholder="e.g. John Operator"
                                />
                            </div>
                        </div>

                        {/* Row 4: Maintenance Responsibility */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Maintenance Team <span className="text-danger">*</span></label>
                                <select
                                    {...register('teamId', { required: 'Team is required' })}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                >
                                    <option value="">Select Team</option>
                                    {allTeams.map(team => (
                                        <option key={team.id} value={team.id}>{team.name}</option>
                                    ))}
                                </select>
                                {errors.teamId && <span className="text-xs text-danger mt-1">{errors.teamId.message}</span>}
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Default Technician</label>
                                <select
                                    {...register('technicianId')}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                >
                                    <option value="">Any Available</option>
                                    {allUsers.filter(u => u.role === 'Technician').map(user => (
                                        <option key={user.id} value={user.id}>{user.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Row 5: Purchase Info */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Purchase Date</label>
                                <input
                                    type="date"
                                    {...register('purchaseDate')}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-text-secondary mb-1 block">Warranty Expiry</label>
                                <input
                                    type="date"
                                    {...register('warrantyDate')}
                                    className="w-full bg-bg-app border border-border rounded-md p-2 text-sm focus:outline-none focus:border-primary text-white"
                                />
                            </div>
                        </div>

                    </form>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-border bg-bg-app/50 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-text-secondary hover:text-text-primary font-medium text-sm transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        form="equipment-form"
                        type="submit"
                        className="px-6 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg shadow-lg shadow-primary/20 transition-all text-sm"
                    >
                        Save Equipment
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddEquipmentModal;
