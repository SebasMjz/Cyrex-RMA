import { supabase } from './supabase';
import type { RMARequest, TrackingUpdate } from '../types';

/**
 * Obtener todas las solicitudes RMA con información completa
 */
export async function getAllRMARequests() {
  try {
    const { data, error } = await supabase
      .from('rma_requests_full')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al obtener solicitudes:', error);
      return {
        success: false,
        error: error.message,
      };
    }

    // Transformar datos de Supabase a formato de la aplicación
    const requests: RMARequest[] = await Promise.all(
      data.map(async (row) => {
        // Obtener tracking updates
        const { data: trackingData } = await supabase
          .from('tracking_updates')
          .select(`
            *,
            users:created_by (
              id,
              name,
              email
            )
          `)
          .eq('rma_request_id', row.id)
          .order('created_at', { ascending: true });

        const trackingUpdates: TrackingUpdate[] =
          trackingData?.map((t) => ({
            id: t.id.toString(),
            description: t.description,
            createdAt: t.created_at,
            createdBy: t.users?.id || '',
            createdByName: t.users?.name || 'Usuario',
          })) || [];

        // Obtener multimedia
        const { data: mediaData, error: mediaError } = await supabase
          .from('rma_media')
          .select('*')
          .eq('rma_request_id', row.id);

        if (mediaError) {
          console.error('Error al cargar multimedia:', mediaError);
        }

        console.log(`Multimedia para solicitud ${row.id}:`, mediaData);

        // Función para normalizar URLs
        const normalizeUrl = (url: string): string => {
          if (!url) return url;
          
          // Si ya tiene protocolo (http:// o https://), devuélvela tal cual
          if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
          }
          
          // Si es una URL relativa, advertir en consola
          console.warn(`⚠️ URL relativa detectada: "${url}" - Necesitas una URL completa con https://`);
          
          // Retornar la URL tal cual (aparecerá como rota para que el usuario la vea)
          return url;
        };

        const images = mediaData?.filter((m) => m.media_type === 'image').map((m) => normalizeUrl(m.media_url)) || [];
        const videos = mediaData?.filter((m) => m.media_type === 'video').map((m) => normalizeUrl(m.media_url)) || [];

        console.log(`Solicitud ${row.id} - Imágenes:`, images, 'Videos:', videos);

        return {
          id: row.id.toString(),
          productName: row.product_name,
          serialNumber: row.serial_number,
          phoneNumber: row.customer_phone,
          description: row.description || '',
          branch: row.branch_name as any,
          images,
          videos,
          status: row.status as any,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          assignedTo: row.assigned_to_name ? 'assigned' : undefined,
          assignedToName: row.assigned_to_name,
          trackingUpdates,
          solution: row.solution_description
            ? {
                description: row.solution_description,
                resolvedBy: row.resolved_by_name || '',
                resolvedByName: row.resolved_by_name || '',
                resolvedAt: row.resolved_at,
              }
            : undefined,
          rejectionReason: row.rejection_reason,
        };
      })
    );

    return {
      success: true,
      requests,
    };
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    return {
      success: false,
      error: 'Error al obtener solicitudes',
    };
  }
}

/**
 * Crear nueva solicitud RMA
 */
export async function createRMARequest(
  productName: string,
  serialNumber: string,
  phoneNumber: string,
  description: string,
  branchName: string,
  images: string[] = [],
  videos: string[] = []
) {
  try {
    // Obtener branch_id
    const { data: branchData } = await supabase
      .from('branches')
      .select('id')
      .eq('name', branchName)
      .single();

    if (!branchData) {
      return {
        success: false,
        error: 'Sucursal no encontrada',
      };
    }

    // Insertar solicitud
    const { data: requestData, error: requestError } = await supabase
      .from('rma_requests')
      .insert([
        {
          product_name: productName,
          customer_phone: phoneNumber,
          serial_number: serialNumber,
          description,
          branch_id: branchData.id,
          status: 'activa',
        },
      ])
      .select()
      .single();

    if (requestError) {
      return {
        success: false,
        error: requestError.message,
      };
    }

    // Insertar multimedia si hay
    const mediaInserts = [
      ...images.map((url) => ({
        rma_request_id: requestData.id,
        media_type: 'image',
        media_url: url,
      })),
      ...videos.map((url) => ({
        rma_request_id: requestData.id,
        media_type: 'video',
        media_url: url,
      })),
    ];

    if (mediaInserts.length > 0) {
      await supabase.from('rma_media').insert(mediaInserts);
    }

    return {
      success: true,
      requestId: requestData.id,
    };
  } catch (error) {
    console.error('Error al crear solicitud:', error);
    return {
      success: false,
      error: 'Error al crear solicitud',
    };
  }
}

/**
 * Aceptar solicitud (cambiar a en_proceso)
 */
export async function acceptRequest(requestId: string, userId: string) {
  try {
    const { error } = await supabase
      .from('rma_requests')
      .update({
        status: 'en_proceso',
        assigned_to: userId,
      })
      .eq('id', requestId);

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Error al aceptar solicitud:', error);
    return {
      success: false,
      error: 'Error al aceptar solicitud',
    };
  }
}

/**
 * Rechazar solicitud
 */
export async function rejectRequest(requestId: string, userId: string, reason: string) {
  try {
    const { error } = await supabase
      .from('rma_requests')
      .update({
        status: 'rechazada',
        rejection_reason: reason,
        rejected_at: new Date().toISOString(),
        rejected_by: userId,
      })
      .eq('id', requestId);

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Error al rechazar solicitud:', error);
    return {
      success: false,
      error: 'Error al rechazar solicitud',
    };
  }
}

/**
 * Agregar actualización de seguimiento
 */
export async function addTrackingUpdate(requestId: string, userId: string, description: string) {
  try {
    const { error } = await supabase.from('tracking_updates').insert([
      {
        rma_request_id: requestId,
        description,
        created_by: userId,
      },
    ]);

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Error al agregar seguimiento:', error);
    return {
      success: false,
      error: 'Error al agregar seguimiento',
    };
  }
}

/**
 * Finalizar solicitud con solución
 */
export async function finalizeRequest(requestId: string, userId: string, solutionDescription: string) {
  try {
    // Actualizar estado a finalizada
    const { error: updateError } = await supabase
      .from('rma_requests')
      .update({
        status: 'finalizada',
      })
      .eq('id', requestId);

    if (updateError) {
      return {
        success: false,
        error: updateError.message,
      };
    }

    // Insertar solución
    const { error: solutionError } = await supabase.from('solutions').insert([
      {
        rma_request_id: requestId,
        description: solutionDescription,
        resolved_by: userId,
      },
    ]);

    if (solutionError) {
      return {
        success: false,
        error: solutionError.message,
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Error al finalizar solicitud:', error);
    return {
      success: false,
      error: 'Error al finalizar solicitud',
    };
  }
}

/**
 * Obtener lista de sucursales
 */
export async function getBranches() {
  try {
    const { data, error } = await supabase.from('branches').select('*').order('name');

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      branches: data,
    };
  } catch (error) {
    console.error('Error al obtener sucursales:', error);
    return {
      success: false,
      error: 'Error al obtener sucursales',
    };
  }
}
