package com.constructora.appointment.exception;

public class AppointmentOverlapException extends RuntimeException {

    private final String conflictingTimeRange;
    private final String requestedTimeRange;

    public AppointmentOverlapException(String message, String requestedTimeRange, String conflictingTimeRange) {
        super(message);
        this.requestedTimeRange = requestedTimeRange;
        this.conflictingTimeRange = conflictingTimeRange;
    }

    public String getConflictingTimeRange() {
        return conflictingTimeRange;
    }

    public String getRequestedTimeRange() {
        return requestedTimeRange;
    }
}
