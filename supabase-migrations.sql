-- SCRIPT COMPLETO PARA ACTUALIZAR LA BASE DE DATOS DE RMA CYREX
-- Ejecuta este script en tu Supabase SQL Editor

-- ============================================
-- 1. TABLA DE SUCURSALES (ya existe, la mejoramos)
-- ============================================
DROP TABLE IF EXISTS branches CASCADE;

CREATE TABLE branches (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name text NOT NULL,
  location text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Insertar las 3 sucursales
INSERT INTO branches (name, location) VALUES 
  ('Antezana - Cochabamba', 'Cochabamba'),
  ('América - Cochabamba', 'Cochabamba'),
  ('Santa Cruz', 'Santa Cruz');

-- ============================================
-- 2. TABLA DE USUARIOS (TRABAJADORES)
-- ============================================
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  password_hash text NOT NULL,
  role text CHECK (role IN ('admin', 'tecnico')) NOT NULL DEFAULT 'tecnico',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Crear índice para búsquedas rápidas por email
DROP INDEX IF EXISTS idx_users_email;
CREATE INDEX idx_users_email ON users(email);

-- Insertar usuarios de prueba (las contraseñas deberían estar hasheadas en producción)
-- Para desarrollo: admin123 y tecnico123
INSERT INTO users (email, name, password_hash, role) VALUES 
  ('admin@cyrex.com', 'Juan Pérez', 'admin123', 'admin'),
  ('tecnico@cyrex.com', 'María García', 'tecnico123', 'tecnico')
ON CONFLICT (email) DO NOTHING;

-- ============================================
-- 3. TABLA DE SOLICITUDES RMA (actualizada)
-- ============================================
DROP TABLE IF EXISTS rma_requests CASCADE;

CREATE TABLE rma_requests (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  product_name text NOT NULL,
  customer_phone text NOT NULL,
  serial_number text NOT NULL,
  description text,
  branch_id bigint REFERENCES branches(id) ON DELETE SET NULL,
  status text CHECK (status IN ('activa', 'en_proceso', 'finalizada', 'rechazada')) NOT NULL DEFAULT 'activa',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Asignación de trabajador
  assigned_to uuid REFERENCES users(id) ON DELETE SET NULL,
  
  -- Para solicitudes rechazadas
  rejection_reason text,
  rejected_at timestamp with time zone,
  rejected_by uuid REFERENCES users(id) ON DELETE SET NULL
);

-- Índices para mejorar el rendimiento
DROP INDEX IF EXISTS idx_rma_requests_status;
DROP INDEX IF EXISTS idx_rma_requests_branch;
DROP INDEX IF EXISTS idx_rma_requests_assigned_to;
DROP INDEX IF EXISTS idx_rma_requests_created_at;
CREATE INDEX idx_rma_requests_status ON rma_requests(status);
CREATE INDEX idx_rma_requests_branch ON rma_requests(branch_id);
CREATE INDEX idx_rma_requests_assigned_to ON rma_requests(assigned_to);
CREATE INDEX idx_rma_requests_created_at ON rma_requests(created_at DESC);

-- ============================================
-- 4. TABLA DE MULTIMEDIA
-- ============================================
DROP TABLE IF EXISTS rma_media CASCADE;

CREATE TABLE rma_media (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  rma_request_id bigint REFERENCES rma_requests(id) ON DELETE CASCADE NOT NULL,
  media_type text CHECK (media_type IN ('image', 'video')) NOT NULL,
  media_url text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Índice para buscar medios por solicitud
DROP INDEX IF EXISTS idx_rma_media_request;
CREATE INDEX idx_rma_media_request ON rma_media(rma_request_id);

-- ============================================
-- 5. TABLA DE ACTUALIZACIONES DE SEGUIMIENTO
-- ============================================
DROP TABLE IF EXISTS tracking_updates CASCADE;

CREATE TABLE tracking_updates (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  rma_request_id bigint REFERENCES rma_requests(id) ON DELETE CASCADE NOT NULL,
  description text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  created_by uuid REFERENCES users(id) ON DELETE SET NULL NOT NULL
);

-- Índice para buscar actualizaciones por solicitud
DROP INDEX IF EXISTS idx_tracking_updates_request;
DROP INDEX IF EXISTS idx_tracking_updates_created_at;
CREATE INDEX idx_tracking_updates_request ON tracking_updates(rma_request_id);
CREATE INDEX idx_tracking_updates_created_at ON tracking_updates(created_at DESC);

-- ============================================
-- 6. TABLA DE SOLUCIONES (para solicitudes finalizadas)
-- ============================================
DROP TABLE IF EXISTS solutions CASCADE;

CREATE TABLE solutions (
  id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  rma_request_id bigint UNIQUE REFERENCES rma_requests(id) ON DELETE CASCADE NOT NULL,
  description text NOT NULL,
  resolved_by uuid REFERENCES users(id) ON DELETE SET NULL NOT NULL,
  resolved_at timestamp with time zone DEFAULT now()
);

-- Índice para buscar solución por solicitud
DROP INDEX IF EXISTS idx_solutions_request;
CREATE INDEX idx_solutions_request ON solutions(rma_request_id);

-- ============================================
-- 7. FUNCIONES AUTOMÁTICAS (Triggers)
-- ============================================

-- Función para actualizar el campo updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para actualizar updated_at en rma_requests
DROP TRIGGER IF EXISTS update_rma_requests_updated_at ON rma_requests;
CREATE TRIGGER update_rma_requests_updated_at
    BEFORE UPDATE ON rma_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para actualizar updated_at en users
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 8. POLÍTICAS DE SEGURIDAD (Row Level Security)
-- ============================================

-- Habilitar RLS en todas las tablas (con políticas permisivas para autenticación custom)
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE rma_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE rma_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracking_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE solutions ENABLE ROW LEVEL SECURITY;

-- NOTA: Usamos autenticación custom (no Supabase Auth), por eso permitimos todo acceso
-- La seguridad se maneja en la capa de aplicación

DROP POLICY IF EXISTS "Acceso total branches" ON branches;
CREATE POLICY "Acceso total branches" ON branches FOR ALL USING (true);

DROP POLICY IF EXISTS "Acceso total users" ON users;
CREATE POLICY "Acceso total users" ON users FOR ALL USING (true);

DROP POLICY IF EXISTS "Acceso total rma_requests" ON rma_requests;
CREATE POLICY "Acceso total rma_requests" ON rma_requests FOR ALL USING (true);

DROP POLICY IF EXISTS "Acceso total rma_media" ON rma_media;
CREATE POLICY "Acceso total rma_media" ON rma_media FOR ALL USING (true);

DROP POLICY IF EXISTS "Acceso total tracking_updates" ON tracking_updates;
CREATE POLICY "Acceso total tracking_updates" ON tracking_updates FOR ALL USING (true);

DROP POLICY IF EXISTS "Acceso total solutions" ON solutions;
CREATE POLICY "Acceso total solutions" ON solutions FOR ALL USING (true);

-- ============================================
-- 9. VISTAS ÚTILES
-- ============================================

-- Vista completa de solicitudes con información relacionada
CREATE OR REPLACE VIEW rma_requests_full AS
SELECT 
  r.id,
  r.product_name,
  r.customer_phone,
  r.serial_number,
  r.description,
  r.status,
  r.created_at,
  r.updated_at,
  r.rejection_reason,
  r.rejected_at,
  
  -- Información de la sucursal
  b.name as branch_name,
  b.location as branch_location,
  
  -- Información del trabajador asignado
  u.name as assigned_to_name,
  u.email as assigned_to_email,
  
  -- Información del que rechazó (si aplica)
  ur.name as rejected_by_name,
  
  -- Conteo de multimedia
  (SELECT COUNT(*) FROM rma_media WHERE rma_request_id = r.id AND media_type = 'image') as images_count,
  (SELECT COUNT(*) FROM rma_media WHERE rma_request_id = r.id AND media_type = 'video') as videos_count,
  
  -- Información de solución (si está finalizada)
  s.description as solution_description,
  s.resolved_at as resolved_at,
  us.name as resolved_by_name
  
FROM rma_requests r
LEFT JOIN branches b ON r.branch_id = b.id
LEFT JOIN users u ON r.assigned_to = u.id
LEFT JOIN users ur ON r.rejected_by = ur.id
LEFT JOIN solutions s ON r.id = s.rma_request_id
LEFT JOIN users us ON s.resolved_by = us.id;

-- ============================================
-- 10. DATOS DE PRUEBA (Opcional)
-- ============================================

-- Insertar algunas solicitudes de prueba
DO $$
DECLARE
  branch1_id bigint;
  branch2_id bigint;
  branch3_id bigint;
  user1_id uuid;
  user2_id uuid;
  request1_id bigint;
  request2_id bigint;
  request3_id bigint;
BEGIN
  -- Obtener IDs de sucursales
  SELECT id INTO branch1_id FROM branches WHERE name = 'Antezana - Cochabamba';
  SELECT id INTO branch2_id FROM branches WHERE name = 'América - Cochabamba';
  SELECT id INTO branch3_id FROM branches WHERE name = 'Santa Cruz';
  
  -- Obtener IDs de usuarios
  SELECT id INTO user1_id FROM users WHERE email = 'admin@cyrex.com';
  SELECT id INTO user2_id FROM users WHERE email = 'tecnico@cyrex.com';
  
  -- Solicitud 1: Nueva (activa)
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status)
  VALUES ('Laptop HP Pavilion 15', '+591 12345678', 'SN001234567', 'La pantalla del laptop tiene píxeles muertos en la esquina superior derecha.', branch1_id, 'activa')
  RETURNING id INTO request1_id;
  
  -- Solicitud 2: En proceso
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to)
  VALUES ('Mouse Logitech MX Master 3', '+591 77788899', 'SN555444333', 'El mouse inalámbrico pierde conexión constantemente.', branch3_id, 'en_proceso', user1_id)
  RETURNING id INTO request2_id;
  
  -- Agregar seguimiento a la solicitud 2
  INSERT INTO tracking_updates (rma_request_id, description, created_by)
  VALUES 
    (request2_id, 'Producto recibido en taller técnico', user1_id),
    (request2_id, 'Enviado a mantenimiento preventivo', user1_id);
  
  -- Solicitud 3: Finalizada
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to)
  VALUES ('Monitor LG UltraWide 29"', '+591 70123456', 'SN999888777', 'Monitor con líneas horizontales en la pantalla.', branch2_id, 'finalizada', user1_id)
  RETURNING id INTO request3_id;
  
  -- Agregar seguimiento a la solicitud 3
  INSERT INTO tracking_updates (rma_request_id, description, created_by)
  VALUES 
    (request3_id, 'Producto recibido y evaluado', user1_id),
    (request3_id, 'Enviado a proveedor para reemplazo', user1_id);
  
  -- Agregar solución a la solicitud 3
  INSERT INTO solutions (rma_request_id, description, resolved_by)
  VALUES (request3_id, 'Se realizó el reemplazo completo del monitor por uno nuevo. Producto defectuoso desde fábrica cubierto por garantía.', user1_id);
  
END $$;

-- ============================================
-- SCRIPT COMPLETADO
-- ============================================
-- Ahora tu base de datos está lista para el sistema RMA completo!
