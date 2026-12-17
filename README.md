# EmpleaU

Bolsa de pasantías y empleo para universitarios de Santa Cruz con **datos académicos verificados**.

Las empresas publican ofertas con requisitos (carrera, semestre, promedio y estado académico), y EmpleaU verifica a cada postulante consultando **UniConnect SCZ**, el centralizador académico de UDI, UPDS y UPSA. El estudiante no declara su promedio: lo confirma su universidad.

## Relación con UniConnect SCZ

EmpleaU es un **sistema consumidor independiente**. No forma parte de UniConnect ni se conecta directamente con las universidades:

```
EmpleaU  ──HTTP──▶  API Gateway (Nginx)  ──▶  UniConnect SCZ  ──▶  UDI · UPDS · UPSA
```

- Se autentica con una **cuenta de sistema** (rol `CONSULTA`) creada en UniConnect.
- Toda la comunicación pasa por la fachada `UniConnectClient` (`empleau-api/src/uniconnect`).
- Tiene su propia base de datos (`empleau-db`).

Repositorio de UniConnect SCZ: https://github.com/LeonardoAvilaB/uniconnect-scz

## Estructura

| Carpeta | Descripción |
|---|---|
| `empleau-api` | API REST en NestJS + TypeORM + PostgreSQL (puerto 3010) |
| `empleau-web` | Portal web en React + Vite |
| `docker-compose.yml` | Base de datos `empleau-db` (PostgreSQL, puerto 5435) |

## Funcionalidades

- Registro de estudiantes verificado con UniConnect (CI y código enviado al correo institucional).
- Registro de empresas con aprobación del administrador.
- Perfil académico verificado y perfil profesional (habilidades, idiomas, experiencia y portafolio).
- Ofertas de pasantía y empleo con requisitos académicos.
- Postulaciones revalidadas contra UniConnect y ranking de candidatos.
- Búsqueda anónima de talento e invitaciones.
- Agenda de entrevistas.
- Seguimiento de pasantías y certificado en PDF.
- Generación de CV en PDF.

## Patrones de diseño

| Patrón | Uso |
|---|---|
| Facade | `UniConnectClient` oculta el login de sistema, el token y las llamadas al gateway |
| Strategy | `EnvioCorreo`: el envío de correos se intercambia (consola en desarrollo, SMTP después) sin tocar el registro |
| Strategy | Criterios de ranking de candidatos (próximo paso) |
| Observer | Notificaciones al publicar ofertas |
| State | Flujo de la postulación |
| Builder + Template Method | CV y certificado en PDF |
| Command | Acciones de la agenda de entrevistas |

## Puesta en marcha

Requisitos: Node.js 22 o superior, Docker y UniConnect SCZ en ejecución con su gateway en `http://localhost`.

1. Base de datos:
   ```bash
   cp .env.example .env
   docker compose up -d
   ```
2. Cuenta de sistema en UniConnect (con un token de ADMIN de UniConnect):
   ```http
   POST http://localhost/api/usuarios
   { "nombre": "Sistema EmpleaU", "email": "empleau@sistemas.uniconnect.bo", "password": "...", "rol": "CONSULTA" }
   ```
3. API:
   ```bash
   cd empleau-api
   cp .env.example .env
   npm install
   npm run start:dev
   ```
4. Documentación: http://localhost:3010/docs

En desarrollo, los correos se muestran en la consola de `empleau-api` (`CorreoSimulado`), incluido el código de verificación del registro de estudiantes.

## Autor

Leonardo Avila Bejarano · Ingeniería de Sistemas, UPDS · Programación IV
