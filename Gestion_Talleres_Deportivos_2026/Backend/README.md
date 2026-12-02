# Backend — Sistema Web de Gestión de Talleres Deportivos (UNJu)

API REST desarrollada en **Java 17 + Spring Boot 3.5**. La consume el frontend React y se conecta a **PostgreSQL**. El esquema de base de datos se administra mediante **Flyway**. La seguridad se implementa mediante autenticación con **JWT** y autorización basada en roles.

El backend se encuentra desplegado en Render y utiliza Neon como proveedor de base de datos PostgreSQL en el entorno online.

## Tecnologías

| Tecnología | Responsabilidad |
| --- | --- |
| Java 17 | Lenguaje de programación |
| Spring Boot 3.5 | Framework de desarrollo de la API REST |
| Spring Security | Seguridad y control de acceso |
| JWT | Autenticación mediante tokens |
| Spring Data JPA | Acceso y persistencia de datos |
| PostgreSQL | Motor de base de datos relacional |
| Flyway | Gestión de migraciones de base de datos |
| Maven | Gestión de dependencias y construcción del proyecto |
| Docker Compose | Infraestructura de base de datos local |
| Render | Alojamiento del backend |
| Neon | Alojamiento de PostgreSQL en el entorno desplegado |

## Despliegue

| Recurso | URL |
| --- | --- |
| API en Render | https://unju-deportes-backend.onrender.com |
| Health check | https://unju-deportes-backend.onrender.com/api/health |
| Swagger (online) | https://unju-deportes-backend.onrender.com/swagger-ui.html |
| Swagger (local) | http://localhost:8080/swagger-ui.html |
| Frontend en Vercel | https://trabajo-final-integrador2026-4g8q.vercel.app |
| Base de datos | Neon PostgreSQL (acceso restringido) |

### Arquitectura de despliegue

```mermaid
flowchart TD
    F[Frontend - Vercel<br/>React + TypeScript + Vite]
    B[Backend - Render<br/>Java 17 + Spring Boot 3.5]
    D[(Neon - PostgreSQL)]

    F <-->|API REST / HTTPS| B
    B <-->|JDBC / SSL| D
```

El frontend consume los endpoints de la API REST mediante HTTPS. El backend centraliza la lógica de negocio, la autenticación, la autorización y el acceso a la base de datos.

La conexión entre Render y Neon se realiza mediante JDBC con SSL habilitado.

### Cambio de proveedor de base de datos

**Fecha de actualización: 2 de diciembre de 2026.**

Inicialmente, la base de datos PostgreSQL se encontraba alojada en Render. Debido a la expiración del período gratuito de dicho servicio, se realizó un cambio de proveedor a Neon para restablecer la disponibilidad del entorno de demostración sin incorporar costos adicionales de infraestructura.

Se mantuvo PostgreSQL como motor de base de datos, conservando:

- El modelo entidad-relación.
- Las entidades y los repositorios existentes.
- Las migraciones Flyway.
- Las restricciones de integridad.
- Las reglas de negocio.
- Los endpoints de la API REST.
- Los mecanismos de autenticación y autorización.

El cambio se realizó mediante la actualización de las variables de entorno del servicio backend en Render, sin necesidad de modificar el código fuente de la aplicación.

La nueva base de datos se inicializó mediante las migraciones Flyway y los datos de ejemplo correspondientes al perfil `demo`. Los datos de prueba incorporados manualmente en la base anterior se volvieron a cargar para realizar la validación funcional.

Posteriormente, se realizaron pruebas funcionales integrales sobre el sistema desplegado, obteniendo resultados satisfactorios en la conectividad, la persistencia de los datos y el funcionamiento de los módulos implementados.

## Base de datos

El backend utiliza PostgreSQL como sistema de gestión de base de datos relacional.

### Entornos de persistencia

| Entorno | Infraestructura |
| --- | --- |
| Desarrollo local | PostgreSQL 16 mediante Docker Compose |
| Despliegue online | PostgreSQL administrado mediante Neon, plan gratuito |

### Migraciones y datos iniciales

Flyway administra la creación y evolución del esquema de base de datos mediante scripts SQL versionados.

Los scripts se encuentran en:

```text
src/main/resources/db/
├── migration/    # Migraciones del esquema de base de datos
└── demo/         # Datos iniciales de demostración
```

La utilización de migraciones versionadas permite reproducir la estructura de la base de datos en diferentes entornos y facilita el cambio de proveedor de alojamiento sin modificar la lógica de persistencia.

El perfil `demo` permite inicializar el sistema con datos de ejemplo para pruebas funcionales y demostraciones académicas.

## Requisitos locales

- Java 17.
- Maven.
- Docker Desktop (PostgreSQL 16 mediante `docker-compose.yml`).

## Ejecución local

Desde la raíz del repositorio:

```bash
cd Gestion_Talleres_Deportivos_2026/Backend
docker compose up -d
mvn spring-boot:run "-Dspring-boot.run.profiles=demo"
```

La API queda disponible en:

```text
http://localhost:8080
```

Documentación OpenAPI:

```text
http://localhost:8080/swagger-ui.html
```

