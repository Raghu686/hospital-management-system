package com.hms.repository;

import com.hms.entity.Appointment;
import com.hms.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatientIdAndAdminId(Long patientId, Long adminId);
    List<Appointment> findByDoctorIdAndAdminId(Long doctorId, Long adminId);
    List<Appointment> findByAppointmentDateAndAdminId(LocalDate appointmentDate, Long adminId);
    List<Appointment> findByDoctorIdAndAppointmentDateAndAdminId(Long doctorId, LocalDate appointmentDate, Long adminId);
    
    List<Appointment> findByDepartmentIdAndAdminId(Long departmentId, Long adminId);
    List<Appointment> findByDoctorIdAndAppointmentDateAndStatusAndAdminId(Long doctorId, LocalDate appointmentDate, AppointmentStatus status, Long adminId);
}
