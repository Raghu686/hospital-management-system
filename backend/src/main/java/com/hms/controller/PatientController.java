package com.hms.controller;

import com.hms.dto.*;
import com.hms.security.UserPrincipal;
import com.hms.service.PatientService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/patient")
@PreAuthorize("hasRole('PATIENT')")
public class PatientController {

    @Autowired
    private PatientService patientService;

    @GetMapping("/profile")
    public ResponseEntity<PatientResponse> getProfile(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(patientService.getPatientProfile(userPrincipal.getId()));
    }

    @GetMapping("/my-doctors")
    public ResponseEntity<List<DoctorResponse>> getMyDoctors(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(patientService.getMyDoctors(userPrincipal.getId()));
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorResponse>> getAllDoctors() {
        return ResponseEntity.ok(patientService.getAllDoctors());
    }

    @PostMapping("/appointments")
    public ResponseEntity<AppointmentResponse> bookAppointment(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody AppointmentBookingRequest request) {
        return ResponseEntity.ok(patientService.bookAppointment(userPrincipal.getId(), request));
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentResponse>> getMyAppointments(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(patientService.getMyAppointments(userPrincipal.getId()));
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<List<PrescriptionResponse>> getMyPrescriptions(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(patientService.getMyPrescriptions(userPrincipal.getId()));
    }

    @GetMapping("/next-visits")
    public ResponseEntity<List<NextVisitResponse>> getMyNextVisits(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(patientService.getMyNextVisits(userPrincipal.getId()));
    }
}
