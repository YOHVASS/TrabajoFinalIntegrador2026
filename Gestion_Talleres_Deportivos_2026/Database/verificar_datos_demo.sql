-- =====================================================================
-- Verificación de los datos de ejemplo en la base desplegada (Neon).
-- Solo consulta: no modifica nada. Se ejecuta desde el SQL Editor de Neon
-- (o con psql) sobre la base que usa el backend de Render.
-- Los datos de ejemplo los carga la migración V900__datos_demo.sql cuando
-- el backend arranca con SPRING_PROFILES_ACTIVE=demo.
-- =====================================================================

-- 1) ¿Se aplicó la migración de datos de ejemplo?
--    Esperado: filas V1, V2 y V900 con success = true.
SELECT version, description, installed_on, success
FROM flyway_schema_history
ORDER BY installed_rank;

-- 2) Cantidad de registros por tabla.
--    Esperado como mínimo (datos de V900): taller 3, horario_taller 4,
--    participante 5, preinscripcion 6, inscripcion 3, asistencia 4,
--    documentacion 2, seguro 2, apto_medico 2, noticia 2, usuario_sistema 7.
SELECT 'taller' AS tabla, count(*) FROM taller
UNION ALL SELECT 'horario_taller', count(*) FROM horario_taller
UNION ALL SELECT 'participante', count(*) FROM participante
UNION ALL SELECT 'preinscripcion', count(*) FROM preinscripcion
UNION ALL SELECT 'inscripcion', count(*) FROM inscripcion
UNION ALL SELECT 'asistencia', count(*) FROM asistencia
UNION ALL SELECT 'documentacion', count(*) FROM documentacion
UNION ALL SELECT 'seguro', count(*) FROM seguro
UNION ALL SELECT 'apto_medico', count(*) FROM apto_medico
UNION ALL SELECT 'noticia', count(*) FROM noticia
UNION ALL SELECT 'usuario_sistema', count(*) FROM usuario_sistema;

-- 3) Participantes por estado de habilitación.
--    Esperado: al menos un HABILITADO, un NO_HABILITADO y un PENDIENTE.
SELECT estado_habilitacion, count(*)
FROM participante
GROUP BY estado_habilitacion
ORDER BY estado_habilitacion;

-- 4) Detalle de los participantes de ejemplo y sus vencimientos.
--    Revisar que el apto y el seguro de María (40000001) sigan vigentes
--    el día de la corrección y de la defensa.
SELECT p.dni, p.nombre, p.apellido, p.estado_habilitacion,
       (SELECT max(a.fecha_vencimiento) FROM apto_medico a WHERE a.id_participante = p.id_participante) AS apto_vence,
       (SELECT max(s.vigencia_hasta)    FROM seguro s      WHERE s.id_participante = p.id_participante) AS seguro_vence,
       (SELECT max(d.fecha_vencimiento) FROM documentacion d WHERE d.id_participante = p.id_participante) AS constancia_vence
FROM participante p
ORDER BY p.dni;

-- 5) Talleres con su período, cupo e inscripciones activas.
SELECT t.nombre, t.modalidad, t.cupo_maximo, pe.codigo AS periodo, pe.fecha_fin,
       count(i.id_inscripcion) FILTER (WHERE i.estado = 'ACTIVA') AS inscripciones_activas
FROM taller t
JOIN periodo pe ON pe.id_periodo = t.id_periodo
LEFT JOIN inscripcion i ON i.id_taller = t.id_taller
GROUP BY t.id_taller, pe.id_periodo
ORDER BY t.nombre;

-- 6) Preinscripciones por estado (esperado: APROBADA, PENDIENTE y LISTA_ESPERA).
SELECT estado, count(*) FROM preinscripcion GROUP BY estado ORDER BY estado;

-- 7) Asistencias registradas (esperado: ingresos HABILITADO y al menos un RECHAZADO).
SELECT a.fecha, p.dni, t.nombre AS taller, a.metodo_verificacion, a.resultado_habilitacion
FROM asistencia a
JOIN participante p ON p.id_participante = a.id_participante
JOIN taller t ON t.id_taller = a.id_taller
ORDER BY a.fecha DESC, a.hora_ingreso DESC;
