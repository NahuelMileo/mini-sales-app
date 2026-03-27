# Mini Sales App

Aplicación web full stack para gestionar y evaluar ventas.

## Stack

- **Backend:** Node.js + Express + SQLite (better-sqlite3)
- **Frontend:** Next.js 14 + Tailwind CSS + Radix UI
- **Infraestructura:** Docker Compose

## Cómo correr

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:3001

## Funcionalidad

- Crear ventas (cliente, producto, monto) con score opcional
- Listar ventas en tabla con score y promedio general
- Evaluar o reevaluar una venta con score del 1 al 5
- Validaciones en frontend y backend
- Feedback visual de carga y errores

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/sales` | Lista todas las ventas y el promedio de scores |
| `POST` | `/api/sales` | Crea una nueva venta |
| `POST` | `/api/sales/:id/evaluate` | Asigna o actualiza el score de una venta |

## Modelo de datos

```
Sale:
  id         INTEGER  PK autoincrement
  customer   TEXT     requerido
  product    TEXT     requerido
  amount     REAL     requerido, > 0
  score      INTEGER  nullable, entre 1 y 5
  created_at DATETIME automático
```

## Herramientas utilizadas

- **Claude Code** como asistente principal de desarrollo (generación de scaffold, endpoints, componentes, Docker)
- Revisión y ajuste manual de validaciones, flujo completo y consistencia entre capas
