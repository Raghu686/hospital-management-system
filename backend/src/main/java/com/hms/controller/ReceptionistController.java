package com.hms.controller;

import com.hms.dto.*;
import com.hms.service.ReceptionistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/receptionist")
@PreAuthorize("hasRole('RECEPTIONIST')")
public class ReceptionistController {

    @Autowired
    private ReceptionistService receptionistService;

    @PostMapping("/patients")
    public ResponseEntity<PatientResponse> registerPatient(@RequestBody PatientRegistrationRequest request) {
        return ResponseEntity.ok(receptionistService.registerPatient(request));
    }

    @GetMapping("/patients")
    public ResponseEntity<List<PatientResponse>> getAllPatients() {
        return ResponseEntity.ok(receptionistService.getAllPatients());
    }

    @GetMapping("/patients/search")
    public ResponseEntity<List<PatientResponse>> searchPatients(@RequestParam(required = false, defaultValue = "") String query) {
        return ResponseEntity.ok(receptionistService.searchPatients(query));
    }

    @GetMapping("/patients/{id}/detail")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<PatientDetailResponse> getPatientDetail(@PathVariable Long id) {
        return ResponseEntity.ok(receptionistService.getPatientDetail(id));
    }

    @PostMapping("/doctors")
    public ResponseEntity<DoctorResponse> createDoctor(@RequestBody DoctorRequest request) {
        return ResponseEntity.ok(receptionistService.createDoctor(request));
    }

    @PostMapping("/assign")
    public ResponseEntity<Void> assignPatientToDepartmentDoctor(@RequestBody AssignmentRequest request) {
        receptionistService.assignPatientToDepartmentDoctor(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/doctors/by-department/{departmentId}")
    public ResponseEntity<List<DoctorResponse>> getDoctorsByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(receptionistService.getDoctorsByDepartment(departmentId));
    }

    @GetMapping("/doctors/all")
    public ResponseEntity<List<DoctorResponse>> getAllDoctors() {
        return ResponseEntity.ok(receptionistService.getAllDoctors());
    }

    @PostMapping("/appointments")
    public ResponseEntity<AppointmentResponse> bookAppointment(@RequestBody AppointmentBookingRequest request) {
        return ResponseEntity.ok(receptionistService.bookAppointment(request));
    }

    @GetMapping("/appointments/today")
    public ResponseEntity<List<AppointmentResponse>> getTodayAppointments(@RequestParam(required = false) String date) {
        return ResponseEntity.ok(receptionistService.getTodayAppointments(date));
    }

    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<AppointmentResponse> updateAppointmentStatus(@PathVariable Long id, @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(receptionistService.updateAppointmentStatus(id, request.getStatus()));
    }
}
