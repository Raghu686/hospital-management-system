package com.hms.repository;

import com.hms.entity.Doctor;
import com.hms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByUserAndAdminId(User user, Long adminId);
    Optional<Doctor> findByUserId(Long userId);
    Optional<Doctor> findByUserIdAndAdminId(Long userId, Long adminId);
    List<Doctor> findByDepartmentIdAndAdminId(Long departmentId, Long adminId);
    List<Doctor> findByDepartmentIdAndIsAvailableAndAdminId(Long departmentId, Boolean isAvailable, Long adminId);
    List<Doctor> findAllByAdminId(Long adminId);
}
