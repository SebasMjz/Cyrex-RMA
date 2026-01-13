import { useState, useEffect } from 'react';
import { Inbox, Clock, CheckCircle2, Search, XCircle, RefreshCw } from 'lucide-react';
import RequestCard from './RequestCard';
import RequestDetailModal from './RequestDetailModal';
import type { RMARequest, User } from '../types';
import { getAllRMARequests, acceptRequest, rejectRequest, addTrackingUpdate, finalizeRequest } from '../lib/rmaService';
import { supabase } from '../lib/supabase';

interface AdminDashboardProps {
  currentUser: User;
}

type TabType = 'activa' | 'en_proceso' | 'finalizada' | 'rechazada';

export default function AdminDashboard({ currentUser }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('activa');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<RMARequest | null>(null);
  const [requests, setRequests] = useState<RMARequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [branchFilter, setBranchFilter] = useState<string>('all'); // Filtro de sucursal para admins
  const [branches, setBranches] = useState<{ id: string; name: string }[]>([]);

  // Cargar solicitudes y sucursales al montar el componente
  useEffect(() => {
    loadRequests();
    loadBranches();
  }, []);

  const loadBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('id, name')
        .order('name', { ascending: true });

      if (error) throw error;
      console.log('Sucursales cargadas en AdminDashboard:', data);
      setBranches(data || []);
    } catch (error) {
      console.error('Error loading branches:', error);
    }
  };

  const loadRequests = async () => {
    setLoading(true);
    const response = await getAllRMARequests();
    if (response.success && response.requests) {
      setRequests(response.requests);
    } else {
      console.error('Error al cargar solicitudes:', response.error);
    }
    setLoading(false);
  };

  const filteredRequests = requests
    .filter((req) => req.status === activeTab)
    .filter((req) => {
      // Filtro por rol: técnicos solo ven solicitudes de su sucursal o asignadas a ellos
      if (currentUser.role === 'tecnico') {
        console.log('🔍 Filtrando para técnico:', {
          usuario: currentUser.name,
          sucursalUsuario: currentUser.branch,
          solicitudId: req.id,
          sucursalSolicitud: req.branch,
          asignadoA: req.assignedToName,
        });

        const isSameBranch = currentUser.branch && req.branch === currentUser.branch;
        const isAssignedToMe = req.assignedToName === currentUser.name;

        console.log('✅ Resultado filtro:', {
          mismaSucursal: isSameBranch,
          asignadoAMi: isAssignedToMe,
          mostrar: isSameBranch || isAssignedToMe,
        });

        return isSameBranch || isAssignedToMe;
      }
      // Admins: aplicar filtro de sucursal si está seleccionado
      if (currentUser.role === 'admin' && branchFilter !== 'all') {
        return req.branch === branchFilter;
      }
      // Admins sin filtro ven todas las solicitudes
      return true;
    })
    .filter((req) => {
      // Filtro de búsqueda
      if (!searchTerm) return true;
      const search = searchTerm.toLowerCase();
      return (
        req.serialNumber.toLowerCase().includes(search) ||
        req.phoneNumber.toLowerCase().includes(search) ||
        req.description.toLowerCase().includes(search) ||
        req.branch.toLowerCase().includes(search) ||
        req.productName.toLowerCase().includes(search)
      );
    });

  const handleAccept = async (requestId: string) => {
    const response = await acceptRequest(requestId, currentUser.id);
    if (response.success) {
      loadRequests(); // Recargar solicitudes
    } else {
      alert(response.error || 'Error al aceptar solicitud');
    }
  };

  const handleReject = async (requestId: string, reason: string) => {
    const response = await rejectRequest(requestId, currentUser.id, reason);
    if (response.success) {
      loadRequests(); // Recargar solicitudes
    } else {
      alert(response.error || 'Error al rechazar solicitud');
    }
  };

  const handleAddTracking = async (requestId: string, description: string) => {
    const response = await addTrackingUpdate(requestId, currentUser.id, description);
    if (response.success) {
      loadRequests(); // Recargar solicitudes
    } else {
      alert(response.error || 'Error al agregar seguimiento');
    }
  };

  const handleFinalize = async (requestId: string, solutionDescription: string) => {
    const response = await finalizeRequest(requestId, currentUser.id, solutionDescription);
    if (response.success) {
      loadRequests(); // Recargar solicitudes
    } else {
      alert(response.error || 'Error al finalizar solicitud');
    }
  };

  const tabs: { key: TabType; label: string; icon: typeof Inbox; count: number; color: string }[] = [
    {
      key: 'activa',
      label: 'Nuevas',
      icon: Inbox,
      count: requests.filter((r) => r.status === 'activa').length,
      color: 'text-blue-600',
    },
    {
      key: 'en_proceso',
      label: 'En Proceso',
      icon: Clock,
      count: requests.filter((r) => r.status === 'en_proceso').length,
      color: 'text-orange-600',
    },
    {
      key: 'finalizada',
      label: 'Finalizadas',
      icon: CheckCircle2,
      count: requests.filter((r) => r.status === 'finalizada').length,
      color: 'text-green-600',
    },
    {
      key: 'rechazada',
      label: 'Rechazadas',
      icon: XCircle,
      count: requests.filter((r) => r.status === 'rechazada').length,
      color: 'text-red-600',
    },
  ];

  return (
    <div>
      {/* Header con Logo */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/cyrex-logo.png"
            alt="Cyrex Store"
            className="h-12 w-auto object-contain"
          />
          <div>
            <h2 className="text-3xl font-bold text-white mb-1">Panel de Control</h2>
            <p className="text-gray-400">
              Bienvenido, <span className="font-semibold text-yellow-400">{currentUser.name}</span>
            </p>
            {/* Indicador de filtro por sucursal para técnicos */}
            {currentUser.role === 'tecnico' && currentUser.branch && (
              <p className="text-sm text-orange-400 mt-1 flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-orange-400 rounded-full"></span>
                Viendo solicitudes de: {currentUser.branch}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por número de serie, teléfono, sucursal..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all placeholder-gray-500"
          />
        </div>

        {/* Filtro de sucursal solo para admins */}
        {currentUser.role === 'admin' && (
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all min-w-[200px]"
          >
            <option value="all">Todas las sucursales</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.name}>
                {branch.name}
              </option>
            ))}
          </select>
        )}

        <button
          onClick={loadRequests}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 border-2 border-gray-700 text-white rounded-lg transition-all disabled:opacity-50"
          title="Recargar solicitudes"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Actualizar</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex space-x-2 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === tab.key
                  ? 'bg-gray-800 shadow-lg text-white border-2 border-yellow-400'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-gray-300 border border-gray-700'
                  }`}
              >
                <Icon className={`w-5 h-5 ${activeTab === tab.key ? tab.color : ''}`} />
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === tab.key ? 'bg-yellow-400 text-black' : 'bg-gray-700 text-gray-300'
                    }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenido */}
      {loading ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl shadow-lg p-12 text-center">
          <RefreshCw className="w-16 h-16 mx-auto text-yellow-400 mb-4 animate-spin" />
          <p className="text-gray-400">Cargando solicitudes...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl shadow-lg p-12 text-center">
          <div className="max-w-md mx-auto">
            {activeTab === 'activa' && <Inbox className="w-16 h-16 mx-auto text-gray-700 mb-4" />}
            {activeTab === 'en_proceso' && <Clock className="w-16 h-16 mx-auto text-gray-700 mb-4" />}
            {activeTab === 'finalizada' && <CheckCircle2 className="w-16 h-16 mx-auto text-gray-700 mb-4" />}
            {activeTab === 'rechazada' && <XCircle className="w-16 h-16 mx-auto text-gray-700 mb-4" />}
            <h3 className="text-xl font-semibold text-white mb-2">
              {searchTerm ? 'Sin resultados' : 'No hay solicitudes'}
            </h3>
            <p className="text-gray-400">
              {searchTerm
                ? 'No se encontraron solicitudes que coincidan con tu búsqueda.'
                : activeTab === 'activa'
                  ? 'No hay nuevas solicitudes pendientes.'
                  : activeTab === 'en_proceso'
                    ? 'No hay solicitudes en proceso en este momento.'
                    : activeTab === 'finalizada'
                      ? 'No hay solicitudes finalizadas.'
                      : 'No hay solicitudes rechazadas.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map((request) => (
            <RequestCard key={request.id} request={request} onViewDetails={setSelectedRequest} />
          ))}
        </div>
      )}

      {/* Modal de detalles */}
      {selectedRequest && (
        <RequestDetailModal
          request={selectedRequest}
          currentUser={currentUser}
          onClose={() => setSelectedRequest(null)}
          onAccept={handleAccept}
          onReject={handleReject}
          onAddTracking={handleAddTracking}
          onFinalize={handleFinalize}
        />
      )}
    </div>
  );
}
