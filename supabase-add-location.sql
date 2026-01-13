-- =====================================================
-- ACTUALIZAR TABLA DE SUCURSALES CON UBICACIÓN
-- =====================================================

-- 1. Agregar columna location si no existe
ALTER TABLE branches 
ADD COLUMN IF NOT EXISTS location TEXT;

-- 2. Actualizar sucursales existentes con ubicación
UPDATE branches SET location = 'Cochabamba' WHERE name LIKE '%Cochabamba%';
UPDATE branches SET location = 'Santa Cruz' WHERE name = 'Santa Cruz';

-- 3. Crear constraint para validar departamentos de Bolivia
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

-- Ver todas las sucursales con ubicación
SELECT 
  id,
  name,
  location,
  active,
  created_at
FROM branches
ORDER BY location, name;

-- =====================================================
-- COMENTARIOS
-- =====================================================

-- DEPARTAMENTOS DE BOLIVIA:
-- 1. La Paz
-- 2. Cochabamba
-- 3. Santa Cruz
-- 4. Oruro
-- 5. Potosí
-- 6. Chuquisaca
-- 7. Tarija
-- 8. Beni
-- 9. Pando
--
-- EJEMPLO DE USO:
-- INSERT INTO branches (name, location) 
-- VALUES ('Sucursal Central', 'La Paz');
