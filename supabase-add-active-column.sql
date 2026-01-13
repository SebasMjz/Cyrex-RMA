-- =====================================================
-- AGREGAR COLUMNA ACTIVE A BRANCHES
-- =====================================================

-- 1. Agregar columna active (por defecto true)
ALTER TABLE branches 
ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT true;

-- 2. Activar todas las sucursales existentes
UPDATE branches 
SET active = true;

-- 3. Crear índice para mejorar performance
CREATE INDEX IF NOT EXISTS idx_branches_active ON branches(active);

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Ver todas las sucursales con su estado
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
-- Todas las sucursales deben tener active = true
