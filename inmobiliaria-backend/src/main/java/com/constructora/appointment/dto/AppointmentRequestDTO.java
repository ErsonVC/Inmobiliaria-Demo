package com.constructora.appointment.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentRequestDTO(
    @NotBlank(message = "El nombre del cliente es obligatorio")
    @Size(max = 100, message = "El nombre no puede exceder 100 caracteres")
    String clientName,

    @NotBlank(message = "El email es obligatorio")
    @Email(message = "El email debe tener un formato válido")
    @Size(max = 150, message = "El email no puede exceder 150 caracteres")
    String clientEmail,

    @NotBlank(message = "El número de teléfono es obligatorio")
    @Pattern(regexp = "^\\+?[0-9\\s\\-]{8,20}$", message = "El teléfono debe tener entre 8 y 20 dígitos")
    String phoneNumber,

    @NotNull(message = "La fecha de la cita es obligatoria")
    @FutureOrPresent(message = "La fecha de la cita no puede ser en el pasado")
    LocalDate appointmentDate,

    @NotNull(message = "La hora de inicio es obligatoria")
    LocalTime startTime,

    @NotNull(message = "La duración es obligatoria")
    @Min(value = 15, message = "La duración mínima es de 15 minutos")
    @Max(value = 480, message = "La duración máxima es de 8 horas")
    Integer durationInMinutes
) {}
