# Database — Sistema Web de Gestión de Talleres Deportivos (UNJu)

Motor: **PostgreSQL**. Claves primarias BIGINT autoincrementales en todas las tablas, salvo `TallerAyudante` (clave compuesta). Todos los campos de fecha/hora de auditoría usan `TIMESTAMPTZ` de forma consistente.

## Contenido de esta carpeta

> Los scripts que crean la base **no están en esta carpeta**: los ejecuta Flyway desde el backend.
> - Esquema y datos iniciales: [`Backend/src/main/resources/db/migration/`](../Backend/src/main/resources/db/migration)
> - Datos de ejemplo (perfil `demo`): [`Backend/src/main/resources/db/demo/`](../Backend/src/main/resources/db/demo)

### Modelo entidad-relación

Todos los diagramas muestran cada atributo con su tipo, sus claves (PK, FK, UK) y si admite nulos (NOT NULL / NULL). Los atributos se tomaron de [`V1__esquema_inicial.sql`](../Backend/src/main/resources/db/migration/V1__esquema_inicial.sql), así que coinciden con la base real.

| Archivo | Contenido |
| --- | --- |
| `der.mmd` / `der.png` | DER completo: las 19 tablas con todos sus atributos. |
| `der_vista_general.mmd` / `.png` | Vista general: entidades y relaciones, sin atributos. |
| `der_area_1_participantes.mmd` / `.png` | Área 1: participantes y requisitos (Participante, TipoDocumento, Documentacion, Seguro, AptoMedico, Alerta). |
| `der_area_2_oferta.mmd` / `.png` | Área 2: oferta deportiva (Disciplina, Periodo, Taller, HorarioTaller, Profesor, Ayudante, TallerAyudante). |
| `der_area_3_inscripcion.mmd` / `.png` | Área 3: inscripción y asistencia (Preinscripcion, Inscripcion, Asistencia). |
| `der_area_4_usuarios.mmd` / `.png` | Área 4: usuarios del sistema (Rol, UsuarioSistema, Noticia). |

En los diagramas por área, las entidades de otra área aparecen solo con su clave primaria y la nota «detallada en otra área», para mostrar con qué se relacionan. `UQ (...)` (o `UQ1` en el área 1) indica la restricción UNIQUE compuesta `(id_participante, id_periodo)` de Seguro.

Para regenerar las imágenes después de cambiar un `.mmd` (Mermaid CLI 11 o superior, fuente Arial):

```bash
npx -p @mermaid-js/mermaid-cli mmdc -i der.mmd -o der.png -s 2 -b white
```

Los `.mmd` también se pueden abrir en [mermaid.live](https://mermaid.live). La configuración (diseño ELK y fuente Arial) está en el encabezado de cada archivo.

### Diccionario de datos

[`diccionario_datos.md`](diccionario_datos.md): todas las tablas y columnas con tipo, restricciones (PK, FK, UNIQUE, NOT NULL, DEFAULT, CHECK), descripción, relaciones e índices. El mismo diccionario está como **Anexo A** del informe final ([`Documentos/3-Informe-Final/`](../Documentos/3-Informe-Final)), así que no hace falta consultar la 2.ª entrega.

### Datos de prueba en la base desplegada (Neon)

| Archivo | Uso |
| --- | --- |
| `verificar_datos_demo.sql` | Solo consultas. Muestra si se aplicó la migración `V900`, cuántos registros hay por tabla, los participantes por estado de habilitación con sus vencimientos, los talleres, las preinscripciones y las asistencias. |
| `refrescar_datos_demo.sql` | Vuelve a dejar vigentes las fechas de los datos de ejemplo (períodos, constancia, seguro y apto) para que haya un participante HABILITADO, uno NO_HABILITADO y tres PENDIENTE el día de la corrección o la defensa. Solo modifica los registros de ejemplo y se puede ejecutar más de una vez. |

Se ejecutan desde el SQL Editor de Neon. No están en las carpetas de Flyway, así que el backend no los ejecuta solo.

**Por qué puede hacer falta refrescar:** `V900__datos_demo.sql` calcula las fechas a partir del día en que se ejecutó. Con la base creada en Neon el 2 de diciembre de 2026, el apto médico de María (DNI 40000001) vence alrededor del 27 de diciembre; desde ese día la tarea diaria la pasa a NO_HABILITADO y ya no queda ningún participante habilitado para probar el control de ingreso.

Si `verificar_datos_demo.sql` muestra que la migración `V900` no figura en `flyway_schema_history`, hay que reiniciar el backend en Render con `SPRING_PROFILES_ACTIVE=demo`: Flyway aplica `V900` al arrancar.

## Decisiones de diseño relevantes

Estas decisiones también están escritas en la sección 6.5 del documento de la 2.ª entrega y en el informe final.

- `Participante.estado_habilitacion`, `Seguro.estado`, `AptoMedico.estado` y `Documentacion.estado` son datos derivados (excepción documentada a 3FN): se guardan como columna propia, en vez de calcularse en cada consulta, para que el control de ingreso (RNF-09, verificación en menos de 2 segundos) no dependa de recalcular el estado en tiempo real. Se actualizan con una tarea programada diaria y también de forma inmediata cuando se aprueba o carga un registro relacionado.
- `Participante.qr_code`: token único (UUID) generado al aprobarse la primera inscripción del participante; se codifica como imagen QR en su credencial digital (RN-07). Hasta ese momento el campo queda en NULL.
- `Preinscripcion.id_participante` es NOT NULL porque el Participante se crea en el mismo momento en que se envía la preinscripción online, a partir de los datos personales mínimos del formulario público. Si el DNI ya existe, la preinscripción se asocia al Participante existente.
- `Periodo` reemplaza el texto libre que antes estaba en `Taller.periodo` y `Seguro.periodo`. El seguro queda `UNIQUE (id_participante, id_periodo)`.
- `Inscripcion.id_preinscripcion` es UNIQUE, de modo que una preinscripción origina como máximo una inscripción.
- En `Asistencia`, el índice único sobre `(id_participante, id_taller, fecha)` aplica solo cuando `resultado_habilitacion = 'HABILITADO'`. Un ingreso rechazado y, el mismo día, un ingreso ya habilitado pueden convivir.
