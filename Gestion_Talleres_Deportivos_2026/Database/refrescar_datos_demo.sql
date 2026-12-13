-- =====================================================================
-- Actualiza las fechas de los datos de ejemplo para que sigan siendo
-- coherentes el día de la corrección o de la defensa.
--
-- Por qué hace falta: V900__datos_demo.sql calcula las fechas con
-- CURRENT_DATE del día en que se ejecutó (al crear la base en Neon). Con el
-- paso de los días, el apto de María (40000001) vence y la tarea diaria la
-- pasa a NO_HABILITADO; el período ACTUAL también puede terminar. Este
-- script vuelve a dejar los mismos escenarios de prueba:
--   40000001 María  -> HABILITADO (todo vigente; apto por vencer en 25 días)
--   40000002 Lucía  -> NO_HABILITADO (apto médico vencido)
--   40000003 Sofía, 40000004 Juan, 40000005 Carla -> PENDIENTE
--
-- Solo toca los registros de ejemplo (DNI 40000001 a 40000005 y los
-- períodos ACTUAL y SIGUIENTE). No borra ni agrega filas: se puede ejecutar
-- más de una vez. Ejecutarlo en el SQL Editor de Neon antes de la defensa.
-- =====================================================================
BEGIN;

-- Períodos: uno en curso y uno siguiente.
UPDATE periodo SET fecha_inicio = CURRENT_DATE - 60,  fecha_fin = CURRENT_DATE + 120 WHERE codigo = 'ACTUAL';
UPDATE periodo SET fecha_inicio = CURRENT_DATE + 121, fecha_fin = CURRENT_DATE + 300 WHERE codigo = 'SIGUIENTE';

-- Constancia de alumno vigente (María y Lucía).
UPDATE documentacion d
SET fecha_presentacion = CURRENT_DATE - 30, fecha_vencimiento = CURRENT_DATE + 150, estado = 'VIGENTE'
FROM participante p
WHERE p.id_participante = d.id_participante AND p.dni IN ('40000001', '40000002');

-- Seguro vigente en el período ACTUAL (María y Lucía).
UPDATE seguro s
SET fecha_pago = CURRENT_DATE - 30, vigencia_desde = CURRENT_DATE - 30, vigencia_hasta = CURRENT_DATE + 335, estado = 'VIGENTE'
FROM participante p, periodo pe
WHERE p.id_participante = s.id_participante AND pe.id_periodo = s.id_periodo
  AND pe.codigo = 'ACTUAL' AND p.dni IN ('40000001', '40000002');

-- Apto médico: vigente para María, vencido para Lucía.
UPDATE apto_medico a
SET fecha_emision = CURRENT_DATE - 340, fecha_vencimiento = CURRENT_DATE + 25, estado = 'VIGENTE'
FROM participante p
WHERE p.id_participante = a.id_participante AND p.dni = '40000001';
UPDATE apto_medico a
SET fecha_emision = CURRENT_DATE - 400, fecha_vencimiento = CURRENT_DATE - 35, estado = 'VENCIDO'
FROM participante p
WHERE p.id_participante = a.id_participante AND p.dni = '40000002';

-- Estado de habilitación (dato derivado) coherente con lo anterior.
UPDATE participante SET estado_habilitacion = 'HABILITADO'    WHERE dni = '40000001';
UPDATE participante SET estado_habilitacion = 'NO_HABILITADO' WHERE dni = '40000002';

-- Inscripciones de ejemplo con fecha reciente.
UPDATE inscripcion i
SET fecha_inscripcion = CURRENT_DATE - 35
FROM participante p
WHERE p.id_participante = i.id_participante AND p.dni IN ('40000001', '40000002');

COMMIT;

-- Control: debe mostrar HABILITADO, NO_HABILITADO y PENDIENTE.
SELECT dni, nombre, estado_habilitacion FROM participante WHERE dni LIKE '4000000_' ORDER BY dni;
