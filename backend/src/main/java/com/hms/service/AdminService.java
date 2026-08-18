package com.hms.service;

import com.hms.dto.*;
import com.hms.entity.*;
import com.hms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private ReceptionistRepository receptionistRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private PatientDepartmentDoctorRepository patientDepartmentDoctorRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private Long getAdminId() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof com.hms.security.UserPrincipal) {
            return ((com.hms.security.UserPrincipal) auth.getPrincipal()).getAdminId();
        }
        return null;
    }

    // Admins
    @Transactional
    public AdminResponse createAdmin(AdminRequest request) {
        if (userRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new RuntimeException("Mobile number already registered");
        }

        User user = new User(
                request.getName(),
                request.getMobileNumber(),
                passwordEncoder.encode(request.getPassword()),
                Role.ADMIN
        );
        user = userRepository.save(user);

        return new AdminResponse(user.getId(), user.getName(), user.getMobileNumber());
    }

    public List<AdminResponse> getAllAdmins() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ADMIN)
                .map(u -> new AdminResponse(u.getId(), u.getName(), u.getMobileNumber()))
                .toList();
    }

    @Transactional
    public void deleteAdmin(Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user != null && user.getRole() == Role.ADMIN) {
            userRepository.delete(user);
        }
    }

    // Departments
    @Transactional
    public DepartmentDto createDepartment(DepartmentDto dto) {
        if (departmentRepository.existsByNameAndAdminId(dto.getName(), getAdminId())) {
            throw new RuntimeException("Department already exists");
        }
        Department department = new Department(dto.getName(), dto.getDescription());
        department.setAdminId(getAdminId());
        department = departmentRepository.save(department);
        return new DepartmentDto(department.getId(), department.getName(), department.getDescription());
    }

    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAllByAdminId(getAdminId()).stream()
                .map(d -> new DepartmentDto(d.getId(), d.getName(), d.getDescription()))
                .toList();
    }

    public DepartmentDto updateDepartment(Long id, DepartmentDto dto) {
        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found"));
        department.setName(dto.getName());
        department.setDescription(dto.getDescription());
        department = departmentRepository.save(department);
        return new DepartmentDto(department.getId(), department.getName(), department.getDescription());
    }

    public void deleteDepartment(Long id) {
        departmentRepository.deleteById(id);
    }

    // Doctors
    @Transactional
    public DoctorResponse createDoctor(DoctorRequest request) {
        if (userRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new RuntimeException("Mobile number already registered");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        User user = new User(
                request.getName(),
                request.getMobileNumber(),
                passwordEncoder.encode(request.getPassword()),
                Role.DOCTOR
        );
        user.setAdminId(getAdminId());
        user = userRepository.save(user);

        Doctor doctor = new Doctor(
                user,
                department,
                request.getSpecialization(),
                true,
                request.getAvailableTime() != null ? request.getAvailableTime() : "09:00 AM - 05:00 PM"
        );
        doctor.setAdminId(getAdminId());
        doctor = doctorRepository.save(doctor);

        return mapToDoctorResponse(doctor);
    }

    public List<DoctorResponse> getAllDoctors() {
        return doctorRepository.findAllByAdminId(getAdminId()).stream()
                .map(this::mapToDoctorResponse)
                .toList();
    }

    @Transactional
    public void deleteDoctor(Long id) {
        Doctor doctor = doctorRepository.findById(id).orElse(null);
        if (doctor != null) {
            User user = doctor.getUser();
            doctorRepository.delete(doctor);
            if (user != null) {
                userRepository.delete(user);
            }
        }
    }

    // Receptionists
    @Transactional
    public ReceptionistResponse createReceptionist(ReceptionistRequest request) {
        if (userRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new RuntimeException("Mobile number already registered");
        }

        User user = new User(
                request.getName(),
                request.getMobileNumber(),
                passwordEncoder.encode(request.getPassword()),
                Role.RECEPTIONIST
        );
        user.setAdminId(getAdminId());
        user = userRepository.save(user);

        Receptionist receptionist = new Receptionist(user);
        receptionist.setAdminId(getAdminId());
        receptionist = receptionistRepository.save(receptionist);

        return new ReceptionistResponse(
                receptionist.getId(),
                user.getId(),
                user.getName(),
                user.getMobileNumber()
        );
    }

    public List<ReceptionistResponse> getAllReceptionists() {
        return receptionistRepository.findAllByAdminId(getAdminId()).stream()
                .map(r -> new ReceptionistResponse(
                        r.getId(),
                        r.getUser().getId(),
                        r.getUser().getName(),
                        r.getUser().getMobileNumber()
                ))
                .toList();
    }

    @Transactional
    public void deleteReceptionist(Long id) {
        Receptionist receptionist = receptionistRepository.findById(id).orElse(null);
        if (receptionist != null) {
            User user = receptionist.getUser();
            receptionistRepository.delete(receptionist);
            if (user != null) {
                userRepository.delete(user);
            }
        }
    }

    // Patients
    public List<PatientResponse> getAllPatients() {
        return patientRepository.findAllByAdminId(getAdminId()).stream()
                .map(p -> new PatientResponse(
                        p.getId(),
                        p.getUser().getId(),
                        p.getUniquePatientCode(),
                        p.getUser().getName(),
                        p.getUser().getMobileNumber(),
                        p.getAge(),
                        p.getGender(),
                        p.getAddress()
                ))
                .toList();
    }

    public PatientDetailResponse getPatientDetail(Long patientId) {
        Patient p = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        PatientResponse pResp = new PatientResponse(
                p.getId(),
                p.getUser().getId(),
                p.getUniquePatientCode(),
                p.getUser().getName(),
                p.getUser().getMobileNumber(),
                p.getAge(),
                p.getGender(),
                p.getAddress()
        );

        List<PatientDepartmentDoctor> pdds = patientDepartmentDoctorRepository.findByPatientIdAndAdminId(patientId, getAdminId());
        List<PatientDetailResponse.AssignmentDetail> assignments = pdds.stream()
                .map(pdd -> new PatientDetailResponse.AssignmentDetail(
                        pdd.getDepartment().getId(),
                        pdd.getDepartment().getName(),
                        pdd.getDoctor().getId(),
                        pdd.getDoctor().getUser().getName(),
                        pdd.getDoctor().getSpecialization()
                ))
                .toList();

        List<Appointment> appointments = appointmentRepository.findByPatientIdAndAdminId(patientId, getAdminId());
        List<Prescription> prescriptions = prescriptionRepository.findByPatientIdAndAdminIdOrderByCreatedDateDesc(patientId, getAdminId());

        List<PatientDetailResponse.VisitDetail> visits = new ArrayList<>();

        for (Appointment app : appointments) {
            String prescText = prescriptions.stream()
                    .filter(pr -> pr.getAppointment() != null && pr.getAppointment().getId().equals(app.getId()))
                    .map(pr -> "Diagnosis: " + pr.getDiagnosis() + " | Meds: " + pr.getMedicines())
                    .findFirst()
                    .orElse(null);

            visits.add(new PatientDetailResponse.VisitDetail(
                    app.getAppointmentDate().toString(),
                    app.getDoctor().getUser().getName(),
                    app.getDepartment().getName(),
                    app.getStatus().name(),
                    prescText
            ));
        }

        for (Prescription pr : prescriptions) {
            if (pr.getAppointment() == null) {
                visits.add(new PatientDetailResponse.VisitDetail(
                        pr.getCreatedDate().toLocalDate().toString(),
                        pr.getDoctor().getUser().getName(),
                        pr.getDoctor().getDepartment().getName(),
                        "COMPLETED",
                        "Diagnosis: " + pr.getDiagnosis() + " | Meds: " + pr.getMedicines()
                ));
            }
        }

        visits.sort(Comparator.comparing(PatientDetailResponse.VisitDetail::getDate).reversed());

        return new PatientDetailResponse(pResp, assignments, visits, new ArrayList<>());
    }

    // Stats Overview
    public Map<String, Object> getAdminStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDepartments", departmentRepository.findAllByAdminId(getAdminId()).size());
        stats.put("totalDoctors", doctorRepository.findAllByAdminId(getAdminId()).size());
        stats.put("totalReceptionists", receptionistRepository.findAllByAdminId(getAdminId()).size());
        stats.put("totalPatients", patientRepository.findAllByAdminId(getAdminId()).size());
        
        // Count appointments for all doctors belonging to this admin
        long totalAppointments = doctorRepository.findAllByAdminId(getAdminId()).stream()
            .mapToLong(d -> appointmentRepository.findByDoctorIdAndAdminId(d.getId(), getAdminId()).size())
            .sum();
            
        stats.put("totalAppointments", totalAppointments);
        return stats;
    }

    private DoctorResponse mapToDoctorResponse(Doctor doctor) {
        return new DoctorResponse(
                doctor.getId(),
                doctor.getUser().getId(),
                doctor.getUser().getName(),
                doctor.getUser().getMobileNumber(),
                doctor.getDepartment().getId(),
                doctor.getDepartment().getName(),
                doctor.getSpecialization(),
                doctor.getIsAvailable(),
                doctor.getAvailableTime()
        );
    }
}
