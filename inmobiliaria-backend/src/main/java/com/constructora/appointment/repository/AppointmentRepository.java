package com.constructora.appointment.repository;

import com.constructora.appointment.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByAppointmentDateOrderByStartTimeAsc(LocalDate appointmentDate);

    List<Appointment> findAllByOrderByAppointmentDateDescStartTimeDesc();

    @Query(value = "SELECT COUNT(*) > 0 FROM appointments a WHERE a.appointment_date = :date " +
           "AND a.start_time < CAST(:endTime AS TIME) " +
           "AND (a.start_time + INTERVAL '1 minute' * a.duration_in_minutes) > CAST(:startTime AS TIME)",
           nativeQuery = true)
    boolean existsOverlappingAppointment(
        @Param("date") LocalDate date,
        @Param("startTime") LocalTime startTime,
        @Param("endTime") LocalTime endTime
    );

    @Query(value = "SELECT * FROM appointments a WHERE a.appointment_date = :date " +
           "AND a.id != :excludeId " +
           "AND a.start_time < CAST(:endTime AS TIME) " +
           "AND (a.start_time + INTERVAL '1 minute' * a.duration_in_minutes) > CAST(:startTime AS TIME)",
           nativeQuery = true)
    List<Appointment> findOverlappingAppointmentsExcludingId(
        @Param("date") LocalDate date,
        @Param("startTime") LocalTime startTime,
        @Param("endTime") LocalTime endTime,
        @Param("excludeId") Long excludeId
    );
}
