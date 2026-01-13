-- ========================================
-- SCRIPT PARA INSERTAR DATOS DE PRUEBA
-- Ejecuta este script DESPUÉS del supabase-migrations.sql
-- ========================================

-- Primero, limpiar datos de prueba existentes (opcional)
-- DELETE FROM tracking_updates;
-- DELETE FROM solutions;
-- DELETE FROM rma_media;
-- DELETE FROM rma_requests;

-- Variables para IDs
DO $$
DECLARE
  branch1_id bigint;
  branch2_id bigint;
  branch3_id bigint;
  admin_id uuid;
  tecnico_id uuid;
  req_id bigint;
BEGIN
  -- Obtener IDs de sucursales
  SELECT id INTO branch1_id FROM branches WHERE name = 'Antezana - Cochabamba';
  SELECT id INTO branch2_id FROM branches WHERE name = 'América - Cochabamba';
  SELECT id INTO branch3_id FROM branches WHERE name = 'Santa Cruz';
  
  -- Obtener IDs de usuarios
  SELECT id INTO admin_id FROM users WHERE email = 'admin@cyrex.com';
  SELECT id INTO tecnico_id FROM users WHERE email = 'tecnico@cyrex.com';
  
  -- ==========================================
  -- SOLICITUDES ACTIVAS (5 solicitudes nuevas)
  -- ==========================================
  
  -- Solicitud 1: Laptop con pantalla defectuosa
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, created_at)
  VALUES (
    'Laptop HP Pavilion 15',
    '+591 77123456',
    'SN001HP2024',
    'La pantalla del laptop tiene píxeles muertos en la esquina superior derecha. El problema apareció después de 2 meses de uso normal.',
    branch1_id,
    'activa',
    NOW() - INTERVAL '2 hours'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=1'),
    (req_id, 'image', 'https://picsum.photos/800/600?random=2'),
    (req_id, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4');
  
  -- Solicitud 2: Teclado con teclas que no responden
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, created_at)
  VALUES (
    'Teclado Mecánico Redragon K552',
    '+591 69887766',
    'SN002RD2024',
    'Varias teclas del teclado no responden correctamente. Las teclas W, A, S, D tienen problemas intermitentes.',
    branch2_id,
    'activa',
    NOW() - INTERVAL '5 hours'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=3');
  
  -- Solicitud 3: Mouse con problemas de conexión
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, created_at)
  VALUES (
    'Mouse Logitech G502 Hero',
    '+591 72334455',
    'SN003LG2024',
    'El mouse pierde conexión constantemente. Ya cambié las baterías pero el problema persiste.',
    branch3_id,
    'activa',
    NOW() - INTERVAL '1 day'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=4'),
    (req_id, 'image', 'https://picsum.photos/800/600?random=5');
  
  -- Solicitud 4: Auriculares con audio distorsionado
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, created_at)
  VALUES (
    'Auriculares HyperX Cloud II',
    '+591 76554433',
    'SN004HX2024',
    'El auricular izquierdo tiene audio distorsionado y se escucha estática constantemente. El derecho funciona bien.',
    branch1_id,
    'activa',
    NOW() - INTERVAL '3 hours'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=6');
  
  -- Solicitud 5: SSD con problemas de velocidad
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, created_at)
  VALUES (
    'SSD Kingston NV2 500GB',
    '+591 70998877',
    'SN005KG2024',
    'El SSD tiene velocidades muy por debajo de lo prometido. Lecturas de 300MB/s cuando debería ser 3500MB/s.',
    branch2_id,
    'activa',
    NOW() - INTERVAL '6 hours'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=7'),
    (req_id, 'image', 'https://picsum.photos/800/600?random=8');
  
  -- ==========================================
  -- SOLICITUDES EN PROCESO (4 solicitudes)
  -- ==========================================
  
  -- Solicitud 6: Monitor con líneas
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to, created_at)
  VALUES (
    'Monitor LG UltraWide 29"',
    '+591 75443322',
    'SN006LG2024',
    'Monitor muestra líneas verticales verdes en el lado izquierdo de la pantalla. Problema permanente.',
    branch3_id,
    'en_proceso',
    admin_id,
    NOW() - INTERVAL '2 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=9'),
    (req_id, 'video', 'https://www.w3schools.com/html/movie.mp4');
  
  INSERT INTO tracking_updates (rma_request_id, description, created_by, created_at)
  VALUES 
    (req_id, 'Producto recibido en taller técnico para evaluación', admin_id, NOW() - INTERVAL '1 day 20 hours'),
    (req_id, 'Confirmado defecto de fábrica. Se procederá con reemplazo', admin_id, NOW() - INTERVAL '1 day 10 hours');
  
  -- Solicitud 7: Placa madre con fallas
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to, created_at)
  VALUES (
    'Motherboard ASUS ROG Strix B550',
    '+591 71223344',
    'SN007AS2024',
    'La placa madre no da video. Ya se probó con diferentes GPUs y cables. Los LEDs de debug no encienden.',
    branch1_id,
    'en_proceso',
    tecnico_id,
    NOW() - INTERVAL '3 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=10'),
    (req_id, 'image', 'https://picsum.photos/800/600?random=11');
  
  INSERT INTO tracking_updates (rma_request_id, description, created_by, created_at)
  VALUES 
    (req_id, 'Producto recibido. Iniciando diagnóstico', tecnico_id, NOW() - INTERVAL '2 days 18 hours'),
    (req_id, 'Confirmado problema en chipset. Contactando con proveedor', tecnico_id, NOW() - INTERVAL '2 days 6 hours'),
    (req_id, 'Proveedor autoriza RMA. Preparando envío', tecnico_id, NOW() - INTERVAL '1 day 12 hours');
  
  -- Solicitud 8: Webcam que no enciende
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to, created_at)
  VALUES (
    'Webcam Logitech C920',
    '+591 73665544',
    'SN008LG2024',
    'La cámara web no enciende. La luz indicadora permanece apagada y la PC no la detecta.',
    branch2_id,
    'en_proceso',
    admin_id,
    NOW() - INTERVAL '1 day'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=12');
  
  INSERT INTO tracking_updates (rma_request_id, description, created_by, created_at)
  VALUES 
    (req_id, 'Webcam recibida. Cable USB dañado detectado', admin_id, NOW() - INTERVAL '18 hours'),
    (req_id, 'Reemplazo de cable en proceso', admin_id, NOW() - INTERVAL '8 hours');
  
  -- Solicitud 9: Fuente de poder con ruidos
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to, created_at)
  VALUES (
    'Fuente EVGA 650W 80+ Gold',
    '+591 79112233',
    'SN009EV2024',
    'La fuente de poder hace ruidos extraños (chirridos) al estar bajo carga. También se calienta excesivamente.',
    branch3_id,
    'en_proceso',
    tecnico_id,
    NOW() - INTERVAL '4 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4');
  
  INSERT INTO tracking_updates (rma_request_id, description, created_by, created_at)
  VALUES 
    (req_id, 'PSU recibida para pruebas', tecnico_id, NOW() - INTERVAL '3 days 20 hours'),
    (req_id, 'Confirmado capacitor defectuoso. RMA aprobado', tecnico_id, NOW() - INTERVAL '3 days 8 hours'),
    (req_id, 'Esperando stock para reemplazo', tecnico_id, NOW() - INTERVAL '2 days');
  
  -- ==========================================
  -- SOLICITUDES FINALIZADAS (4 solicitudes)
  -- ==========================================
  
  -- Solicitud 10: Mouse reemplazado
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to, created_at)
  VALUES (
    'Mouse Razer DeathAdder V2',
    '+591 74556677',
    'SN010RZ2024',
    'Click izquierdo del mouse hace doble click involuntariamente.',
    branch1_id,
    'finalizada',
    admin_id,
    NOW() - INTERVAL '7 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=13');
  
  INSERT INTO tracking_updates (rma_request_id, description, created_by, created_at)
  VALUES 
    (req_id, 'Mouse recibido. Confirmado problema de micro-switch', admin_id, NOW() - INTERVAL '6 days'),
    (req_id, 'Reemplazo autorizado por garantía', admin_id, NOW() - INTERVAL '5 days 12 hours'),
    (req_id, 'Nuevo mouse entregado al cliente', admin_id, NOW() - INTERVAL '5 days');
  
  INSERT INTO solutions (rma_request_id, description, resolved_by, resolved_at)
  VALUES (
    req_id,
    'Se realizó el reemplazo completo del mouse por uno nuevo. Problema de micro-switch defectuoso desde fábrica, cubierto por garantía.',
    admin_id,
    NOW() - INTERVAL '5 days'
  );
  
  -- Solicitud 11: RAM reparada
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to, created_at)
  VALUES (
    'RAM Corsair Vengeance 16GB 3200MHz',
    '+591 72889900',
    'SN011CR2024',
    'Memoria RAM causa pantallazos azules y no pasa memtest86.',
    branch2_id,
    'finalizada',
    tecnico_id,
    NOW() - INTERVAL '10 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=14'),
    (req_id, 'image', 'https://picsum.photos/800/600?random=15');
  
  INSERT INTO tracking_updates (rma_request_id, description, created_by, created_at)
  VALUES 
    (req_id, 'RAM recibida para testing', tecnico_id, NOW() - INTERVAL '9 days'),
    (req_id, 'Múltiples errores detectados en memtest. Módulo defectuoso', tecnico_id, NOW() - INTERVAL '8 days 12 hours'),
    (req_id, 'Reemplazo aprobado. Módulo nuevo en camino', tecnico_id, NOW() - INTERVAL '7 days 6 hours');
  
  INSERT INTO solutions (rma_request_id, description, resolved_by, resolved_at)
  VALUES (
    req_id,
    'Módulo de RAM reemplazado por uno nuevo. Se realizaron pruebas exhaustivas y el nuevo módulo pasa todos los tests. Cliente notificado.',
    tecnico_id,
    NOW() - INTERVAL '7 days'
  );
  
  -- Solicitud 12: Tarjeta gráfica reparada
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to, created_at)
  VALUES (
    'GPU NVIDIA RTX 3060 Ti',
    '+591 71445566',
    'SN012NV2024',
    'La tarjeta gráfica presenta artefactos visuales y crashea en juegos.',
    branch3_id,
    'finalizada',
    admin_id,
    NOW() - INTERVAL '15 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=16'),
    (req_id, 'video', 'https://www.w3schools.com/html/movie.mp4');
  
  INSERT INTO tracking_updates (rma_request_id, description, created_by, created_at)
  VALUES 
    (req_id, 'GPU recibida. Iniciando pruebas de stress', admin_id, NOW() - INTERVAL '14 days'),
    (req_id, 'Artefactos confirmados. Problema de VRAM', admin_id, NOW() - INTERVAL '13 days'),
    (req_id, 'GPU enviada a centro de reparación autorizado', admin_id, NOW() - INTERVAL '12 days'),
    (req_id, 'GPU reparada. VRAM reemplazada', admin_id, NOW() - INTERVAL '11 days 12 hours');
  
  INSERT INTO solutions (rma_request_id, description, resolved_by, resolved_at)
  VALUES (
    req_id,
    'Tarjeta gráfica reparada exitosamente. Se reemplazaron módulos de VRAM defectuosos. GPU probada durante 48 horas bajo stress sin problemas. Cliente satisfecho.',
    admin_id,
    NOW() - INTERVAL '11 days'
  );
  
  -- Solicitud 13: Disco duro reemplazado
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, assigned_to, created_at)
  VALUES (
    'HDD Seagate Barracuda 2TB',
    '+591 70334455',
    'SN013SG2024',
    'Disco duro hace ruidos de clicking y no es detectado por el sistema.',
    branch1_id,
    'finalizada',
    tecnico_id,
    NOW() - INTERVAL '12 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'video', 'https://www.w3schools.com/html/mov_bbb.mp4');
  
  INSERT INTO tracking_updates (rma_request_id, description, created_by, created_at)
  VALUES 
    (req_id, 'HDD recibido. Ruido de cabezal confirmado', tecnico_id, NOW() - INTERVAL '11 days'),
    (req_id, 'Falla mecánica irreparable. Se procede con reemplazo', tecnico_id, NOW() - INTERVAL '10 days 18 hours'),
    (req_id, 'Nuevo HDD entregado. Datos no recuperables', tecnico_id, NOW() - INTERVAL '10 days 12 hours');
  
  INSERT INTO solutions (rma_request_id, description, resolved_by, resolved_at)
  VALUES (
    req_id,
    'Disco duro reemplazado por unidad nueva. Falla mecánica del cabezal. Desafortunadamente los datos no pudieron ser recuperados. Cliente informado sobre importancia de backups.',
    tecnico_id,
    NOW() - INTERVAL '10 days'
  );
  
  -- ==========================================
  -- SOLICITUDES RECHAZADAS (2 solicitudes)
  -- ==========================================
  
  -- Solicitud 14: Producto sin defecto
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, rejection_reason, rejected_at, rejected_by, created_at)
  VALUES (
    'Teclado Logitech K120',
    '+591 76998877',
    'SN014LG2024',
    'El teclado no funciona cuando lo conecto a mi laptop.',
    branch2_id,
    'rechazada',
    'Producto sin defecto. Se verificó que el puerto USB de la laptop del cliente está dañado. El teclado funciona correctamente en otras computadoras. No aplica garantía.',
    NOW() - INTERVAL '3 days',
    admin_id,
    NOW() - INTERVAL '4 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=17');
  
  -- Solicitud 15: Daño físico evidente
  INSERT INTO rma_requests (product_name, customer_phone, serial_number, description, branch_id, status, rejection_reason, rejected_at, rejected_by, created_at)
  VALUES (
    'Laptop Acer Aspire 5',
    '+591 73221100',
    'SN015AC2024',
    'La laptop no enciende desde ayer.',
    branch3_id,
    'rechazada',
    'Producto presenta daño físico evidente (líquido derramado en el teclado). Se observan signos de corrosión en componentes internos. Garantía no cubre daños por líquidos. RMA rechazado.',
    NOW() - INTERVAL '2 days',
    tecnico_id,
    NOW() - INTERVAL '3 days'
  ) RETURNING id INTO req_id;
  
  INSERT INTO rma_media (rma_request_id, media_type, media_url)
  VALUES 
    (req_id, 'image', 'https://picsum.photos/800/600?random=18'),
    (req_id, 'image', 'https://picsum.photos/800/600?random=19');
  
END $$;

-- ========================================
-- RESUMEN DE DATOS INSERTADOS
-- ========================================
-- Total: 15 solicitudes
-- - 5 Activas (nuevas)
-- - 4 En Proceso
-- - 4 Finalizadas
-- - 2 Rechazadas
-- ========================================

SELECT 'Datos de prueba insertados exitosamente!' as resultado;
SELECT status, COUNT(*) as cantidad FROM rma_requests GROUP BY status;
