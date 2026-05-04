package com.constructora.appointment.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

public record AppointmentResponseDTO(
    Long id,
    String clientName,
    String clientEmail,
    String phoneNumber,
    LocalDate appointmentDate,
    LocalTime startTime,
    LocalTime endTime,
    Integer durationInMinutes,
    String status,
    LocalDateTime createdAt
) {}
