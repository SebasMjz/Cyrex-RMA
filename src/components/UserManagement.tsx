import { useState, useEffect } from 'react';
import { X, UserPlus, Trash2, Edit2, Shield, User as UserIcon } from 'lucide-react';
import type { User, BranchData } from '../types';
import { supabase } from '../lib/supabase';

interface UserManagementProps {
  currentUser: User;
  onClose: () => void;
}

export default function UserManagement({ currentUser, onClose }: UserManagementProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [branches, setBranches] = useState<BranchData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    role: 'tecnico' as 'admin' | 'tecnico',
    branch: '',
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'tecnico' as 'admin' | 'tecnico',
    branch: '',
  });

  useEffect(() => {
    loadUsers();
    loadBranches();
  }, []);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
      alert('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const loadBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('Error loading branches:', error);
        throw error;
      }

      console.log('Sucursales cargadas:', data);
      setBranches(data || []);
    } catch (error) {
      console.error('Error loading branches:', error);
      alert('Error al cargar sucursales');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    if (formData.role === 'tecnico' && !formData.branch) {
      alert('Los técnicos deben tener una sucursal asignada');
      return;
    }

    try {
      setLoading(true);

      // Crear usuario en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (authError) throw authError;

      // Crear usuario en la tabla users
      const { error: dbError } = await supabase.from('users').insert([
        {
          id: authData.user?.id,
          name: formData.name,
          email: formData.email,
          role: formData.role,
          branch: formData.role === 'tecnico' ? formData.branch : null,
        },
      ]);

      if (dbError) throw dbError;

      alert('Usuario creado exitosamente');
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'tecnico',
        branch: '',
      });
      loadUsers();
    } catch (error: any) {
      console.error('Error creating user:', error);
      alert(`Error al crear usuario: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return;

    try {
      const { error } = await supabase.from('users').delete().eq('id', userId);

      if (error) throw error;

      alert('Usuario eliminado exitosamente');
      loadUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Error al eliminar usuario');
    }
  };

  const handleStartEdit = (user: User) => {
    setEditingUserId(user.id);
    setEditFormData({
      name: user.name,
      role: user.role,
      branch: user.branch || '',
    });
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setEditFormData({
      name: '',
      role: 'tecnico',
      branch: '',
    });
  };

  const handleUpdateUser = async (userId: string) => {
    if (!editFormData.name.trim()) {
      alert('El nombre es obligatorio');
      return;
    }

    if (editFormData.role === 'tecnico' && !editFormData.branch) {
      alert('Los técnicos deben tener una sucursal asignada');
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase
        .from('users')
        .update({
          name: editFormData.name,
          role: editFormData.role,
          branch: editFormData.role === 'tecnico' ? editFormData.branch : null,
        })
        .eq('id', userId);

      if (error) throw error;

      alert('Usuario actualizado exitosamente');
      handleCancelEdit();
      loadUsers();
    } catch (error: any) {
      console.error('Error updating user:', error);
      alert(`Error al actualizar usuario: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-gray-900 border border-yellow-400/20 rounded-2xl shadow-2xl shadow-yellow-400/10 max-w-6xl w-full max-h-[90vh] overflow-y-auto my-8">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center rounded-t-2xl">
          <div className="flex items-center gap-3">
            <UserIcon className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Gestión de Usuarios</h2>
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
            {/* Formulario de Crear Usuario */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <UserPlus className="w-5 h-5 text-yellow-400" />
                <h3 className="text-lg font-bold text-white">Crear Nuevo Usuario</h3>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
                    placeholder="Juan Pérez"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Correo Electrónico *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
                    placeholder="usuario@cyrexstore.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Contraseña *
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
                    placeholder="••••••••"
                    required
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">Rol *</label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        role: e.target.value as 'admin' | 'tecnico',
                        branch: e.target.value === 'admin' ? '' : formData.branch,
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-900 border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
                  >
                    <option value="tecnico">Técnico</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>

                {formData.role === 'tecnico' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-300 mb-2">
                      Sucursal *
                    </label>
                    <select
                      value={formData.branch}
                      onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-900 border border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
                      required
                    >
                      <option value="">Seleccionar sucursal...</option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.name}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      El técnico solo verá solicitudes de esta sucursal
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-700 text-black font-bold py-3 rounded-lg transition-all disabled:cursor-not-allowed"
                >
                  {loading ? 'Creando...' : 'Crear Usuario'}
                </button>
              </form>
            </div>

            {/* Lista de Usuarios */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-yellow-400" />
                <h3 className="text-lg font-bold text-white">
                  Usuarios Registrados ({users.length})
                </h3>
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-yellow-400/30 transition-all"
                  >
                    {editingUserId === user.id ? (
                      // Modo edición
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-400 mb-1">
                            Nombre
                          </label>
                          <input
                            type="text"
                            value={editFormData.name}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, name: e.target.value })
                            }
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg text-sm focus:ring-2 focus:ring-yellow-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-400 mb-1">
                            Rol
                          </label>
                          <select
                            value={editFormData.role}
                            onChange={(e) =>
                              setEditFormData({
                                ...editFormData,
                                role: e.target.value as 'admin' | 'tecnico',
                                branch: e.target.value === 'admin' ? '' : editFormData.branch,
                              })
                            }
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg text-sm focus:ring-2 focus:ring-yellow-400"
                          >
                            <option value="tecnico">Técnico</option>
                            <option value="admin">Administrador</option>
                          </select>
                        </div>
                        {editFormData.role === 'tecnico' && (
                          <div>
                            <label className="block text-xs font-semibold text-gray-400 mb-1">
                              Sucursal
                            </label>
                            <select
                              value={editFormData.branch}
                              onChange={(e) =>
                                setEditFormData({ ...editFormData, branch: e.target.value })
                              }
                              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg text-sm focus:ring-2 focus:ring-yellow-400"
                            >
                              <option value="">Seleccionar sucursal...</option>
                              {branches.map((branch) => (
                                <option key={branch.id} value={branch.name}>
                                  {branch.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateUser(user.id)}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-lg transition-all text-sm"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 rounded-lg transition-all text-sm"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      // Modo visualización
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-white">{user.name}</h4>
                            {user.id === currentUser.id && (
                              <span className="text-xs bg-yellow-400 text-black px-2 py-0.5 rounded-full font-semibold">
                                Tú
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-400 mb-2">{user.email}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-semibold ${user.role === 'admin'
                                ? 'bg-yellow-400 text-black'
                                : 'bg-blue-500 text-white'
                                }`}
                            >
                              {user.role === 'admin' ? 'Administrador' : 'Técnico'}
                            </span>
                            {user.branch && (
                              <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-full">
                                {user.branch}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStartEdit(user)}
                            className="p-2 hover:bg-blue-500/20 rounded-lg transition-colors text-blue-400 hover:text-blue-300"
                            title="Editar usuario"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {user.id !== currentUser.id && (
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
                              title="Eliminar usuario"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {users.length === 0 && !loading && (
                  <div className="text-center py-8 text-gray-500">No hay usuarios registrados</div>
                )}

                {loading && (
                  <div className="text-center py-8 text-gray-500">Cargando usuarios...</div>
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
