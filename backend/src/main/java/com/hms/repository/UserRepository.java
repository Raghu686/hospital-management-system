package com.hms.repository;

import com.hms.entity.Role;
import com.hms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByMobileNumber(String mobileNumber);
    Optional<User> findByMobileNumberAndAdminId(String mobileNumber, Long adminId);
    Optional<User> findByNameAndMobileNumberAndAdminId(String name, String mobileNumber, Long adminId);
    Boolean existsByMobileNumber(String mobileNumber);
    Boolean existsByMobileNumberAndAdminId(String mobileNumber, Long adminId);
    List<User> findByRole(Role role);
    List<User> findByRoleAndAdminId(Role role, Long adminId);
}
