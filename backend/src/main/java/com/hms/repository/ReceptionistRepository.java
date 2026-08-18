package com.hms.repository;

import com.hms.entity.Receptionist;
import com.hms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReceptionistRepository extends JpaRepository<Receptionist, Long> {
    Optional<Receptionist> findByUserAndAdminId(User user, Long adminId);
    Optional<Receptionist> findByUserIdAndAdminId(Long userId, Long adminId);
    java.util.List<Receptionist> findAllByAdminId(Long adminId);
}
