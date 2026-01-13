-- =====================================================
-- ACTIVAR SUCURSALES EXISTENTES Y AGREGAR LOCATION
-- =====================================================

-- 1. Activar todas las sucursales que están inactivas
UPDATE branches 
SET active = true 
WHERE active = false OR active IS NULL;

-- 2. Agregar columna location si no existe
ALTER TABLE branches 
ADD COLUMN IF NOT EXISTS location TEXT;

-- 3. Actualizar location de sucursales existentes
UPDATE branches 
SET location = 'Cochabamba' 
WHERE name LIKE '%Cochabamba%' AND (location IS NULL OR location = '');

UPDATE branches 
SET location = 'Santa Cruz' 
WHERE name = 'Santa Cruz' AND (location IS NULL OR location = '');

-- 4. Para cualquier sucursal sin location, poner un valor por defecto
UPDATE branches 
SET location = 'La Paz' 
WHERE location IS NULL OR location = '';

-- 5. Crear constraint para validar departamentos de Bolivia
ALTER TABLE branches DROP CONSTRAINT IF EXISTS valid_location;
ALTER TABLE branches 
ADD CONSTRAINT valid_location 
CHECK (location IN (
  'La Paz',
  'Cochabamba',
  'Santa Cruz',
  'Oruro',
  'Potosí',
  'Chuquisaca',
  'Tarija',
  'Beni',
  'Pando'
));

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Ver todas las sucursales
SELECT 
  id,
  name,
  location,
  active,
  created_at
FROM branches
ORDER BY location, name;

-- =====================================================
-- RESULTADO ESPERADO
-- =====================================================
-- Todas las sucursales deben estar:
-- - active = true
-- - location = departamento válido
