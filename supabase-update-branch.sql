-- =====================================================
-- ACTUALIZACIÓN: Agregar campo branch a la tabla users
-- =====================================================

-- 1. Agregar columna branch a la tabla users
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS branch TEXT;

-- 2. Agregar constraint para validar que branch sea una de las sucursales válidas
ALTER TABLE users 
ADD CONSTRAINT valid_branch 
CHECK (branch IS NULL OR branch IN ('Antezana - Cochabamba', 'América - Cochabamba', 'Santa Cruz'));

-- 3. Actualizar usuarios existentes (ejemplo)
-- Asignar sucursales a los técnicos existentes

-- Técnico María García -> Antezana - Cochabamba
UPDATE users 
SET branch = 'Antezana - Cochabamba' 
WHERE email = 'maria.garcia@cyrexstore.com' AND role = 'tecnico';

-- Técnico Carlos López -> América - Cochabamba  
UPDATE users 
SET branch = 'América - Cochabamba' 
WHERE email = 'carlos.lopez@cyrexstore.com' AND role = 'tecnico';

-- Técnico Ana Martínez -> Santa Cruz
UPDATE users 
SET branch = 'Santa Cruz' 
WHERE email = 'ana.martinez@cyrexstore.com' AND role = 'tecnico';

-- 4. Los administradores NO tienen branch asignado (NULL)
UPDATE users 
SET branch = NULL 
WHERE role = 'admin';

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Ver todos los usuarios con sus sucursales
SELECT 
  id,
  name,
  email,
  role,
  branch,
  created_at
FROM users
ORDER BY role, name;

-- =====================================================
-- COMENTARIOS
-- =====================================================

-- IMPORTANTE:
-- - Los ADMINISTRADORES tienen branch = NULL (ven todas las sucursales)
-- - Los TÉCNICOS deben tener una sucursal asignada
-- - El constraint valid_branch asegura que solo se usen sucursales válidas
-- - Puedes agregar más técnicos con:
--   UPDATE users SET branch = 'Nombre Sucursal' WHERE email = 'email@ejemplo.com';
