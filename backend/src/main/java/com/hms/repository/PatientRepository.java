package com.hms.repository;

import com.hms.entity.Patient;
import com.hms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByUserAndAdminId(User user, Long adminId);
    Optional<Patient> findByUserId(Long userId);
    Optional<Patient> findByUserIdAndAdminId(Long userId, Long adminId);
    Optional<Patient> findByUniquePatientCodeAndAdminId(String uniquePatientCode, Long adminId);
    Optional<Patient> findByUser_MobileNumberAndAdminId(String mobileNumber, Long adminId);
    
    @org.springframework.data.jpa.repository.Query("SELECT p FROM Patient p WHERE p.adminId = :adminId AND (LOWER(p.user.name) LIKE LOWER(CONCAT('%', :name, '%')) OR p.user.mobileNumber LIKE CONCAT('%', :mobileNumber, '%'))")
    List<Patient> searchByNameOrMobileAndAdminId(@org.springframework.data.repository.query.Param("name") String name, @org.springframework.data.repository.query.Param("mobileNumber") String mobileNumber, @org.springframework.data.repository.query.Param("adminId") Long adminId);
    
    List<Patient> findAllByAdminId(Long adminId);
    
    @org.springframework.data.jpa.repository.Query("SELECT p FROM Patient p WHERE p.adminId = :adminId AND (LOWER(p.user.name) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR p.user.mobileNumber LIKE CONCAT('%', :searchTerm, '%'))")
    List<Patient> searchByAdminId(@org.springframework.data.repository.query.Param("searchTerm") String searchTerm, @org.springframework.data.repository.query.Param("adminId") Long adminId);
}
