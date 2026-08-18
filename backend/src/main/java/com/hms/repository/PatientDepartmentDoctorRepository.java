package com.hms.repository;

import com.hms.entity.PatientDepartmentDoctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PatientDepartmentDoctorRepository extends JpaRepository<PatientDepartmentDoctor, Long> {
    List<PatientDepartmentDoctor> findByPatientIdAndAdminId(Long patientId, Long adminId);
    List<PatientDepartmentDoctor> findByDoctorIdAndAdminId(Long doctorId, Long adminId);
    List<PatientDepartmentDoctor> findByDepartmentIdAndAdminId(Long departmentId, Long adminId);
    Boolean existsByPatientIdAndDepartmentIdAndDoctorIdAndAdminId(Long patientId, Long departmentId, Long doctorId, Long adminId);
}