Sin el perfil `demo` solo queda el usuario inicial `admin` creado por las migraciones. Su contraseña inicial no se publica; en cualquier despliegue debe cambiarse en el primer ingreso mediante el menú **Mi perfil**.

Con el perfil `demo` se cargan talleres de ejemplo y usuarios de prueba correspondientes a los distintos roles operativos del sistema.

Las credenciales del entorno desplegado se proporcionan a la tutora por un medio privado.

El cambio de proveedor de base de datos no modifica el procedimiento de ejecución local, que continúa utilizando PostgreSQL mediante Docker Compose.

## Variables de entorno

Plantilla de configuración: `.env.example`.

Los valores reales de las credenciales y los secretos de seguridad no deben incorporarse al repositorio.

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto HTTP asignado por Render. |
| `DB_URL` | URL JDBC de conexión a PostgreSQL. |
| `DB_USER` | Usuario de conexión a la base de datos. |
| `DB_PASSWORD` | Contraseña de conexión a la base de datos. |
| `JWT_SECRET` | Secreto de firma del token JWT (mínimo 32 caracteres). |
| `FRONTEND_URL` | Orígenes CORS autorizados, separados por coma. |
| `SPRING_PROFILES_ACTIVE` | Perfil activo de Spring Boot. Se utiliza `demo` para los datos de ejemplo. |
| `UPLOAD_DIR` | Directorio de almacenamiento de archivos subidos. |
| `APP_ZONA_HORARIA` | Zona horaria de la aplicación. |

### Configuración de PostgreSQL en Neon

La conexión con Neon se configura mediante las variables de entorno del servicio backend en Render.

Formato de referencia:

```dotenv
DB_URL=jdbc:postgresql://<host-neon>:5432/<database>?sslmode=require
DB_USER=<usuario>
DB_PASSWORD=<contraseña>
SPRING_PROFILES_ACTIVE=demo
```

Los valores anteriores son marcadores de referencia y no corresponden a las credenciales reales del entorno desplegado.

El parámetro `sslmode=require` establece el uso de una conexión cifrada mediante SSL entre el backend y PostgreSQL.

Las credenciales de Neon se almacenan exclusivamente en la configuración del backend en Render. No se exponen al frontend ni se incorporan al código fuente.

### Seguridad de la configuración

La variable `JWT_SECRET` debe definirse obligatoriamente en el entorno desplegado con un valor propio de al menos 32 caracteres.

Si no se configura, el backend utiliza el valor por defecto publicado en `application.yml`, lo que representa un riesgo de seguridad.

La variable `FRONTEND_URL` establece los orígenes autorizados mediante CORS y permite restringir las solicitudes provenientes de aplicaciones web externas.

La autenticación y la autorización de las operaciones se verifican en el backend, independientemente de las restricciones de acceso implementadas en el frontend.

## Organización por módulos

```text
src/main/java/unju/talleres/
├── auth/            # Login, JWT, usuarios y roles
├── participantes/   # Padrón de participantes
├── documentacion/   # Documentación requerida
├── seguro/          # Seguro anual
├── aptomedico/      # Apto médico
├── habilitacion/    # Cálculo del estado de habilitación
├── oferta/          # Disciplinas, talleres, períodos, docentes
├── preinscripcion/  # Preinscripciones, cupo y lista de espera
├── ingreso/         # Control de ingreso y asistencia
├── alertas/         # Avisos por requisitos pendientes/vencidos
├── portal/          # Endpoints públicos y noticias
└── reportes/        # Indicadores de gestión
```

Cada módulo utiliza los directorios `controller/`, `service/`, `repository/`, `model/` y `dto/` cuando corresponde.

### Responsabilidades de las capas

| Capa | Responsabilidad |
| --- | --- |
| `controller` | Exposición de endpoints REST y recepción de solicitudes HTTP. |
| `service` | Implementación de la lógica de negocio y validaciones. |
| `repository` | Acceso y persistencia de datos. |
| `model` | Representación de las entidades del dominio. |
| `dto` | Transferencia de datos entre la API y sus consumidores. |

Esta organización favorece la separación de responsabilidades, la mantenibilidad y la evolución independiente de los módulos funcionales.

## Roles

El sistema implementa un modelo de control de acceso basado en roles (RBAC).

Los roles definidos son:

- `ADMINISTRATIVO`
- `COORDINADOR`
- `ADMIN_SISTEMA`
- `RESPONSABLE_INGRESO`
- `PROFESOR`
- `AYUDANTE`
- `AUTORIDAD_INSTITUCIONAL`

La matriz de permisos está centralizada en `Permisos.java`.

El rol `ADMIN_SISTEMA` administra cuentas de usuario, pero no opera datos de salud ni realiza la gestión operativa de los talleres.

El acceso a los recursos se encuentra restringido según los permisos asignados a cada rol, preservando la separación de responsabilidades y la protección de los datos personales.

## Pruebas y validación

### Pruebas automatizadas

Desde el directorio del backend:

```bash
mvn test
```

Se requiere Java 17 configurado en `JAVA_HOME` cuando existen varias versiones instaladas.

