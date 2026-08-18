package com.hms.service;

import com.hms.dto.*;
import com.hms.entity.*;
import com.hms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class ReceptionistService {

    @Autowired
    private AuthService authService;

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
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;
    
    @Autowired
    private com.hms.repository.NextVisitRepository nextVisitRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private Long getAdminId() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof com.hms.security.UserPrincipal) {
            return ((com.hms.security.UserPrincipal) auth.getPrincipal()).getAdminId();
        }
        return null;
    }

    @Transactional
    public PatientResponse registerPatient(PatientRegistrationRequest request) {
        return authService.registerPatient(request);
    }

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

    @Transactional
    public void assignPatientToDepartmentDoctor(AssignmentRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        if (!doctor.getDepartment().getId().equals(department.getId())) {
            throw new RuntimeException("Doctor does not belong to the selected department");
        }

        if (!patientDepartmentDoctorRepository.existsByPatientIdAndDepartmentIdAndDoctorIdAndAdminId(
                request.getPatientId(), request.getDepartmentId(), request.getDoctorId(), getAdminId())) {
            PatientDepartmentDoctor pdd = new PatientDepartmentDoctor(patient, department, doctor);
            pdd.setAdminId(getAdminId());
            patientDepartmentDoctorRepository.save(pdd);
        }
    }

    public List<DoctorResponse> getDoctorsByDepartment(Long departmentId) {
        return doctorRepository.findByDepartmentIdAndAdminId(departmentId, getAdminId()).stream()
                .map(d -> new DoctorResponse(
                        d.getId(),
                        d.getUser().getId(),
                        d.getUser().getName(),
                        d.getUser().getMobileNumber(),
                        d.getDepartment().getId(),
                        d.getDepartment().getName(),
                        d.getSpecialization(),
                        d.getIsAvailable(),
                        d.getAvailableTime()
                ))
                .toList();
    }

    public List<DoctorResponse> getAllDoctors() {
        return doctorRepository.findAllByAdminId(getAdminId()).stream()
                .map(d -> new DoctorResponse(
                        d.getId(),
                        d.getUser().getId(),
                        d.getUser().getName(),
                        d.getUser().getMobileNumber(),
                        d.getDepartment().getId(),
                        d.getDepartment().getName(),
                        d.getSpecialization(),
                        d.getIsAvailable(),
                        d.getAvailableTime()
                ))
                .toList();
    }
    @Transactional
    public AppointmentResponse bookAppointment(AppointmentBookingRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        if (!doctor.getDepartment().getId().equals(department.getId())) {
            throw new RuntimeException("Doctor does not belong to the selected department");
        }

        // Auto link if not linked
        if (!patientDepartmentDoctorRepository.existsByPatientIdAndDepartmentIdAndDoctorIdAndAdminId(
                request.getPatientId(), request.getDepartmentId(), request.getDoctorId(), getAdminId())) {
            PatientDepartmentDoctor pdd = new PatientDepartmentDoctor(patient, department, doctor);
            pdd.setAdminId(getAdminId());
            patientDepartmentDoctorRepository.save(pdd);
        }

        Appointment appointment = new Appointment(
                patient,
                doctor,
                department,
                request.getAppointmentDate(),
                request.getTimeSlot(),
                AppointmentStatus.BOOKED
        );

        appointment.setAdminId(getAdminId());
        appointment = appointmentRepository.save(appointment);

        return mapToAppointmentResponse(appointment);
    }

    public List<AppointmentResponse> getTodayAppointments(String dateStr) {
        LocalDate date = (dateStr != null && !dateStr.isBlank()) ? LocalDate.parse(dateStr) : LocalDate.now();
        System.out.println("DEBUG - Receptionist fetching appointments for date: " + date);
        return appointmentRepository.findByAppointmentDateAndAdminId(date, getAdminId()).stream()
                .map(this::mapToAppointmentResponse)
                .toList();
    }

    public AppointmentResponse updateAppointmentStatus(Long appointmentId, AppointmentStatus status) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        appointment.setStatus(status);
        appointment = appointmentRepository.save(appointment);

        return mapToAppointmentResponse(appointment);
    }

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

    public List<PatientResponse> searchPatients(String query) {
        if (query == null || query.isBlank()) {
            return getAllPatients();
        }
        String q = query.trim();
        return patientRepository.searchByAdminId(q, getAdminId()).stream()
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

        for (Appointment a : appointments) {
            String presText = prescriptions.stream()
                    .filter(pr -> pr.getAppointment() != null && pr.getAppointment().getId().equals(a.getId()))
                    .map(pr -> "Diagnosis: " + pr.getDiagnosis() + " | Meds: " + pr.getMedicines())
                    .findFirst()
                    .orElse(null);

            visits.add(new PatientDetailResponse.VisitDetail(
                    a.getAppointmentDate().toString(),
                    a.getDoctor().getUser().getName(),
                    a.getDepartment().getName(),
                    a.getStatus().name(),
                    presText
            ));
        }
        List<com.hms.entity.NextVisit> rawNextVisits = nextVisitRepository.findByPatientIdAndAdminIdOrderByNextVisitDateAsc(patientId, getAdminId());
        List<com.hms.dto.NextVisitResponse> nextVisits = rawNextVisits.stream().map(nv -> new com.hms.dto.NextVisitResponse(
                nv.getId(),
                nv.getPatient().getId(),
                nv.getPatient().getUser().getName(),
                nv.getPatient().getUniquePatientCode(),
                nv.getDoctor().getId(),
                nv.getDoctor().getUser().getName(),
                nv.getNextVisitDate(),
                nv.getNotes()
        )).toList();

        return new PatientDetailResponse(pResp, assignments, visits, nextVisits);
    }

    private AppointmentResponse mapToAppointmentResponse(Appointment app) {
        return new AppointmentResponse(
                app.getId(),
                app.getPatient().getId(),
                app.getPatient().getUser().getName(),
                app.getPatient().getUniquePatientCode(),
                app.getDoctor().getId(),
                app.getDoctor().getUser().getName(),
                app.getDepartment().getId(),
                app.getDepartment().getName(),
                app.getAppointmentDate(),
                app.getTimeSlot(),
                app.getStatus()
        );
    }
}
