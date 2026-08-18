package com.hms.repository;

import com.hms.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    java.util.List<Department> findAllByAdminId(Long adminId);
    Optional<Department> findFirstByNameAndAdminId(String name, Long adminId);
    Boolean existsByNameAndAdminId(String name, Long adminId);
}