### Cobertura de las pruebas unitarias

| Clase | Reglas / RF | Casos principales |
| --- | --- | --- |
| `EvaluadorHabilitacionTest` | RN-04, RN-05 (RF-08) | Habilitado, pendiente, apto/seguro/constancia vencidos |
| `CupoServiceTest` | RN-13 | Cupo libre/lleno, promoción desde lista de espera |
| `IngresoServiceTest` | RN-06, RN-07 (RF-10/11/12) | Ingreso habilitado, rechazado por apto, sin inscripción, DNI inexistente, no duplicar el mismo día |
| `SeguroServiceTest` | RN-02, RN-10 (RF-06/19) | Un seguro por período, alta válida, no borrar si ya se informó a la productora |

Son pruebas unitarias que no requieren levantar el servidor ni la base de datos. Priorizan las reglas críticas de habilitación, cupo, ingreso y seguro.

No automatizan la totalidad de los endpoints de la API ni la interfaz de usuario.

Evidencia esperada al ejecutar las pruebas:

```text
BUILD SUCCESS
Tests run: ..., Failures: 0
```

### Pruebas funcionales posteriores al cambio de proveedor

Una vez configurada la conexión entre Render y Neon, se realizaron pruebas funcionales sobre el sistema desplegado.

| Funcionalidad verificada | Resultado |
| --- | --- |
| Inicio y disponibilidad del backend | Satisfactorio |
| Conectividad con PostgreSQL en Neon | Satisfactorio |
| Inicialización del esquema mediante Flyway | Satisfactorio |
| Disponibilidad de los datos de demostración | Satisfactorio |
| Autenticación y acceso según roles | Satisfactorio |
| Consulta y gestión de participantes | Satisfactorio |
| Consulta de la oferta deportiva | Satisfactorio |
| Registro y revisión de preinscripciones | Satisfactorio |
| Gestión de documentación, seguros y aptos médicos | Satisfactorio |
| Evaluación del estado de habilitación | Satisfactorio |
| Generación de credenciales QR | Satisfactorio |
| Control de ingreso y registro de asistencia | Satisfactorio |
| Consulta de reportes e indicadores | Satisfactorio |
| Persistencia de registros en Neon | Satisfactorio |

Los resultados permitieron verificar la continuidad operativa del sistema después del cambio de proveedor de base de datos, sin modificar el código fuente, la arquitectura lógica ni las reglas de negocio implementadas.

## Limitaciones conocidas

### Disponibilidad del backend en Render

El backend se encuentra alojado en el plan gratuito de Render.

El servicio puede suspenderse automáticamente después de un período de inactividad. Como consecuencia, la primera solicitud puede presentar una demora mientras se reactiva el servicio (cold start).

### Disponibilidad de PostgreSQL en Neon

La base de datos se encuentra alojada en el plan gratuito de Neon.

Neon utiliza un mecanismo denominado **Scale to Zero**, que permite suspender temporalmente los recursos de procesamiento de PostgreSQL cuando no se registran conexiones o actividad durante un período determinado.

Los recursos se reactivan automáticamente al recibir una nueva conexión.

Esta suspensión temporal no implica la eliminación de los datos almacenados en la base de datos.

Referencia técnica: [Neon - Scale to Zero](https://neon.com/docs/introduction/scale-to-zero).

### Disponibilidad para demostraciones

Antes de una presentación, corrección o defensa del Trabajo Final Integrador, se recomienda reactivar ambos servicios y verificar:

- La disponibilidad del backend mediante `/api/health`.
- La conectividad con PostgreSQL en Neon.
- El inicio de sesión.
- La disponibilidad de los datos de demostración.
- El funcionamiento de los módulos principales.

### Almacenamiento de archivos

Los documentos, fotografías y aptos médicos se almacenan en el sistema de archivos del servidor mediante el directorio configurado en `UPLOAD_DIR`.

En el plan gratuito de Render, el almacenamiento local del servidor no es persistente. Los archivos pueden perderse cuando el servicio se reinicia o se redespliega.

El cambio de proveedor de PostgreSQL a Neon permite mantener la persistencia de los registros de la base de datos, pero no modifica el mecanismo de almacenamiento de archivos.

Como trabajo futuro se propone integrar un servicio externo de almacenamiento persistente.

### Límites de infraestructura

El entorno desplegado está sujeto a los límites de procesamiento, almacenamiento y disponibilidad establecidos por los planes gratuitos de Render y Neon.

La infraestructura actual está destinada a la demostración académica y validación funcional del sistema.

## Documentación de la API

La documentación de endpoints, roles y usuarios de demostración se encuentra en [`API.md`](API.md).

La documentación interactiva de la API REST está disponible mediante Swagger/OpenAPI:

- Entorno local: http://localhost:8080/swagger-ui.html
- Entorno desplegado: https://unju-deportes-backend.onrender.com/swagger-ui.html

## Documentación general del proyecto

Para consultar la descripción del problema, los integrantes del equipo, la arquitectura general, los módulos implementados y la documentación académica, ver el [README principal del repositorio](../../README.md).
