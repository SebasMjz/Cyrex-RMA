import { useState } from 'react';
import RequestForm from './components/RequestForm';
import AdminDashboard from './components/AdminDashboard';
import LoginForm from './components/LoginForm';
import UserManagement from './components/UserManagement';
import BranchManagement from './components/BranchManagement';
import { FileWarning, LogOut, Users, Building2 } from 'lucide-react';
import type { User } from './types';
import { login } from './lib/authService';

function App() {
  const [view, setView] = useState<'form' | 'admin'>('form');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [showBranchManagement, setShowBranchManagement] = useState(false);

  const handleLogin = async (email: string, password: string) => {
    const response = await login(email, password);

    if (response.success && response.user) {
      setCurrentUser(response.user);
      setView('admin');
    } else {
      alert(response.error || 'Credenciales inválidas');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('form');
  };

  // Si no hay usuario logueado y intenta acceder al admin, mostrar login
  if (!currentUser && view === 'admin') {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <nav className="bg-black border-b border-yellow-400/20 shadow-lg shadow-yellow-400/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <img
                src="/cyrex-logo.png"
                alt="Cyrex Store"
                className="h-12 w-auto object-contain"
              />
              <div>
                <h1 className="text-2xl font-bold text-white">Cyrex Store</h1>
                <p className="text-sm text-gray-400 flex items-center gap-1">
                  <FileWarning className="w-4 h-4 text-yellow-400" />
                  Sistema RMA
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4">
              {currentUser && (
                <div className="hidden sm:block text-right mr-2">
                  <p className="text-sm font-semibold text-white">{currentUser.name}</p>
                  <p className="text-xs text-yellow-400 capitalize">{currentUser.role}</p>
                </div>
              )}
              <div className="flex space-x-2">
                <button
                  onClick={() => setView('form')}
                  className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${view === 'form'
                    ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/50'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                    }`}
                >
                  <span className="hidden sm:inline">Nueva Solicitud</span>
                  <span className="sm:hidden">Solicitud</span>
                </button>
                <button
                  onClick={() => setView('admin')}
                  className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${view === 'admin'
                    ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/50'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                    }`}
                >
                  <span className="hidden sm:inline">Panel de Control</span>
                  <span className="sm:hidden">Panel</span>
                </button>

                {/* Botones de gestión solo para admins */}
                {currentUser && currentUser.role === 'admin' && (
                  <>
                    <button
                      onClick={() => setShowUserManagement(true)}
                      className="p-2 bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700 rounded-lg transition-all"
                      title="Gestión de Usuarios"
                    >
                      <Users className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setShowBranchManagement(true)}
                      className="p-2 bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700 rounded-lg transition-all"
                      title="Gestión de Sucursales"
                    >
                      <Building2 className="w-5 h-5" />
                    </button>
                  </>
                )}

                {currentUser && (
                  <button
                    onClick={handleLogout}
                    className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 rounded-lg transition-all"
                    title="Cerrar Sesión"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'form' ? <RequestForm /> : currentUser && <AdminDashboard currentUser={currentUser} />}
      </main>

      {/* Modal de Gestión de Usuarios */}
      {showUserManagement && currentUser && currentUser.role === 'admin' && (
        <UserManagement currentUser={currentUser} onClose={() => setShowUserManagement(false)} />
      )}

      {/* Modal de Gestión de Sucursales */}
      {showBranchManagement && currentUser && currentUser.role === 'admin' && (
        <BranchManagement onClose={() => setShowBranchManagement(false)} />
      )}
    </div>
  );
}

export default App;
