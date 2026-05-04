package com.constructora.appointment.service;

import com.constructora.appointment.dto.AppointmentRequestDTO;
import com.constructora.appointment.dto.AppointmentResponseDTO;
import com.constructora.appointment.entity.Appointment;
import com.constructora.appointment.exception.AppointmentNotFoundException;
import com.constructora.appointment.exception.AppointmentOverlapException;
import com.constructora.appointment.repository.AppointmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class AppointmentService {

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    private static final int MINIMUM_GAP_MINUTES = 0;

    private final AppointmentRepository appointmentRepository;
    private final EmailService emailService;

    public AppointmentService(AppointmentRepository appointmentRepository, EmailService emailService) {
        this.appointmentRepository = appointmentRepository;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponseDTO> getAppointmentsByDate(LocalDate date) {
        return appointmentRepository.findByAppointmentDateOrderByStartTimeAsc(date)
            .stream()
            .map(this::toResponseDTO)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponseDTO> getAllAppointments() {
        return appointmentRepository.findAllByOrderByAppointmentDateDescStartTimeDesc()
            .stream()
            .map(this::toResponseDTO)
            .toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponseDTO getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
            .orElseThrow(() -> new AppointmentNotFoundException(id));
        return toResponseDTO(appointment);
    }

    @Transactional
    public AppointmentResponseDTO createAppointment(AppointmentRequestDTO request) {
        validateAppointmentRequest(request);

        LocalTime endTime = calculateEndTime(request.startTime(), request.durationInMinutes());

        boolean hasOverlap = appointmentRepository.existsOverlappingAppointment(
            request.appointmentDate(),
            request.startTime(),
            endTime
        );

        if (hasOverlap) {
            throw buildOverlapException(request);
        }

        Appointment appointment = new Appointment();
        appointment.setClientName(request.clientName());
        appointment.setClientEmail(request.clientEmail());
        appointment.setPhoneNumber(request.phoneNumber());
        appointment.setAppointmentDate(request.appointmentDate());
        appointment.setStartTime(request.startTime());
        appointment.setDurationInMinutes(request.durationInMinutes());

        Appointment saved = appointmentRepository.save(appointment);

        // Send notification emails
        emailService.sendAppointmentConfirmation(saved);
        emailService.sendAdminAlert(saved);

        return toResponseDTO(saved);
    }

    @Transactional
    public AppointmentResponseDTO updateAppointment(Long id, AppointmentRequestDTO request) {
        validateAppointmentRequest(request);

        Appointment existing = appointmentRepository.findById(id)
            .orElseThrow(() -> new AppointmentNotFoundException(id));

        LocalTime newEndTime = calculateEndTime(request.startTime(), request.durationInMinutes());

        List<Appointment> overlapping = appointmentRepository.findOverlappingAppointmentsExcludingId(
            request.appointmentDate(),
            request.startTime(),
            newEndTime,
            id
        );

        if (!overlapping.isEmpty()) {
            throw buildOverlapException(request, overlapping.get(0));
        }

        existing.setClientName(request.clientName());
        existing.setClientEmail(request.clientEmail());
        existing.setPhoneNumber(request.phoneNumber());
        existing.setAppointmentDate(request.appointmentDate());
        existing.setStartTime(request.startTime());
        existing.setDurationInMinutes(request.durationInMinutes());

        Appointment updated = appointmentRepository.save(existing);
        return toResponseDTO(updated);
    }

    @Transactional
    public AppointmentResponseDTO updateStatus(Long id, Appointment.Status status) {
        Appointment appointment = appointmentRepository.findById(id)
            .orElseThrow(() -> new AppointmentNotFoundException(id));
        
        appointment.setStatus(status);
        Appointment updated = appointmentRepository.save(appointment);
        return toResponseDTO(updated);
    }

    @Transactional
    public void deleteAppointment(Long id) {
        if (!appointmentRepository.existsById(id)) {
            throw new AppointmentNotFoundException(id);
        }
        appointmentRepository.deleteById(id);
    }

    private void validateAppointmentRequest(AppointmentRequestDTO request) {
        LocalDate today = LocalDate.now();

        if (request.appointmentDate().isBefore(today)) {
            throw new IllegalArgumentException("No se pueden crear citas en fechas pasadas");
        }

        if (request.appointmentDate().isEqual(today) && request.startTime().isBefore(LocalTime.now())) {
            throw new IllegalArgumentException("No se pueden crear citas en horarios pasados");
        }

        if (request.durationInMinutes() <= 0) {
            throw new IllegalArgumentException("La duración debe ser mayor a 0 minutos");
        }
    }

    private LocalTime calculateEndTime(LocalTime startTime, int durationMinutes) {
        return startTime.plusMinutes(durationMinutes + MINIMUM_GAP_MINUTES);
    }

    private AppointmentOverlapException buildOverlapException(AppointmentRequestDTO request) {
        return buildOverlapException(request, null);
    }

    private AppointmentOverlapException buildOverlapException(AppointmentRequestDTO request, Appointment conflicting) {
        LocalTime requestedEnd = request.startTime().plusMinutes(request.durationInMinutes());
        String requestedRange = request.startTime().format(TIME_FORMATTER) + " - " + requestedEnd.format(TIME_FORMATTER);

        String conflictingRange = "hora no disponible";
        if (conflicting != null) {
            conflictingRange = conflicting.getStartTime().format(TIME_FORMATTER) + " - " +
                              conflicting.getEndTime().format(TIME_FORMATTER);
        }

        return new AppointmentOverlapException(
            "Ya existe una cita programada que se traslapa con el horario solicitado",
            requestedRange,
            conflictingRange
        );
    }

    private AppointmentResponseDTO toResponseDTO(Appointment appointment) {
        return new AppointmentResponseDTO(
            appointment.getId(),
            appointment.getClientName(),
            appointment.getClientEmail(),
            appointment.getPhoneNumber(),
            appointment.getAppointmentDate(),
            appointment.getStartTime(),
            appointment.getEndTime(),
            appointment.getDurationInMinutes(),
            appointment.getStatus() != null ? appointment.getStatus().name() : "PENDING",
            appointment.getCreatedAt()
        );
    }
}
