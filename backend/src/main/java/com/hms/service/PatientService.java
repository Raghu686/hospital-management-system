package com.hms.service;

import com.hms.dto.*;
import com.hms.entity.*;
import com.hms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PatientService {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private PatientDepartmentDoctorRepository patientDepartmentDoctorRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private NextVisitRepository nextVisitRepository;

    private Long getAdminId() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof com.hms.security.UserPrincipal) {
            return ((com.hms.security.UserPrincipal) auth.getPrincipal()).getAdminId();
        }
        return null;
    }

    public PatientResponse getPatientProfile(Long patientUserId) {
        Patient patient = patientRepository.findByUserId(patientUserId)
                .orElseThrow(() -> new RuntimeException("Patient profile not found for user ID: " + patientUserId));

        return new PatientResponse(
                patient.getId(),
                patient.getUser().getId(),
                patient.getUniquePatientCode(),
                patient.getUser().getName(),
                patient.getUser().getMobileNumber(),
                patient.getAge(),
                patient.getGender(),
                patient.getAddress()
        );
    }

    public List<DoctorResponse> getMyDoctors(Long patientUserId) {
        Patient patient = patientRepository.findByUserId(patientUserId)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));

        List<PatientDepartmentDoctor> pdds = patientDepartmentDoctorRepository.findByPatientIdAndAdminId(patient.getId(), patient.getAdminId());

        return pdds.stream()
                .map(pdd -> new DoctorResponse(
                        pdd.getDoctor().getId(),
                        pdd.getDoctor().getUser().getId(),
                        pdd.getDoctor().getUser().getName(),
                        pdd.getDoctor().getUser().getMobileNumber(),
                        pdd.getDepartment().getId(),
                        pdd.getDepartment().getName(),
                        pdd.getDoctor().getSpecialization(),
                        pdd.getDoctor().getIsAvailable(),
                        pdd.getDoctor().getAvailableTime()
                ))
                .distinct()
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
    public AppointmentResponse bookAppointment(Long patientUserId, AppointmentBookingRequest request) {
        Patient patient = patientRepository.findByUserId(patientUserId)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        Department department = departmentRepository.findById(request.getDepartmentId() != null ? request.getDepartmentId() : doctor.getDepartment().getId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        if (!patientDepartmentDoctorRepository.existsByPatientIdAndDepartmentIdAndDoctorIdAndAdminId(
                patient.getId(), department.getId(), doctor.getId(), patient.getAdminId())) {
            PatientDepartmentDoctor pdd = new PatientDepartmentDoctor(patient, department, doctor);
            pdd.setAdminId(patient.getAdminId());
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
        appointment.setAdminId(patient.getAdminId());

        appointment = appointmentRepository.save(appointment);

        return mapToAppointmentResponse(appointment);
    }

    public List<AppointmentResponse> getMyAppointments(Long patientUserId) {
        Patient patient = patientRepository.findByUserId(patientUserId)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));

        return appointmentRepository.findByPatientIdAndAdminId(patient.getId(), patient.getAdminId()).stream()
                .map(this::mapToAppointmentResponse)
                .toList();
    }

    public List<PrescriptionResponse> getMyPrescriptions(Long patientUserId) {
        System.out.println("DEBUG - getMyPrescriptions invoked. patientUserId=" + patientUserId);
        
        Patient patient = patientRepository.findByUserId(patientUserId)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));
                
        System.out.println("DEBUG - found Patient entity. patientId=" + patient.getId() + ", adminId=" + patient.getAdminId());

        return prescriptionRepository.findByPatientIdAndAdminIdOrderByCreatedDateDesc(patient.getId(), patient.getAdminId()).stream()
                .map(p -> new PrescriptionResponse(
                        p.getId(),
                        p.getPatient().getId(),
                        p.getPatient().getUser().getName(),
                        p.getPatient().getUniquePatientCode(),
                        p.getDoctor().getId(),
                        p.getDoctor().getUser().getName(),
                        p.getAppointment() != null ? p.getAppointment().getId() : null,
                        p.getDiagnosis(),
                        p.getMedicines(),
                        p.getNotes(),
                        p.getCreatedDate()
                ))
                .toList();
    }

    public List<NextVisitResponse> getMyNextVisits(Long patientUserId) {
        Patient patient = patientRepository.findByUserId(patientUserId)
                .orElseThrow(() -> new RuntimeException("Patient profile not found"));

        return nextVisitRepository.findByPatientIdAndAdminIdOrderByNextVisitDateAsc(patient.getId(), patient.getAdminId()).stream()
                .map(nv -> new NextVisitResponse(
                        nv.getId(),
                        nv.getPatient().getId(),
                        nv.getPatient().getUser().getName(),
                        nv.getPatient().getUniquePatientCode(),
                        nv.getDoctor().getId(),
                        nv.getDoctor().getUser().getName(),
                        nv.getNextVisitDate(),
                        nv.getNotes()
                ))
                .toList();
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
