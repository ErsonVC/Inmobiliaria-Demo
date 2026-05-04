# Appointment Service - Constructora Inmobiliaria

Microservicio de agendamiento para gestión de citas de clientes.

## Endpoints API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/v1/appointments?date=2024-01-15` | Listar citas por fecha |
| GET | `/api/v1/appointments/{id}` | Obtener cita por ID |
| POST | `/api/v1/appointments` | Crear nueva cita |
| PUT | `/api/v1/appointments/{id}` | Actualizar cita |
| DELETE | `/api/v1/appointments/{id}` | Eliminar cita |

## Validación de Traslapes

El sistema valida que no existan citas traslapadas mediante:
- Query JPQL en `AppointmentRepository.existsOverlappingAppointment()`
- Trigger PostgreSQL `trg_check_overlap`
- Excepción `AppointmentOverlapException` con HTTP 409

## Ejemplo Request POST

```json
{
  "clientName": "Juan Pérez",
  "clientEmail": "juan@email.com",
  "phoneNumber": "+573001234567",
  "appointmentDate": "2024-01-15",
  "startTime": "10:00",
  "durationInMinutes": 60
}
```

## Ejecutar Tests

```bash
./mvnw test
```

## Documentación API

Disponible en: `http://localhost:8080/swagger-ui.html`
