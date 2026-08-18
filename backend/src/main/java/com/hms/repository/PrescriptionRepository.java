package com.hms.repository;

import com.hms.entity.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    List<Prescription> findByPatientIdAndAdminId(Long patientId, Long adminId);
    List<Prescription> findByDoctorIdAndAdminId(Long doctorId, Long adminId);
    List<Prescription> findByPatientIdAndAdminIdOrderByCreatedDateDesc(Long patientId, Long adminId);
    
    @org.springframework.data.jpa.repository.Query("SELECT p FROM Prescription p WHERE p.patient.id = :patientId AND p.adminId = :adminId AND FUNCTION('DATE', p.createdDate) = CURRENT_DATE")
    List<Prescription> findTodayPrescriptionsByPatientIdAndAdminId(@org.springframework.data.repository.query.Param("patientId") Long patientId, @org.springframework.data.repository.query.Param("adminId") Long adminId);
}
