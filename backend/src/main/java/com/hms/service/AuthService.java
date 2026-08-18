package com.hms.service;

import com.hms.dto.LoginRequest;
import com.hms.dto.LoginResponse;
import com.hms.dto.PatientLoginRequest;
import com.hms.dto.PatientRegistrationRequest;
import com.hms.dto.PatientResponse;
import com.hms.dto.AdminResponse;
import com.hms.dto.HospitalRegistrationRequest;
import com.hms.entity.Department;
import com.hms.entity.Doctor;
import com.hms.entity.Patient;
import com.hms.entity.PatientDepartmentDoctor;
import com.hms.entity.Role;
import com.hms.entity.User;
import com.hms.repository.DepartmentRepository;
import com.hms.repository.DoctorRepository;
import com.hms.repository.PatientDepartmentDoctorRepository;
import com.hms.repository.PatientRepository;
import com.hms.repository.UserRepository;
import com.hms.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientDepartmentDoctorRepository patientDepartmentDoctorRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    public AdminResponse registerHospital(HospitalRegistrationRequest request) {
        if (userRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new RuntimeException("Mobile number already in use.");
        }

        User admin = new User(
                request.getName(),
                request.getMobileNumber(),
                passwordEncoder.encode(request.getPassword()),
                Role.ADMIN
        );
        admin = userRepository.save(admin);
        
        // Self-assign adminId for isolated tenancy
        admin.setAdminId(admin.getId());
        admin = userRepository.save(admin);

        return new AdminResponse(admin.getId(), admin.getName(), admin.getMobileNumber());
    }

    public LoginResponse login(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getMobileNumber() != null ? loginRequest.getMobileNumber().trim() : "",
                        loginRequest.getPassword() != null ? loginRequest.getPassword().trim() : ""
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = userRepository.findByMobileNumber(loginRequest.getMobileNumber() != null ? loginRequest.getMobileNumber().trim() : "")
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = tokenProvider.generateToken(authentication, user.getRole().name(), user.getId(), user.getName());

        return new LoginResponse(token, user.getRole().name(), user.getId(), user.getName(), user.getMobileNumber());
    }

    public LoginResponse patientLogin(PatientLoginRequest request) {
        // Patient login logic: find user by mobile number.
        // Since mobile is unique per hospital, they might exist multiple times globally, but we only have Name+Mobile for login.
        // So we fetch by mobile and name and take the first match.
        java.util.List<User> users = ((java.util.List<User>) userRepository.findAll()).stream()
            .filter(u -> u.getRole() == Role.PATIENT && u.getMobileNumber().equals(request.getMobileNumber()) && u.getName().equalsIgnoreCase(request.getName()))
            .toList();

        if (users.isEmpty()) {
            throw new RuntimeException("No patient account found with this name and mobile number.");
        }

        User user = users.get(0);

        String token = tokenProvider.generateTokenForUser(user);
        return new LoginResponse(token, user.getRole().name(), user.getId(), user.getName(), user.getMobileNumber());
    }

    @Transactional
    public PatientResponse registerPatient(PatientRegistrationRequest request) {
        // Find current adminId
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        Long adminId = null;
        if (auth != null && auth.getPrincipal() instanceof com.hms.security.UserPrincipal) {
            adminId = ((com.hms.security.UserPrincipal) auth.getPrincipal()).getAdminId();
        }

        Optional<Patient> existingPatient = patientRepository.findByUser_MobileNumberAndAdminId(request.getMobileNumber(), adminId);
        if (existingPatient.isPresent()) {
            Patient p = existingPatient.get();
            throw new RuntimeException("DUPLICATE_MOBILE:" + p.getId() + ":" + p.getUser().getName() + ":" + p.getUniquePatientCode());
        }

        String encodedPassword = (request.getPassword() != null && !request.getPassword().isBlank())
                ? passwordEncoder.encode(request.getPassword())
                : passwordEncoder.encode(request.getMobileNumber()); // Default password as mobile number

        User user = new User(
                request.getName(),
                request.getMobileNumber(),
                encodedPassword,
                Role.PATIENT
        );
        
        // Inherit adminId from creator (Receptionist)
        user.setAdminId(adminId);
        
        user = userRepository.save(user);

        String code = "PAT-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + (1000 + (int)(Math.random() * 9000));
        Patient patient = new Patient(user, code, request.getAge(), request.getGender(), request.getAddress());
        patient.setAdminId(adminId);
        patient = patientRepository.save(patient);

        if (request.getAssignments() != null && !request.getAssignments().isEmpty()) {
            for (PatientRegistrationRequest.AssignmentItem item : request.getAssignments()) {
                if (item.getDepartmentId() != null && item.getDoctorId() != null) {
                    Department dept = departmentRepository.findById(item.getDepartmentId()).orElse(null);
                    Doctor doc = doctorRepository.findById(item.getDoctorId()).orElse(null);
                    if (dept != null && doc != null) {
                        if (!patientDepartmentDoctorRepository.existsByPatientIdAndDepartmentIdAndDoctorIdAndAdminId(patient.getId(), dept.getId(), doc.getId(), adminId)) {
                            PatientDepartmentDoctor pdd = new PatientDepartmentDoctor(patient, dept, doc);
                            pdd.setAdminId(adminId);
                            patientDepartmentDoctorRepository.save(pdd);
                        }
                    }
                }
            }
        }

        return new PatientResponse(
                patient.getId(),
                user.getId(),
                patient.getUniquePatientCode(),
                user.getName(),
                user.getMobileNumber(),
                patient.getAge(),
                patient.getGender(),
                patient.getAddress()
        );
    }
}
