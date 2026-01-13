import { Phone, Hash, MapPin, Calendar, Image as ImageIcon, Video, User, Eye } from 'lucide-react';
import type { RMARequest } from '../types';
import { normalizePhoneForWhatsApp } from '../lib/phoneUtils';

interface RequestCardProps {
  request: RMARequest;
  onViewDetails?: (request: RMARequest) => void;
}

const statusColors = {
  activa: 'bg-blue-600 text-white border-blue-500',
  en_proceso: 'bg-orange-500 text-white border-orange-400',
  finalizada: 'bg-green-600 text-white border-green-500',
  rechazada: 'bg-red-600 text-white border-red-500',
};

const statusLabels = {
  activa: 'Nueva',
  en_proceso: 'En Proceso',
  finalizada: 'Finalizada',
  rechazada: 'Rechazada',
};

export default function RequestCard({ request, onViewDetails }: RequestCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-BO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl shadow-lg hover:shadow-yellow-400/20 hover:shadow-2xl transition-all overflow-hidden hover:border-yellow-400/30">
      {/* Header destacado con información principal */}
      <div className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-b border-gray-700/50 p-5">
        <div className="mb-3">
          <h3 className="text-xl font-bold text-yellow-400 mb-3 leading-tight">{request.productName}</h3>
          <div className="flex items-center gap-2 mb-3">
            <Hash className="w-4 h-4 text-gray-500 flex-shrink-0" />
            <span className="font-mono text-base font-semibold text-white">
              {request.serialNumber}
            </span>
          </div>
          <span
            className={`inline-block px-3 py-1.5 rounded-full text-sm font-bold border-2 ${statusColors[request.status]
              } shadow-lg`}
          >
            {statusLabels[request.status]}
          </span>
        </div>
      </div>

      {/* Contenido de la card */}
      <div className="p-5">
        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2 text-gray-300">
            <Phone className="w-4 h-4 text-gray-500" />
            <span className="text-sm">{request.phoneNumber}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <MapPin className="w-4 h-4 text-gray-500" />
            <span className="text-sm">{request.branch}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm">{formatDate(request.createdAt)}</span>
          </div>
          {request.assignedToName && (
            <div className="flex items-center gap-2 text-gray-300">
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-yellow-400">{request.assignedToName}</span>
            </div>
          )}
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-400 line-clamp-3">{request.description}</p>
        </div>

        <div className="flex gap-4 pt-4 border-t border-gray-800 mb-4">
          {request.images.length > 0 && (
            <div className="flex items-center gap-2 text-gray-500">
              <ImageIcon className="w-4 h-4" />
              <span className="text-sm font-medium">{request.images.length} imagen(es)</span>
            </div>
          )}
          {request.videos.length > 0 && (
            <div className="flex items-center gap-2 text-gray-500">
              <Video className="w-4 h-4" />
              <span className="text-sm font-medium">{request.videos.length} video(s)</span>
            </div>
          )}
        </div>

        {onViewDetails && (
          <div className="flex gap-2">
            <button
              onClick={() => onViewDetails(request)}
              className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-yellow-400/30"
            >
              <Eye className="w-4 h-4" />
              Ver Detalles
            </button>

            {/* Botón de WhatsApp para solicitudes en proceso */}
            {request.status === 'en_proceso' && (
              <a
                href={`https://wa.me/${normalizePhoneForWhatsApp(request.phoneNumber)}?text=${encodeURIComponent(
                  `Hola! Tu solicitud RMA ha sido aceptada.\n\n` +
                  `PRODUCTO: ${request.productName}\n` +
                  `SERIAL: ${request.serialNumber}\n\n` +
                  `Ya puedes pasar a dejar tu producto en la sucursal ${request.branch} donde realizaste la compra.\n\n` +
                  `Cualquier duda, estamos para ayudarte.\n\n` +
                  `Cyrex Store - Sistema RMA`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg"
                title="Contactar por WhatsApp"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </a>
            )}

            {/* Botón de WhatsApp para solicitudes finalizadas */}
            {request.status === 'finalizada' && request.solution && (
              <a
                href={`https://wa.me/${normalizePhoneForWhatsApp(request.phoneNumber)}?text=${encodeURIComponent(
                  `Hola! Tu solicitud RMA ha sido finalizada.\n\n` +
                  `PRODUCTO: ${request.productName}\n` +
                  `SERIAL: ${request.serialNumber}\n\n` +
                  `SOLUCION APLICADA:\n${request.solution.description}\n\n` +
                  `Ya puedes pasar a recoger tu producto en la sucursal ${request.branch}.\n\n` +
                  `Gracias por tu paciencia!\n\n` +
                  `Cyrex Store - Sistema RMA`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg"
                title="Notificar solución por WhatsApp"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </a>
            )}

            {/* Botón de WhatsApp para solicitudes rechazadas */}
            {request.status === 'rechazada' && request.rejectionReason && (
              <a
                href={`https://wa.me/${normalizePhoneForWhatsApp(request.phoneNumber)}?text=${encodeURIComponent(
                  `Hola, lamentamos informarte que tu solicitud RMA ha sido rechazada.\n\n` +
                  `PRODUCTO: ${request.productName}\n` +
                  `SERIAL: ${request.serialNumber}\n\n` +
                  `MOTIVO DEL RECHAZO:\n${request.rejectionReason}\n\n` +
                  `Si tienes alguna duda o deseas mas informacion, no dudes en contactarnos.\n\n` +
                  `Cyrex Store - Sistema RMA`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg"
                title="Notificar rechazo por WhatsApp"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
