import { useState } from 'react';
import {
  X,
  Phone,
  Hash,
  MapPin,
  Calendar,
  Image as ImageIcon,
  Video,
  User,
  CheckCircle,
  XCircle,
  Send,
  Clock,
  FileCheck,
  Download,
  ExternalLink,
} from 'lucide-react';
import type { RMARequest, User as UserType } from '../types';
import Toast from './Toast';

interface RequestDetailModalProps {
  request: RMARequest;
  currentUser: UserType;
  onClose: () => void;
  onAccept: (requestId: string) => void;
  onReject: (requestId: string, reason: string) => void;
  onAddTracking: (requestId: string, description: string) => void;
  onFinalize: (requestId: string, solution: string) => void;
}

export default function RequestDetailModal({
  request,
  onClose,
  onAccept,
  onReject,
  onAddTracking,
  onFinalize,
}: RequestDetailModalProps) {
  const [rejectReason, setRejectReason] = useState('');
  const [trackingDescription, setTrackingDescription] = useState('');
  const [solutionDescription, setSolutionDescription] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showSolutionForm, setShowSolutionForm] = useState(false);
  const [showAcceptSolutionForm, setShowAcceptSolutionForm] = useState(false);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error' | 'info'} | null>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-BO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const downloadFile = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Error al descargar archivo:', error);
      // Si falla la descarga por CORS, abrimos en nueva pestaña
      window.open(url, '_blank');
    }
  };

  const handleReject = () => {
    if (rejectReason.trim()) {
      onReject(request.id, rejectReason);
      setToast({
        message: 'Solicitud rechazada correctamente',
        type: 'info'
      });
      setTimeout(() => onClose(), 2000);
    }
  };

  const handleAccept = () => {
    setShowAcceptSolutionForm(true);
  };

  const handleConfirmAccept = () => {
    if (solutionDescription.trim()) {
      onAccept(request.id);
      setToast({
        message: '✅ Solicitud aceptada y movida a "En Proceso". Ahora puedes agregar seguimiento y finalizar cuando esté lista.',
        type: 'success'
      });
      setTimeout(() => onClose(), 3000);
    }
  };

  const handleAddTracking = () => {
    if (trackingDescription.trim()) {
      onAddTracking(request.id, trackingDescription);
      setTrackingDescription('');
      setToast({
        message: 'Actualización de seguimiento agregada',
        type: 'success'
      });
    }
  };

  const handleFinalize = () => {
    if (solutionDescription.trim()) {
      onFinalize(request.id, solutionDescription);
      setToast({
        message: '✅ Solicitud finalizada correctamente y movida a "Finalizadas"',
        type: 'success'
      });
      setTimeout(() => onClose(), 2500);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-gray-900 border border-yellow-400/20 rounded-2xl shadow-2xl shadow-yellow-400/10 max-w-4xl w-full max-h-[90vh] overflow-y-auto my-8">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center rounded-t-2xl">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-white">Detalles de Solicitud</h2>

            {/* Botón de Finalizar Solicitud solo para en_proceso */}
            {request.status === 'en_proceso' && (
              <button
                onClick={() => setShowSolutionForm(!showSolutionForm)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${showSolutionForm
                  ? 'bg-green-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
              >
                <FileCheck className="w-4 h-4" />
                {showSolutionForm ? 'Ocultar Solución' : 'Finalizar Solicitud'}
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Información Principal */}
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Información del Producto</h3>
            <div className="mb-4 pb-4 border-b border-gray-700">
              <p className="text-xs text-gray-500 mb-1">Producto</p>
              <h4 className="text-xl font-bold text-yellow-400">{request.productName}</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Hash className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-xs text-gray-500">Número de Serie</p>
                  <p className="font-mono font-bold text-white">{request.serialNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-xs text-gray-500">Teléfono</p>
                  <p className="font-semibold text-white">{request.phoneNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-xs text-gray-500">Sucursal</p>
                  <p className="font-semibold text-white">{request.branch}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-xs text-gray-500">Fecha de Solicitud</p>
                  <p className="font-semibold text-white">{formatDate(request.createdAt)}</p>
                </div>
              </div>
              {request.assignedToName && (
                <div className="flex items-center gap-3 md:col-span-2">
                  <User className="w-5 h-5 text-yellow-400" />
                  <div>
                    <p className="text-xs text-gray-500">Asignado a</p>
                    <p className="font-semibold text-yellow-400">{request.assignedToName}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Descripción */}
          <div>
            <h3 className="text-lg font-bold text-white mb-3">Descripción del Problema</h3>
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-300 leading-relaxed">{request.description}</p>
            </div>
          </div>

          {/* Multimedia */}
          <div>
            <h3 className="text-lg font-bold text-white mb-3">Archivos Adjuntos</h3>

            {/* Imágenes */}
            {request.images.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <ImageIcon className="w-5 h-5 text-yellow-400" />
                  <span className="font-semibold text-white">Imágenes ({request.images.length})</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {request.images.map((imageUrl, index) => (
                    <div key={index} className="relative group">
                      <a
                        href={imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block relative aspect-square rounded-lg overflow-hidden border-2 border-gray-700 hover:border-yellow-400 transition-all"
                      >
                        <img
                          src={imageUrl}
                          alt={`Imagen ${index + 1}`}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                          crossOrigin="anonymous"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ExternalLink className="w-6 h-6 text-white" />
                        </div>
                      </a>
                      <button
                        onClick={() => downloadFile(imageUrl, `imagen_${request.id}_${index + 1}.jpg`)}
                        className="absolute top-2 right-2 bg-yellow-400 hover:bg-yellow-500 text-black p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
                        title="Descargar imagen"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Videos */}
            {request.videos.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Video className="w-5 h-5 text-yellow-400" />
                  <span className="font-semibold text-white">Videos ({request.videos.length})</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {request.videos.map((videoUrl, index) => (
                    <div
                      key={index}
                      className="relative rounded-lg overflow-hidden border-2 border-gray-700 bg-gray-800 group"
                    >
                      <video
                        controls
                        className="w-full rounded-lg"
                        preload="metadata"
                        crossOrigin="anonymous"
                      >
                        <source src={videoUrl} type="video/mp4" />
                        <source src={videoUrl} type="video/webm" />
                        <source src={videoUrl} type="video/ogg" />
                        Tu navegador no soporta la reproducción de video.
                      </video>
                      <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => downloadFile(videoUrl, `video_${request.id}_${index + 1}.mp4`)}
                          className="bg-yellow-400 hover:bg-yellow-500 text-black p-2 rounded-lg shadow-lg"
                          title="Descargar video"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <a
                          href={videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-gray-900 hover:bg-black text-white p-2 rounded-lg shadow-lg"
                          title="Abrir en nueva pestaña"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {request.images.length === 0 && request.videos.length === 0 && (
              <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 text-center">
                <p className="text-gray-500">No hay archivos multimedia adjuntos</p>
              </div>
            )}
          </div>

          {/* Acciones para solicitudes nuevas */}
          {request.status === 'activa' && !showRejectForm && !showAcceptSolutionForm && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">Acciones</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleAccept}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <CheckCircle className="w-5 h-5" />
                  Aceptar y Asignarme
                </button>
                <button
                  onClick={() => setShowRejectForm(true)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <XCircle className="w-5 h-5" />
                  Rechazar
                </button>
              </div>
            </div>
          )}

          {/* Formulario de aceptación con solución */}
          {request.status === 'activa' && showAcceptSolutionForm && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                Aceptar Solicitud y Agregar Plan de Solución (Opcional)
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                Al aceptar, la solicitud se moverá a "En Proceso". Puedes agregar una nota inicial sobre el plan de solución o dejarlo en blanco y agregarlo después.
              </p>
              <textarea
                value={solutionDescription}
                onChange={(e) => setSolutionDescription(e.target.value)}
                placeholder="Opcional: Describe el plan inicial de solución (ej: Se evaluará la pieza, Se enviará a mantenimiento, etc.)"  
                className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition-all resize-none mb-4 placeholder-gray-500"
                rows={4}
              />
              <div className="flex gap-3">
                <button
                  onClick={handleConfirmAccept}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-lg transition-all shadow-lg"
                >
                  Confirmar y Mover a Proceso
                </button>
                <button
                  onClick={() => setShowAcceptSolutionForm(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Formulario de rechazo */}
          {showRejectForm && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">Motivo de Rechazo</h3>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Explica por qué se rechaza esta solicitud..."
                className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all resize-none mb-4 placeholder-gray-500"
                rows={3}
              />
              <div className="flex gap-3">
                <button
                  onClick={handleReject}
                  disabled={!rejectReason.trim()}
                  className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all"
                >
                  Confirmar Rechazo
                </button>
                <button
                  onClick={() => setShowRejectForm(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 rounded-lg transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Seguimiento para solicitudes en proceso */}
          {request.status === 'en_proceso' && (
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-400" />
                Seguimiento
              </h3>

              {/* Historial de seguimiento */}
              <div className="mb-4 space-y-3 max-h-64 overflow-y-auto">
                {request.trackingUpdates.length > 0 ? (
                  request.trackingUpdates.map((update) => (
                    <div key={update.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-semibold text-yellow-400">{update.createdByName}</span>
                        <span className="text-xs text-gray-500">{formatDate(update.createdAt)}</span>
                      </div>
                      <p className="text-gray-300">{update.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">Sin actualizaciones de seguimiento</p>
                )}
              </div>

              {/* Agregar seguimiento */}
              <div className="flex gap-2">
                <textarea
                  value={trackingDescription}
                  onChange={(e) => setTrackingDescription(e.target.value)}
                  placeholder="Añadir actualización de seguimiento (ej: Enviado a mantenimiento, Enviado a La Paz, etc.)"
                  className="flex-1 px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all resize-none placeholder-gray-500"
                  rows={2}
                />
                <button
                  onClick={handleAddTracking}
                  disabled={!trackingDescription.trim()}
                  className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold px-6 rounded-lg transition-all flex items-center justify-center"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Formulario de finalización */}
          {request.status === 'en_proceso' && showSolutionForm && (
            <div id="solution-section" className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-green-400" />
                Solución
              </h3>
              <textarea
                value={solutionDescription}
                onChange={(e) => setSolutionDescription(e.target.value)}
                placeholder="Describe la solución aplicada (ej: Se reemplazó la pieza defectuosa, Se realizó mantenimiento preventivo, etc.)"
                className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-green-400 focus:border-green-400 transition-all resize-none mb-4 placeholder-gray-500"
                rows={4}
              />
              <button
                onClick={handleFinalize}
                disabled={!solutionDescription.trim()}
                className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-all shadow-lg"
              >
                Confirmar y Finalizar
              </button>
            </div>
          )}

          {/* Mostrar solución si está finalizada */}
          {request.status === 'finalizada' && request.solution && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-green-400" />
                Solución Aplicada
              </h3>
              <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 mb-4">
                <p className="text-gray-300 mb-3">{request.solution.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span className="text-yellow-400">{request.solution.resolvedByName}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {formatDate(request.solution.resolvedAt)}
                  </span>
                </div>
              </div>

              {/* Historial de seguimiento */}
              {request.trackingUpdates.length > 0 && (
                <>
                  <h4 className="font-semibold text-white mb-3">Historial de Seguimiento</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {request.trackingUpdates.map((update) => (
                      <div key={update.id} className="bg-gray-800 rounded-lg p-3 border border-gray-700 text-sm">
                        <div className="flex items-start justify-between mb-1">
                          <span className="font-semibold text-yellow-400">{update.createdByName}</span>
                          <span className="text-xs text-gray-500">{formatDate(update.createdAt)}</span>
                        </div>
                        <p className="text-gray-400">{update.description}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mostrar motivo de rechazo */}
          {request.status === 'rechazada' && request.rejectionReason && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-400" />
                Motivo de Rechazo
              </h3>
              <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 mb-3">
                <p className="text-gray-300 mb-3">{request.rejectionReason}</p>
                <div className="flex items-center justify-between text-sm pt-3 border-t border-gray-700">
                  {request.rejectedByName && (
                    <span className="flex items-center gap-2 text-gray-500">
                      <User className="w-4 h-4" />
                      <span>Rechazado por: <span className="text-red-400 font-semibold">{request.rejectedByName}</span></span>
                    </span>
                  )}
                  {request.rejectedAt && (
                    <span className="flex items-center gap-2 text-gray-500">
                      <Calendar className="w-4 h-4" />
                      {formatDate(request.rejectedAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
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
      
      {/* Toast de notificación */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
