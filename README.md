# Sistema Web para la Gestión de los Talleres Deportivos - UNJu

Trabajo Final Integrador de la **Tecnicatura Universitaria en Programación a Distancia**. Sistema web para centralizar y mejorar la gestión de los talleres deportivos de la Universidad Nacional de Jujuy.

## Descripción del problema

La Coordinación de Talleres Deportivos trabajaba con un proceso fragmentado (Excel, Google Drive, documentación física y redes sociales). Eso generaba demoras, dificultad para verificar seguro, apto médico y constancia de alumno, inscripciones presenciales y falta de control de ingreso, asistencias e indicadores.

El sistema cubre el recorrido desde la consulta pública de la oferta y la preinscripción online hasta la revisión administrativa, el control de requisitos, el registro de asistencia y los reportes.

## Equipo

**Tutora:** Sofía Raia

**Grupo 182:**

- Diana Falla
- Natalia Gutiérrez
- Yohanna Díaz Monroy

## Estado del proyecto

Versión funcional implementada, desplegada online y validada mediante pruebas funcionales.

Incluye portal público, API REST con JWT y roles, gestión interna (participantes, documentación, seguros y aptos, oferta deportiva, preinscripciones, control de ingreso, reportes y administración de usuarios) y base de datos PostgreSQL con migraciones Flyway.

El sistema se encuentra desplegado mediante Vercel, Render y Neon.

## Tecnologías

