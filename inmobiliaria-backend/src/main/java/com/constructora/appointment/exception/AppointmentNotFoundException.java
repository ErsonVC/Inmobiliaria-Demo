package com.constructora.appointment.exception;

public class AppointmentNotFoundException extends RuntimeException {

    private final Long appointmentId;

    public AppointmentNotFoundException(Long appointmentId) {
        super("Cita no encontrada con ID: " + appointmentId);
        this.appointmentId = appointmentId;
    }

    public Long getAppointmentId() {
        return appointmentId;
    }
}
