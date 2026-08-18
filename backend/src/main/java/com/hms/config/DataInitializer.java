package com.hms.config;

import com.hms.entity.*;
import com.hms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private ReceptionistRepository receptionistRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;
    
    @Override
    public void run(String... args) throws Exception {
        User admin = userRepository.findByMobileNumber("9999999999").orElse(null);
        if (admin == null) {
            admin = new User("System Admin", "9999999999", passwordEncoder.encode("admin123"), Role.ADMIN);
            admin = userRepository.save(admin);
            admin.setAdminId(admin.getId()); // Admin's adminId is its own ID
            admin = userRepository.save(admin);
            System.out.println(">>> Default Admin created: 9999999999 / admin123");
        }
        
        final Long adminId = admin.getId();

        // One-time SQL cleanup for duplicate departments
        System.out.println(">>> Checking for duplicate departments...");
        List<Map<String, Object>> duplicates = jdbcTemplate.queryForList(
            "SELECT name, admin_id, MIN(id) as kept_id FROM departments GROUP BY name, admin_id HAVING COUNT(*) > 1"
        );
        for (Map<String, Object> dup : duplicates) {
            String name = (String) dup.get("name");
            Long dupAdminId = ((Number) dup.get("admin_id")).longValue();
            Long keptId = ((Number) dup.get("kept_id")).longValue();

            List<Long> duplicateIds = jdbcTemplate.queryForList(
                "SELECT id FROM departments WHERE name = ? AND admin_id = ? AND id != ?", 
                Long.class, name, dupAdminId, keptId
            );

            for (Long dupId : duplicateIds) {
                System.out.println(">>> Re-pointing foreign keys from duplicate department " + dupId + " to kept department " + keptId);
                jdbcTemplate.update("UPDATE doctors SET department_id = ? WHERE department_id = ?", keptId, dupId);
                jdbcTemplate.update("UPDATE appointments SET department_id = ? WHERE department_id = ?", keptId, dupId);
                jdbcTemplate.update("UPDATE patient_department_doctor SET department_id = ? WHERE department_id = ?", keptId, dupId);
                
                System.out.println(">>> Deleting duplicate department " + dupId);
                jdbcTemplate.update("DELETE FROM departments WHERE id = ?", dupId);
            }
        }

        // Seed default departments
        Department cardo = departmentRepository.findFirstByNameAndAdminId("Cardiology", adminId).orElseGet(() -> {
            Department d = new Department("Cardiology", "Heart and vascular care");
            d.setAdminId(adminId);
            return departmentRepository.save(d);
        });
        Department neuro = departmentRepository.findFirstByNameAndAdminId("Neurology", adminId).orElseGet(() -> {
            Department d = new Department("Neurology", "Brain, spine, and nerve disorders");
            d.setAdminId(adminId);
            return departmentRepository.save(d);
        });
        Department ortho = departmentRepository.findFirstByNameAndAdminId("Orthopedics", adminId).orElseGet(() -> {
            Department d = new Department("Orthopedics", "Bones, joints, ligaments, and muscle care");
            d.setAdminId(adminId);
            return departmentRepository.save(d);
        });

        // Seed default Receptionist
        if (!userRepository.existsByMobileNumber("7777777777")) {
            User recUser = new User("Sarah Receptionist", "7777777777", passwordEncoder.encode("rec123"), Role.RECEPTIONIST);
            recUser.setAdminId(adminId);
            recUser = userRepository.save(recUser);
            Receptionist rec = new Receptionist(recUser);
            rec.setAdminId(adminId);
            receptionistRepository.save(rec);
            System.out.println(">>> Default Receptionist created: 7777777777 / rec123");
        }

        // Seed default Doctor
        if (!userRepository.existsByMobileNumber("8888888888")) {
            User docUser = new User("Dr. Alice Walker", "8888888888", passwordEncoder.encode("doc123"), Role.DOCTOR);
            docUser.setAdminId(adminId);
            docUser = userRepository.save(docUser);
            Doctor doc = new Doctor(docUser, cardo, "Senior Cardiologist", true, "09:00 AM - 05:00 PM");
            doc.setAdminId(adminId);
            doctorRepository.save(doc);
            System.out.println(">>> Default Doctor created: 8888888888 / doc123");
        }

        // Backfill admin_id for any legacy records
        System.out.println(">>> Backfilling admin_id for legacy records...");
        jdbcTemplate.update("UPDATE users SET admin_id = ? WHERE admin_id IS NULL", adminId);
        jdbcTemplate.update("UPDATE departments SET admin_id = ? WHERE admin_id IS NULL", adminId);
        jdbcTemplate.update("UPDATE doctors SET admin_id = ? WHERE admin_id IS NULL", adminId);
        jdbcTemplate.update("UPDATE receptionists SET admin_id = ? WHERE admin_id IS NULL", adminId);
        jdbcTemplate.update("UPDATE patients SET admin_id = ? WHERE admin_id IS NULL", adminId);
        jdbcTemplate.update("UPDATE appointments SET admin_id = ? WHERE admin_id IS NULL", adminId);
        jdbcTemplate.update("UPDATE prescriptions SET admin_id = ? WHERE admin_id IS NULL", adminId);
        jdbcTemplate.update("UPDATE next_visits SET admin_id = ? WHERE admin_id IS NULL", adminId);
        jdbcTemplate.update("UPDATE patient_department_doctor SET admin_id = ? WHERE admin_id IS NULL", adminId);
        System.out.println(">>> Backfill complete.");
    }
}