| Componente | Tecnología | Despliegue |
| --- | --- | --- |
| Frontend | React 19 + TypeScript + Vite | [Vercel](https://trabajo-final-integrador2026-4g8q.vercel.app) |
| Backend | Java 17 + Spring Boot 3.5 (API REST) | [Render](https://unju-deportes-backend.onrender.com) |
| Base de datos | PostgreSQL (16 en entorno local) | [Neon](https://neon.tech/) |
| Migraciones de base de datos | Flyway | Integradas en el backend |
| Autenticación | JWT y autorización por roles | Integrada en el backend |
| Entorno de desarrollo local | Docker Compose | PostgreSQL local |

## Arquitectura de despliegue

El sistema utiliza una arquitectura cliente-servidor organizada en tres componentes principales:

- **Frontend:** aplicación web desarrollada con React, TypeScript y Vite, desplegada en Vercel.
- **Backend:** API REST desarrollada con Java y Spring Boot, desplegada en Render.
- **Base de datos:** PostgreSQL administrado mediante Neon, conectado al backend mediante JDBC y SSL.

```mermaid
flowchart TD
    U[Usuarios del sistema]
    F[Frontend - Vercel<br/>React + TypeScript + Vite]
    B[Backend - Render<br/>Java 17 + Spring Boot]
    D[(Base de datos - Neon<br/>PostgreSQL)]

    U -->|HTTPS| F
    F <-->|API REST / HTTPS| B
    B <-->|JDBC / SSL| D
```

### Cambio de proveedor de base de datos

**Fecha de actualización: 2 de diciembre de 2026.**

Inicialmente, la base de datos PostgreSQL se encontraba alojada en Render. Debido a la expiración del período gratuito de dicho servicio, se realizó un cambio de proveedor a Neon, con el objetivo de garantizar la continuidad del entorno de demostración sin incorporar costos adicionales de infraestructura.

La modificación permitió mantener PostgreSQL como motor de base de datos, conservando el modelo relacional, las migraciones Flyway, la arquitectura del sistema y las reglas de negocio implementadas.

El cambio se realizó mediante la actualización de las variables de entorno del backend en Render, sin necesidad de modificar la lógica de negocio ni el código fuente de la aplicación.

La nueva base de datos se inicializó mediante las migraciones existentes y los datos de ejemplo del perfil `demo`. Asimismo, se volvieron a cargar datos de prueba para validar las funcionalidades del sistema.

El frontend continúa desplegado en Vercel y el backend en Render, manteniendo sus respectivas direcciones públicas.

Posteriormente al cambio de proveedor, se realizaron pruebas funcionales integrales sobre el sistema desplegado, verificando la conectividad con Neon, la persistencia de los datos y el correcto funcionamiento de los módulos implementados.

Los resultados fueron satisfactorios, sin necesidad de modificar el código fuente, la arquitectura lógica ni las reglas de negocio del sistema.

## Sistema desplegado

| Recurso | URL |
| --- | --- |
| Frontend (producción) | https://trabajo-final-integrador2026-4g8q.vercel.app |
| Frontend (alias) | https://trabajo-final-integrador2026.vercel.app |
| Backend (API) | https://unju-deportes-backend.onrender.com |
| Health check | https://unju-deportes-backend.onrender.com/api/health |
| Documentación OpenAPI | https://unju-deportes-backend.onrender.com/swagger-ui.html |
| Base de datos | Neon PostgreSQL (acceso restringido mediante credenciales) |
| Acceso interno | `/admin` en el frontend |
| Repositorio | https://github.com/YOHVASS/TrabajoFinalIntegrador2026 |

Los servicios gratuitos de Render y Neon pueden suspender temporalmente sus recursos de procesamiento por inactividad. Esto puede generar demoras en las primeras solicitudes hasta que los servicios se encuentren nuevamente activos.

Antes de una demostración o defensa, se recomienda reactivar ambos servicios y verificar la disponibilidad del sistema mediante el endpoint de salud, el inicio de sesión y el acceso a funcionalidades que consulten la base de datos.

### Acceso para la corrección

Las credenciales del sistema desplegado no se publican en este repositorio. El acceso para la corrección se envía a la tutora por mensaje privado.

## Cómo ejecutarlo en local

### Requisitos

- Docker Desktop (PostgreSQL local).
- Java 17 y Maven.
- Node.js y npm.

### 1. Base de datos

Desde la raíz del repositorio:

```bash
cd Gestion_Talleres_Deportivos_2026/Backend
docker compose up -d
```

### 2. Backend

Desde el directorio `Gestion_Talleres_Deportivos_2026/Backend`:

```bash
mvn spring-boot:run "-Dspring-boot.run.profiles=demo"
```

La API queda disponible en `http://localhost:8080`.

Documentación OpenAPI: `http://localhost:8080/swagger-ui.html`.

### 3. Frontend

Desde la raíz del repositorio, en una terminal independiente:

```bash
cd Gestion_Talleres_Deportivos_2026/Frontend
npm install
npm run dev
```

Abrir `http://localhost:5173` (portal público) o `http://localhost:5173/admin` (gestión interna).

### Variables de entorno

Los valores reales no se suben al repositorio. Las plantillas están en:

- [`Backend/.env.example`](Gestion_Talleres_Deportivos_2026/Backend/.env.example)
- [`Frontend/.env.example`](Gestion_Talleres_Deportivos_2026/Frontend/.env.example)

#### Configuración del entorno desplegado

La conexión entre el backend alojado en Render y la base de datos PostgreSQL alojada en Neon se configura mediante variables de entorno.

| Variable | Descripción | Plataforma |
| --- | --- | --- |
| `DB_URL` | URL JDBC de conexión a PostgreSQL en Neon, con SSL habilitado. | Render |
| `DB_USER` | Usuario de conexión a la base de datos. | Render |
| `DB_PASSWORD` | Contraseña de conexión a la base de datos. | Render |
| `SPRING_PROFILES_ACTIVE` | Perfil activo de Spring Boot. Se utiliza `demo` para el entorno de demostración. | Render |
| `JWT_SECRET` | Clave utilizada para la firma de los tokens JWT. | Render |
| `JWT_EXPIRACION_MINUTOS` | Tiempo de vigencia de los tokens JWT. | Render |
| `FRONTEND_URL` | Orígenes autorizados del frontend desplegado. | Render |
| `APP_ZONA_HORARIA` | Zona horaria utilizada por la aplicación. | Render |
| `ALERTAS_DIAS_ANTICIPACION` | Anticipación para la generación de alertas de vencimiento. | Render |
| `VITE_API_URL` | Dirección pública del backend. | Vercel |

Formato de referencia para la conexión JDBC:

```text
jdbc:postgresql://<host-neon>:5432/<database>?sslmode=require
```

Las credenciales de Neon se almacenan exclusivamente en las variables de entorno del backend y no se incluyen en el código fuente ni en el frontend.

**Seguridad:** en Render tiene que estar definida la variable `JWT_SECRET` con un valor propio de al menos 32 caracteres. Si falta, el backend usa el valor por defecto de `application.yml`, que es público.

En local, el frontend usa por defecto `http://localhost:8080`.

En Vercel, `VITE_API_URL` debe apuntar a `https://unju-deportes-backend.onrender.com` (sin `/api` ni barra final).

En Render, `FRONTEND_URL` debe listar los orígenes de Vercel separados por coma.

Detalle de endpoints: [`Backend/API.md`](Gestion_Talleres_Deportivos_2026/Backend/API.md).

## Pruebas y validación

### Pruebas automatizadas

En `Gestion_Talleres_Deportivos_2026/Backend/`:

```bash
mvn test
```

Cubren reglas críticas: habilitación (RN-04/05), cupo y lista de espera (RN-13), control de ingreso (RN-06/07) y seguro por período (RN-02).

Detalle de clases y casos en [`Backend/README.md`](Gestion_Talleres_Deportivos_2026/Backend/README.md).

### Pruebas funcionales posteriores al cambio de proveedor

Una vez configurada la conexión con Neon, se realizaron pruebas funcionales sobre el entorno desplegado.

| Funcionalidad verificada | Resultado |
| --- | --- |
| Conectividad entre backend y PostgreSQL en Neon | Satisfactorio |
| Inicio de sesión y acceso según roles | Satisfactorio |
| Consulta y gestión de participantes | Satisfactorio |
| Consulta de la oferta deportiva | Satisfactorio |
| Registro y revisión de preinscripciones | Satisfactorio |
| Carga de documentación, seguros y aptos médicos | Satisfactorio |
| Cálculo automático del estado de habilitación | Satisfactorio |
| Generación de credenciales QR | Satisfactorio |
| Control de ingreso y registro de asistencia | Satisfactorio |
| Consulta de reportes e indicadores | Satisfactorio |
| Persistencia de registros en Neon | Satisfactorio |

Las pruebas permitieron verificar la continuidad operativa del sistema después del cambio de proveedor de base de datos.

## Módulos implementados

| Módulo | Responsabilidad |
| --- | --- |
| Autenticación y usuarios | Login JWT, roles y administración de cuentas (`ADMIN_SISTEMA`). |
| Participantes | Padrón, datos personales y fotografía. |
| Documentación | Carga y control de documentación requerida. |
| Seguro y apto médico | Vigencia del seguro anual y del apto médico. |
| Habilitación | Estado de habilitación a partir de documentación, seguro y apto. |
| Oferta deportiva | Disciplinas, talleres, horarios, modalidades, períodos, docentes. |
| Preinscripciones e inscripciones | Solicitudes online, lista de espera y revisión administrativa. |
| Control de ingreso | Identificación por QR o DNI y registro de asistencia. |
| Alertas | API de avisos por requisitos pendientes o vencidos. |
| Portal público | Oferta, noticias, preinscripción y consulta de estado. |
| Noticias | Administración de publicaciones del portal (roles de gestión). |
| Reportes | Indicadores agregados para la gestión. |

## Reglas de negocio principales

- Seguro anual y constancia de alumno según las condiciones del proyecto.
- Seguro por período; puede cubrir más de una disciplina mientras esté vigente.
- Apto médico con vigencia de un año.
- Habilitado = documentación completa + seguro vigente + apto vigente.
- Antes de registrar asistencia se verifica la habilitación.
- La credencial QR se genera al aprobar la primera inscripción del participante.
- Identificación de ingreso por QR o documento.
- Cupo completo: nuevas preinscripciones en lista de espera.
- Acceso a datos personales y de salud restringido por rol. `ADMIN_SISTEMA` administra cuentas; no opera datos de salud ni altas de talleres. Eso corresponde a `ADMINISTRATIVO` / `COORDINADOR`.

## Base de datos

El sistema utiliza PostgreSQL como motor de base de datos relacional.

### Entornos de persistencia

| Entorno | Infraestructura |
| --- | --- |
| Desarrollo local | PostgreSQL 16 mediante Docker Compose. |
| Despliegue online | PostgreSQL administrado mediante Neon, plan gratuito. |

El esquema se crea con Flyway ([`Backend/src/main/resources/db/migration/`](Gestion_Talleres_Deportivos_2026/Backend/src/main/resources/db/migration)).

El perfil `demo` carga datos de ejemplo ([`db/demo/`](Gestion_Talleres_Deportivos_2026/Backend/src/main/resources/db/demo)).

Esta estrategia permite reproducir la estructura de la base de datos y disponer de datos iniciales para pruebas y demostraciones.

El cambio de proveedor de alojamiento no modifica el modelo entidad-relación, las restricciones de integridad ni las reglas de negocio del sistema.

Modelo entidad-relación con todos los atributos, tipos y restricciones: [`Database/der.mmd`](Gestion_Talleres_Deportivos_2026/Database/der.mmd) y [`Database/der.png`](Gestion_Talleres_Deportivos_2026/Database/der.png). En la misma carpeta hay una vista general y un diagrama por área (participantes y requisitos, oferta deportiva, inscripción y asistencia, usuarios).

Diccionario de datos: [`Database/diccionario_datos.md`](Gestion_Talleres_Deportivos_2026/Database/diccionario_datos.md) y Anexo A del Informe Final.

Para revisar los datos de ejemplo en Neon antes de la corrección o la defensa: [`Database/verificar_datos_demo.sql`](Gestion_Talleres_Deportivos_2026/Database/verificar_datos_demo.sql). Si las fechas de ejemplo vencieron, [`Database/refrescar_datos_demo.sql`](Gestion_Talleres_Deportivos_2026/Database/refrescar_datos_demo.sql) las vuelve a dejar vigentes.

## Documentación

| Recurso | Ubicación |
| --- | --- |
| 1.ª entrega (definición del problema) | [`Documentos/1-Definicion-del-Problema/`](Gestion_Talleres_Deportivos_2026/Documentos/1-Definicion-del-Problema) |
| 2.ª entrega (diseño y módulos) | [`Documentos/2-Diseno-y-Modulos/`](Gestion_Talleres_Deportivos_2026/Documentos/2-Diseno-y-Modulos) |
| Modelo de datos (DER y diccionario) | [`Database/`](Gestion_Talleres_Deportivos_2026/Database) |
| Backend | [`Backend/README.md`](Gestion_Talleres_Deportivos_2026/Backend/README.md), [`Backend/API.md`](Gestion_Talleres_Deportivos_2026/Backend/API.md) |
| Frontend | [`Frontend/README.md`](Gestion_Talleres_Deportivos_2026/Frontend/README.md) |
| Informe Final (PDF) | [`Informe_Final_TFI.pdf`](Gestion_Talleres_Deportivos_2026/Documentos/3-Informe-Final/Informe_Final_TFI.pdf) |
| Video de presentación y demostración | [Ver video en YouTube](https://www.youtube.com/watch?v=BvU7GYS8E2Y) |

## Limitaciones conocidas

- El panel principal toma indicadores desde `/api/reportes/resumen` y `/api/talleres` para los roles con permiso; otros roles ven solo lo que su perfil permite.

- La campana del header muestra alertas activas para roles de gestión (`ADMINISTRATIVO` / `COORDINADOR`).

- Hay pruebas unitarias de habilitación, cupo/lista de espera, ingreso y seguro (`mvn test` en `Backend/`); no automatizan toda la API ni la UI.

- **Render (plan gratuito):** el backend puede suspenderse por inactividad y demorar la primera respuesta al reactivarse (cold start).

- **Neon (plan gratuito):** los recursos de procesamiento de PostgreSQL se suspenden automáticamente después de cinco minutos de inactividad mediante el mecanismo Scale to Zero. Se reactivan al recibir una nueva solicitud a la base de datos. Esta suspensión temporal no implica la eliminación de los datos almacenados.

- **Recursos de infraestructura:** el entorno desplegado está sujeto a los límites de almacenamiento, procesamiento y disponibilidad establecidos por los proveedores de los planes gratuitos.

- **Disponibilidad para demostraciones:** antes de una presentación o defensa, se deben reactivar los servicios de Render y Neon y verificar la conectividad y el funcionamiento integral del sistema.

- **Archivos subidos:** los documentos, fotos y aptos médicos se guardan en el disco del servidor. En el plan gratuito de Render ese disco no es persistente y su contenido puede perderse cuando el servicio se reinicia o se redespliega. El cambio de proveedor de base de datos no resuelve esta limitación. Como trabajo futuro se propone utilizar un servicio de almacenamiento externo persistente.

- El portal público muestra las noticias; administrativos y coordinadores las administran desde el menú Noticias.

Referencia técnica sobre la suspensión por inactividad de Neon: [Scale to Zero](https://neon.com/docs/introduction/scale-to-zero).

## Estructura del repositorio

```text
.
├── README.md
└── Gestion_Talleres_Deportivos_2026/
    ├── Backend/       # API Java + Spring Boot
    ├── Frontend/      # React + TypeScript
    ├── Database/      # DER, diccionario de datos y scripts de verificación
    └── Documentos/    # Entregas 1 y 2 e Informe Final
```
