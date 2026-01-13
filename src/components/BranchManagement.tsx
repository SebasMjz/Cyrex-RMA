import { useState, useEffect } from 'react';
import { X, MapPin, Plus, Trash2, Check, Building2 } from 'lucide-react';
import type { BranchData } from '../types';
import { supabase } from '../lib/supabase';

interface BranchManagementProps {
    onClose: () => void;
}

export default function BranchManagement({ onClose }: BranchManagementProps) {
    const [branches, setBranches] = useState<BranchData[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        name: '',
        location: '',
    });

    // Departamentos de Bolivia
    const departamentos = [
        'La Paz',
        'Cochabamba',
        'Santa Cruz',
        'Oruro',
        'Potosí',
        'Chuquisaca',
        'Tarija',
        'Beni',
        'Pando',
    ];

    useEffect(() => {
        loadBranches();
    }, []);

    const loadBranches = async () => {
        try {
            const { data, error } = await supabase
                .from('branches')
                .select('*')
                .order('name', { ascending: true });

            if (error) throw error;
            setBranches(data || []);
        } catch (error) {
            console.error('Error loading branches:', error);
            alert('Error al cargar sucursales');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateBranch = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.location) {
            alert('El nombre y el departamento son obligatorios');
            return;
        }

        try {
            setLoading(true);

            const { error } = await supabase.from('branches').insert([
                {
                    name: formData.name.trim(),
                    location: formData.location,
                    active: true,
                },
            ]);

            if (error) throw error;

            alert('Sucursal creada exitosamente');
            setFormData({ name: '', location: '' });
            loadBranches();
        } catch (error: any) {
            console.error('Error creating branch:', error);
            alert(`Error al crear sucursal: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleActive = async (id: string, currentActive: boolean) => {
        if (!currentActive) {
            // Activar sucursal
            try {
                const { error } = await supabase.from('branches').update({ active: true }).eq('id', id);
                if (error) throw error;
                alert('Sucursal activada exitosamente');
                loadBranches();
            } catch (error) {
                console.error('Error updating branch:', error);
                alert('Error al activar sucursal');
            }
        } else {
            // Desactivar sucursal - verificar si hay usuarios asignados
            const branchToUpdate = branches.find((b) => b.id === id);
            if (!branchToUpdate) return;

            const { data: usersInBranch } = await supabase
                .from('users')
                .select('id')
                .eq('branch', branchToUpdate.name);

            if (usersInBranch && usersInBranch.length > 0) {
                if (
                    !confirm(
                        `Hay ${usersInBranch.length} usuario(s) asignado(s) a esta sucursal. ¿Deseas desactivarla de todas formas?`
                    )
                ) {
                    return;
                }
            }

            try {
                const { error } = await supabase.from('branches').update({ active: false }).eq('id', id);
                if (error) throw error;
                alert('Sucursal desactivada exitosamente');
                loadBranches();
            } catch (error) {
                console.error('Error updating branch:', error);
                alert('Error al desactivar sucursal');
            }
        }
    };

    const handleDeleteBranch = async (id: string, branchName: string) => {
        // Verificar si hay usuarios asignados
        const { data: usersInBranch } = await supabase
            .from('users')
            .select('id, name')
            .eq('branch', branchName);

        if (usersInBranch && usersInBranch.length > 0) {
            alert(
                `No se puede eliminar esta sucursal porque tiene ${usersInBranch.length} usuario(s) asignado(s). Primero reasigna o elimina los usuarios.`
            );
            return;
        }

        // Verificar si hay solicitudes de esta sucursal
        const { data: requestsInBranch } = await supabase
            .from('rma_requests')
            .select('id')
            .eq('branch', branchName);

        if (requestsInBranch && requestsInBranch.length > 0) {
            alert(
                `No se puede eliminar esta sucursal porque tiene ${requestsInBranch.length} solicitud(es) RMA asociadas.`
            );
            return;
        }

        if (!confirm(`¿Estás seguro de eliminar la sucursal "${branchName}"?`)) return;

        try {
            const { error } = await supabase.from('branches').delete().eq('id', id);

            if (error) throw error;

            alert('Sucursal eliminada exitosamente');
            loadBranches();
        } catch (error) {
            console.error('Error deleting branch:', error);
            alert('Error al eliminar sucursal');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-gray-900 border border-yellow-400/20 rounded-2xl shadow-2xl shadow-yellow-400/10 max-w-4xl w-full max-h-[90vh] overflow-y-auto my-8">
                {/* Header */}
                <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <Building2 className="w-6 h-6 text-yellow-400" />
                        <h2 className="text-2xl font-bold text-white">Gestión de Sucursales</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-white"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Formulario de Crear Sucursal */}
                        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Plus className="w-5 h-5 text-yellow-400" />
                                <h3 className="text-lg font-bold text-white">Crear Nueva Sucursal</h3>
                            </div>

                            <form onSubmit={handleCreateBranch} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                                        Nombre de la Sucursal *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
                                        placeholder="Ej: Antezana - Cochabamba"
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Este nombre se usará para identificar la sucursal
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                                        Departamento *
                                    </label>
                                    <select
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className="w-full px-4 py-3 bg-gray-900 border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
                                        required
                                    >
                                        <option value="">Seleccionar departamento...</option>
                                        {departamentos.map((dept) => (
                                            <option key={dept} value={dept}>
                                                {dept}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Departamento donde se encuentra la sucursal
                                    </p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-700 text-black font-bold py-3 rounded-lg transition-all disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Creando...' : 'Crear Sucursal'}
                                </button>
                            </form>
                        </div>

                        {/* Lista de Sucursales */}
                        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <MapPin className="w-5 h-5 text-yellow-400" />
                                <h3 className="text-lg font-bold text-white">
                                    Sucursales Registradas ({branches.length})
                                </h3>
                            </div>

                            <div className="space-y-3 max-h-[400px] overflow-y-auto">
                                {branches.map((branch) => (
                                    <div
                                        key={branch.id}
                                        className={`bg-gray-900 border rounded-lg p-4 transition-all ${branch.active
                                            ? 'border-gray-700 hover:border-yellow-400/30'
                                            : 'border-red-500/30 opacity-60'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="font-bold text-white">{branch.name}</h4>
                                                    {!branch.active && (
                                                        <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-semibold">
                                                            Inactiva
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-400 mt-1">
                                                    <MapPin className="w-3 h-3 inline mr-1" />
                                                    {branch.location}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Creada: {new Date(branch.created_at).toLocaleDateString('es-BO')}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleToggleActive(branch.id, branch.active)}
                                                    className={`p-2 rounded-lg transition-colors ${branch.active
                                                        ? 'hover:bg-red-500/20 text-red-400 hover:text-red-300'
                                                        : 'hover:bg-green-500/20 text-green-400 hover:text-green-300'
                                                        }`}
                                                    title={branch.active ? 'Desactivar' : 'Activar'}
                                                >
                                                    <Check className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteBranch(branch.id, branch.name)}
                                                    className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
                                                    title="Eliminar sucursal"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {branches.length === 0 && !loading && (
                                    <div className="text-center py-8 text-gray-500">
                                        No hay sucursales registradas
                                    </div>
                                )}

                                {loading && (
                                    <div className="text-center py-8 text-gray-500">Cargando sucursales...</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-gray-900 border-t border-gray-800 px-6 py-4 rounded-b-2xl">
                    <button
                        onClick={onClose}
                        className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-all"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}
