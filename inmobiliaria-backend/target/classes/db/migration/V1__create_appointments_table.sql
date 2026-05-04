-- Crear esquema si no existe
CREATE SCHEMA IF NOT EXISTS public;

-- Tabla de citas para constructora inmobiliaria
CREATE TABLE IF NOT EXISTS appointments (
    id BIGSERIAL PRIMARY KEY,
    client_name VARCHAR(100) NOT NULL,
    client_email VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_in_minutes INTEGER NOT NULL CHECK (duration_in_minutes > 0 AND duration_in_minutes <= 480),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,

    -- Restricción única para evitar duplicados exactos de fecha y hora
    CONSTRAINT uk_appointment_datetime UNIQUE (appointment_date, start_time)
);

-- Comentarios para documentación
COMMENT ON TABLE appointments IS 'Tabla de citas de clientes para visitas a propiedades';
COMMENT ON COLUMN appointments.client_name IS 'Nombre completo del cliente';
COMMENT ON COLUMN appointments.client_email IS 'Correo electrónico para notificaciones';
COMMENT ON COLUMN appointments.phone_number IS 'Número de contacto del cliente';
COMMENT ON COLUMN appointments.appointment_date IS 'Fecha de la cita';
COMMENT ON COLUMN appointments.start_time IS 'Hora de inicio de la cita';
COMMENT ON COLUMN appointments.duration_in_minutes IS 'Duración estimada en minutos (máx 8 horas)';

-- Índices optimizados para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_appointment_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointment_datetime ON appointments(appointment_date, start_time);
CREATE INDEX IF NOT EXISTS idx_appointment_email ON appointments(client_email);

-- Función para validar traslapes (usada en triggers si se requiere validación a nivel DB)
CREATE OR REPLACE FUNCTION check_appointment_overlap()
RETURNS TRIGGER AS $$
DECLARE
    end_time TIME;
    overlap_count INTEGER;
BEGIN
    end_time := NEW.start_time + INTERVAL '1 minute' * NEW.duration_in_minutes;

    SELECT COUNT(*) INTO overlap_count
    FROM appointments
    WHERE appointment_date = NEW.appointment_date
      AND id != COALESCE(NEW.id, 0)
      AND start_time < end_time
      AND (start_time + INTERVAL '1 minute' * duration_in_minutes) > NEW.start_time;

    IF overlap_count > 0 THEN
        RAISE EXCEPTION 'La cita se traslapa con otra cita existente'
            USING ERRCODE = 'unique_violation';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para validar traslapes antes de insertar o actualizar
DROP TRIGGER IF EXISTS trg_check_overlap ON appointments;
CREATE TRIGGER trg_check_overlap
    BEFORE INSERT OR UPDATE ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION check_appointment_overlap();
