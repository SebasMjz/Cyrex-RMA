# Sistema RMA Cyrex - Instrucciones de Actualización

## 📋 Resumen de Cambios

Este documento contiene las instrucciones para actualizar tu base de datos de Supabase con las nuevas funcionalidades del sistema RMA.

---

## 🗄️ Actualización de Base de Datos

### Paso 1: Ejecutar el SQL en Supabase

1. Abre tu proyecto en **Supabase Dashboard**
2. Ve a **SQL Editor** (en el menú lateral)
3. Crea una nueva query
4. Copia y pega el contenido del archivo `supabase-update-branch.sql`
5. Ejecuta el script (botón "Run" o Ctrl+Enter)

### Paso 2: Verificar la Actualización

Ejecuta esta query para verificar que todo se actualizó correctamente:

```sql
SELECT 
  id,
  name,
  email,
  role,
  branch,
  created_at
FROM users
ORDER BY role, name;
```

Deberías ver:
- **Administradores**: `branch = NULL`
- **Técnicos**: `branch = 'Nombre de Sucursal'`

---

## 🎯 Nuevas Funcionalidades

### 1. **Sistema de Permisos por Sucursal**

#### Para Administradores:
- ✅ Ven TODAS las solicitudes de TODAS las sucursales
- ✅ Nuevo filtro dropdown para filtrar por sucursal específica
- ✅ Opción "Todas las sucursales" para ver todo

#### Para Técnicos:
- ✅ Solo ven solicitudes de SU sucursal asignada
- ✅ También ven solicitudes asignadas a ellos (aunque sean de otra sucursal)
- ✅ Indicador visual: "Viendo solicitudes de: [Sucursal]"

### 2. **Filtro de Sucursal para Admins**

Los administradores ahora tienen un dropdown al lado de la barra de búsqueda con opciones:
- Todas las sucursales
- Antezana - Cochabamba
- América - Cochabamba
- Santa Cruz

### 3. **Mensajes de WhatsApp Mejorados**

Todos los mensajes ahora son limpios, sin emojis problemáticos, con formato profesional:

```
Hola! Tu solicitud RMA ha sido aceptada.

PRODUCTO: [nombre]
SERIAL: [número]

Ya puedes pasar a dejar tu producto en la sucursal [nombre] donde realizaste la compra.

Cualquier duda, estamos para ayudarte.

Cyrex Store - Sistema RMA
```

---

## 👥 Asignar Sucursales a Técnicos

### Opción 1: Desde Supabase Dashboard

1. Ve a **Table Editor** → **users**
2. Encuentra al técnico
3. Edita el campo `branch`
4. Selecciona una de las sucursales válidas:
   - `Antezana - Cochabamba`
   - `América - Cochabamba`
   - `Santa Cruz`

### Opción 2: Con SQL

```sql
-- Asignar sucursal a un técnico específico
UPDATE users 
SET branch = 'Antezana - Cochabamba' 
WHERE email = 'tecnico@ejemplo.com' AND role = 'tecnico';
```

### ⚠️ IMPORTANTE:
- Los **administradores** NO deben tener sucursal asignada (branch = NULL)
- Los **técnicos** DEBEN tener una sucursal asignada
- Solo se permiten las 3 sucursales definidas en el constraint

---

## 🔍 Búsqueda Mejorada

El buscador ahora busca en:
- ✅ Número de serie
- ✅ Teléfono
- ✅ Descripción del problema
- ✅ Sucursal
- ✅ **NUEVO**: Nombre del producto

---

## 📊 Estructura de Datos

### Tabla: `users`

```typescript
{
  id: string
  name: string
  email: string
  role: 'admin' | 'tecnico'
  branch?: string  // NUEVO CAMPO
  created_at: timestamp
}
```

### Valores válidos para `branch`:
- `NULL` (solo para admins)
- `'Antezana - Cochabamba'`
- `'América - Cochabamba'`
- `'Santa Cruz'`

---

## 🧪 Pruebas Recomendadas

### 1. Probar como Admin:
- [ ] Iniciar sesión como admin
- [ ] Verificar que se ven todas las solicitudes
- [ ] Probar el filtro de sucursal
- [ ] Verificar que "Todas las sucursales" muestra todo

### 2. Probar como Técnico:
- [ ] Iniciar sesión como técnico
- [ ] Verificar que solo se ven solicitudes de su sucursal
- [ ] Aceptar una solicitud y verificar que sigue viéndola
- [ ] Verificar el indicador "Viendo solicitudes de: [Sucursal]"

### 3. Probar WhatsApp:
- [ ] Solicitud en proceso → Mensaje de aceptación
- [ ] Solicitud finalizada → Mensaje con solución
- [ ] Solicitud rechazada → Mensaje con motivo

---

## 🆘 Solución de Problemas

### Problema: "Los técnicos no ven ninguna solicitud"
**Solución**: Verificar que tienen una sucursal asignada:
```sql
SELECT name, email, branch FROM users WHERE role = 'tecnico';
```

### Problema: "El filtro de sucursal no aparece"
**Solución**: Solo aparece para administradores. Verificar el rol:
```sql
SELECT name, email, role FROM users WHERE email = 'tu-email@ejemplo.com';
```

### Problema: "Error al asignar sucursal"
**Solución**: Verificar que el nombre de la sucursal sea exactamente uno de los valores válidos (respetando mayúsculas y espacios).

---

## 📝 Notas Adicionales

- El filtro por sucursal se aplica AUTOMÁTICAMENTE para técnicos
- Los admins pueden cambiar el filtro cuando quieran
- El filtro se combina con la búsqueda de texto
- Las solicitudes asignadas a un técnico siempre son visibles para él, sin importar la sucursal

---

## ✅ Checklist de Implementación

- [ ] Ejecutar `supabase-update-branch.sql` en Supabase
- [ ] Verificar que la columna `branch` se creó correctamente
- [ ] Asignar sucursales a todos los técnicos
- [ ] Verificar que los admins tienen `branch = NULL`
- [ ] Probar el filtro de sucursal como admin
- [ ] Probar la restricción de vista como técnico
- [ ] Probar los mensajes de WhatsApp
- [ ] Verificar la búsqueda mejorada

---

¡Listo! Tu sistema RMA ahora tiene control de permisos por sucursal. 🎉
