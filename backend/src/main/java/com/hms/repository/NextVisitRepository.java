package com.hms.repository;

import com.hms.entity.NextVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NextVisitRepository extends JpaRepository<NextVisit, Long> {
    List<NextVisit> findByPatientIdAndAdminId(Long patientId, Long adminId);
    List<NextVisit> findByDoctorIdAndAdminId(Long doctorId, Long adminId);
    List<NextVisit> findByPatientIdAndAdminIdOrderByNextVisitDateAsc(Long patientId, Long adminId);
    List<NextVisit> findByPatientIdAndAdminIdOrderByNextVisitDateDesc(Long patientId, Long adminId);
}
