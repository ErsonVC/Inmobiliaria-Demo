package com.constructora.appointment.service;

import com.constructora.appointment.dto.AppointmentRequestDTO;
import com.constructora.appointment.dto.AppointmentResponseDTO;
import com.constructora.appointment.entity.Appointment;
import com.constructora.appointment.exception.AppointmentOverlapException;
import com.constructora.appointment.repository.AppointmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @InjectMocks
    private AppointmentService appointmentService;

    private AppointmentRequestDTO validRequest;

    @BeforeEach
    void setUp() {
        validRequest = new AppointmentRequestDTO(
            "Juan Pérez",
            "juan@email.com",
            "+573001234567",
            LocalDate.now().plusDays(1),
            LocalTime.of(10, 0),
            60
        );
    }

    @Test
    void createAppointment_WhenNoOverlap_ShouldCreateSuccessfully() {
        when(appointmentRepository.existsOverlappingAppointment(
            any(), any(), any())).thenReturn(false);
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(i -> {
            Appointment a = i.getArgument(0);
            a.setId(1L);
            return a;
        });

        AppointmentResponseDTO result = appointmentService.createAppointment(validRequest);

        assertNotNull(result);
        assertEquals(1L, result.id());
        assertEquals("Juan Pérez", result.clientName());
        assertEquals(LocalTime.of(10, 0), result.startTime());
        assertEquals(LocalTime.of(11, 0), result.endTime());
        verify(appointmentRepository).save(any(Appointment.class));
    }

    @Test
    void createAppointment_WhenOverlapExists_ShouldThrowException() {
        when(appointmentRepository.existsOverlappingAppointment(
            any(), any(), any())).thenReturn(true);

        AppointmentOverlapException exception = assertThrows(
            AppointmentOverlapException.class,
            () -> appointmentService.createAppointment(validRequest)
        );

        assertNotNull(exception.getRequestedTimeRange());
        assertNotNull(exception.getConflictingTimeRange());
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void createAppointment_WhenPastDate_ShouldThrowException() {
        AppointmentRequestDTO pastRequest = new AppointmentRequestDTO(
            "Juan Pérez",
            "juan@email.com",
            "+573001234567",
            LocalDate.now().minusDays(1),
            LocalTime.of(10, 0),
            60
        );

        assertThrows(IllegalArgumentException.class,
            () -> appointmentService.createAppointment(pastRequest));
    }
}
