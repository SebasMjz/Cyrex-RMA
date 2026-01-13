-- =====================================================
-- CREAR TABLA DE SUCURSALES (SIMPLIFICADA)
-- =====================================================

-- 1. Crear tabla de sucursales (solo nombre)
CREATE TABLE IF NOT EXISTS branches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Insertar sucursales iniciales
INSERT INTO branches (name) VALUES
  ('Antezana - Cochabamba'),
  ('América - Cochabamba'),
  ('Santa Cruz')
ON CONFLICT (name) DO NOTHING;

-- 3. Eliminar el constraint anterior de users.branch (si existe)
ALTER TABLE users DROP CONSTRAINT IF EXISTS valid_branch;

-- 4. Crear índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_users_branch ON users(branch);
CREATE INDEX IF NOT EXISTS idx_branches_name ON branches(name);
CREATE INDEX IF NOT EXISTS idx_branches_active ON branches(active);

-- 5. Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 6. Trigger para actualizar updated_at en branches
DROP TRIGGER IF EXISTS update_branches_updated_at ON branches;
CREATE TRIGGER update_branches_updated_at
  BEFORE UPDATE ON branches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Ver todas las sucursales
SELECT 
  id,
  name,
  active,
  created_at
FROM branches
ORDER BY name;

-- Ver usuarios con sus sucursales
SELECT 
  u.id,
  u.name,
  u.email,
  u.role,
  u.branch,
  b.active as branch_active
FROM users u
LEFT JOIN branches b ON u.branch = b.name
ORDER BY u.role, u.name;

-- =====================================================
-- COMENTARIOS
-- =====================================================

-- IMPORTANTE:
-- - Tabla simplificada: solo ID, nombre, activo y timestamps
-- - Las sucursales se identifican solo por su nombre
-- - Se puede activar/desactivar sucursales con el campo 'active'
-- - El campo updated_at se actualiza automáticamente
-- 
-- EJEMPLOS DE USO:
--
-- Agregar nueva sucursal:
-- INSERT INTO branches (name) VALUES ('Nueva Sucursal');
--
-- Desactivar sucursal:
-- UPDATE branches SET active = false WHERE name = 'Nombre Sucursal';
--
-- Eliminar sucursal (solo si no tiene usuarios ni solicitudes):
-- DELETE FROM branches WHERE name = 'Nombre Sucursal';
