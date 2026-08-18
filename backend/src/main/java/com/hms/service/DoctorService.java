package com.hms.service;

import com.hms.dto.*;
import com.hms.entity.*;
import com.hms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DoctorService {

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private PrescriptionRepository prescriptionRepository;

    @Autowired
    private NextVisitRepository nextVisitRepository;

    public DoctorResponse updateAvailability(Long doctorUserId, AvailabilityUpdateRequest request) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found for user ID: " + doctorUserId));

        if (request.getIsAvailable() != null) {
            doctor.setIsAvailable(request.getIsAvailable());
        }
        if (request.getAvailableTime() != null) {
            doctor.setAvailableTime(request.getAvailableTime());
        }
        
        System.out.println("DEBUG - Doctor availability updated to: " + doctor.getIsAvailable() + " " + doctor.getAvailableTime());

        doctor = doctorRepository.save(doctor);

        return mapToDoctorResponse(doctor);
    }

    public DoctorResponse getDoctorProfile(Long doctorUserId) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found for user ID: " + doctorUserId));
        return mapToDoctorResponse(doctor);
    }

    public List<AppointmentResponse> getTodayAppointments(Long doctorUserId) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor not found for user ID: " + doctorUserId));

        System.out.println("DEBUG - Doctor fetching today's appointments for date: " + LocalDate.now());
        return appointmentRepository.findByDoctorIdAndAppointmentDateAndAdminId(doctor.getId(), LocalDate.now(), doctor.getAdminId()).stream()
                .map(this::mapToAppointmentResponse)
                .toList();
    }

    @Transactional
    public PrescriptionResponse addPrescription(Long doctorUserId, PrescriptionRequest request) {
        System.out.println("DEBUG - addPrescription invoked. doctorUserId=" + doctorUserId + ", request.patientId=" + request.getPatientId() + ", request.appointmentId=" + request.getAppointmentId());
        
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Appointment appointment = null;
        if (request.getAppointmentId() != null) {
            appointment = appointmentRepository.findById(request.getAppointmentId()).orElse(null);
            if (appointment != null) {
                appointment.setStatus(AppointmentStatus.COMPLETED);
                appointmentRepository.save(appointment);
            }
        }

        // Find the active appointment for today for this patient to mark it as COMPLETED
        if (appointment == null) {
            List<Appointment> todaysAppts = appointmentRepository.findByDoctorIdAndAppointmentDateAndAdminId(doctor.getId(), LocalDate.now(), doctor.getAdminId());
            appointment = todaysAppts.stream()
                    .filter(a -> a.getPatient().getId().equals(request.getPatientId()) && a.getStatus() != AppointmentStatus.COMPLETED)
                    .findFirst().orElse(null);
        }

        if (appointment != null) {
            appointment.setStatus(AppointmentStatus.COMPLETED);
            appointmentRepository.save(appointment);
        }

        Prescription prescription = new Prescription(
                patient,
                doctor,
                appointment,
                request.getDiagnosis(),
                request.getMedicines(),
                request.getNotes(),
                LocalDateTime.now()
        );
        prescription.setAdminId(doctor.getAdminId());

        prescription = prescriptionRepository.save(prescription);

        return mapToPrescriptionResponse(prescription);
    }

    @Transactional
    public PrescriptionResponse updatePrescription(Long doctorUserId, Long prescriptionId, PrescriptionRequest request) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));

        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new RuntimeException("Prescription not found"));

        if (!prescription.getDoctor().getId().equals(doctor.getId())) {
            throw new RuntimeException("You do not have permission to edit this prescription");
        }

        prescription.setDiagnosis(request.getDiagnosis());
        prescription.setMedicines(request.getMedicines());
        prescription.setNotes(request.getNotes());

        prescription = prescriptionRepository.save(prescription);
        return mapToPrescriptionResponse(prescription);
    }

    @Transactional
    public void deletePrescription(Long doctorUserId, Long prescriptionId) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));

        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new RuntimeException("Prescription not found"));

        if (!prescription.getDoctor().getId().equals(doctor.getId())) {
            throw new RuntimeException("You do not have permission to delete this prescription");
        }

        prescriptionRepository.delete(prescription);
    }

    public Map<String, Object> getPatientHistory(Long patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        List<AppointmentResponse> appointments = appointmentRepository.findByPatientIdAndAdminId(patientId, patient.getAdminId()).stream()
                .map(this::mapToAppointmentResponse)
                .toList();

        List<PrescriptionResponse> prescriptions = prescriptionRepository.findByPatientIdAndAdminIdOrderByCreatedDateDesc(patientId, patient.getAdminId()).stream()
                .map(this::mapToPrescriptionResponse)
                .toList();

        List<NextVisitResponse> nextVisits = nextVisitRepository.findByPatientIdAndAdminIdOrderByNextVisitDateDesc(patientId, patient.getAdminId()).stream()
                .map(this::mapToNextVisitResponse)
                .toList();

        Map<String, Object> history = new HashMap<>();
        history.put("patient", new PatientResponse(
                patient.getId(),
                patient.getUser().getId(),
                patient.getUniquePatientCode(),
                patient.getUser().getName(),
                patient.getUser().getMobileNumber(),
                patient.getAge(),
                patient.getGender(),
                patient.getAddress()
        ));
        history.put("appointments", appointments);
        history.put("prescriptions", prescriptions);
        history.put("nextVisits", nextVisits);

        return history;
    }

    @Transactional
    public NextVisitResponse scheduleNextVisit(Long doctorUserId, NextVisitRequest request) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        // Also mark appointment completed if found
        List<Appointment> todaysAppts = appointmentRepository.findByDoctorIdAndAppointmentDateAndAdminId(doctor.getId(), LocalDate.now(), doctor.getAdminId());
        Appointment appointment = todaysAppts.stream()
                .filter(a -> a.getPatient().getId().equals(request.getPatientId()) && a.getStatus() != AppointmentStatus.COMPLETED)
                .findFirst().orElse(null);
        if (appointment != null) {
            appointment.setStatus(AppointmentStatus.COMPLETED);
            appointmentRepository.save(appointment);
        }

        NextVisit nextVisit = new NextVisit(
                patient,
                doctor,
                request.getNextVisitDate(),
                request.getNotes()
        );
        nextVisit.setAdminId(doctor.getAdminId());

        nextVisit = nextVisitRepository.save(nextVisit);

        return mapToNextVisitResponse(nextVisit);
    }

    @Transactional
    public NextVisitResponse updateNextVisit(Long doctorUserId, Long nextVisitId, NextVisitRequest request) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));

        NextVisit nextVisit = nextVisitRepository.findById(nextVisitId)
                .orElseThrow(() -> new RuntimeException("NextVisit not found"));

        if (!nextVisit.getDoctor().getId().equals(doctor.getId())) {
            throw new RuntimeException("You do not have permission to edit this next visit");
        }

        nextVisit.setNextVisitDate(request.getNextVisitDate());
        nextVisit.setNotes(request.getNotes());

        nextVisit = nextVisitRepository.save(nextVisit);
        return mapToNextVisitResponse(nextVisit);
    }

    @Transactional
    public void deleteNextVisit(Long doctorUserId, Long nextVisitId) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new RuntimeException("Doctor profile not found"));

        NextVisit nextVisit = nextVisitRepository.findById(nextVisitId)
                .orElseThrow(() -> new RuntimeException("NextVisit not found"));

        if (!nextVisit.getDoctor().getId().equals(doctor.getId())) {
            throw new RuntimeException("You do not have permission to delete this next visit");
        }

        nextVisitRepository.delete(nextVisit);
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

    private PrescriptionResponse mapToPrescriptionResponse(Prescription p) {
        return new PrescriptionResponse(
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
        );
    }

    private NextVisitResponse mapToNextVisitResponse(NextVisit nv) {
        return new NextVisitResponse(
                nv.getId(),
                nv.getPatient().getId(),
                nv.getPatient().getUser().getName(),
                nv.getPatient().getUniquePatientCode(),
                nv.getDoctor().getId(),
                nv.getDoctor().getUser().getName(),
                nv.getNextVisitDate(),
                nv.getNotes()
        );
    }
}
