export type RequestStatus = 'activa' | 'en_proceso' | 'finalizada' | 'rechazada';

export type UserRole = 'admin' | 'tecnico';
export type TabType = 'activa' | 'en_proceso' | 'finalizada' | 'rechazada';
export type Branch = 'Antezana - Cochabamba' | 'América - Cochabamba' | 'Santa Cruz';

// Interfaz para la tabla de sucursales
export interface BranchData {
  id: string;
  name: string;
  location: string; // Departamento de Bolivia
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branch?: string; // Nombre de la sucursal (referencia a branches.name)
}

export interface TrackingUpdate {
  id: string;
  description: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}

export interface Solution {
  description: string;
  resolvedBy: string;
  resolvedByName: string;
  resolvedAt: string;
}

export interface RMARequest {
  id: string;
  productName: string;
  serialNumber: string;
  phoneNumber: string;
  description: string;
  branch: Branch;
  images: string[];
  videos: string[];
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string; // User ID del trabajador asignado
  assignedToName?: string; // Nombre del trabajador
  trackingUpdates: TrackingUpdate[]; // Actualizaciones de seguimiento
  solution?: Solution; // Solución cuando se finaliza
  rejectionReason?: string; // Razón de rechazo si aplica
  rejectedBy?: string; // User ID de quien rechazó
  rejectedByName?: string; // Nombre de quien rechazó
  rejectedAt?: string; // Fecha de rechazo
}
