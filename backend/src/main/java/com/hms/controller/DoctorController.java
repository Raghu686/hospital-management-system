package com.hms.controller;

import com.hms.dto.*;
import com.hms.security.UserPrincipal;
import com.hms.service.DoctorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/doctor")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;

    @GetMapping("/profile")
    public ResponseEntity<DoctorResponse> getProfile(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(doctorService.getDoctorProfile(userPrincipal.getId()));
    }

    @PutMapping("/availability")
    public ResponseEntity<DoctorResponse> updateAvailability(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody AvailabilityUpdateRequest request) {
        return ResponseEntity.ok(doctorService.updateAvailability(userPrincipal.getId(), request));
    }

    @GetMapping("/appointments/today")
    public ResponseEntity<List<AppointmentResponse>> getTodayAppointments(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(doctorService.getTodayAppointments(userPrincipal.getId()));
    }

    @PostMapping("/prescriptions")
    public ResponseEntity<PrescriptionResponse> addPrescription(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody PrescriptionRequest request) {
        return ResponseEntity.ok(doctorService.addPrescription(userPrincipal.getId(), request));
    }

    @PutMapping("/prescriptions/{id}")
    public ResponseEntity<PrescriptionResponse> updatePrescription(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @RequestBody PrescriptionRequest request) {
        return ResponseEntity.ok(doctorService.updatePrescription(userPrincipal.getId(), id, request));
    }

    @DeleteMapping("/prescriptions/{id}")
    public ResponseEntity<Void> deletePrescription(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        doctorService.deletePrescription(userPrincipal.getId(), id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/patients/{patientId}/history")
    public ResponseEntity<Map<String, Object>> getPatientHistory(@PathVariable Long patientId) {
        return ResponseEntity.ok(doctorService.getPatientHistory(patientId));
    }

    @PostMapping("/next-visits")
    public ResponseEntity<NextVisitResponse> scheduleNextVisit(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody NextVisitRequest request) {
        return ResponseEntity.ok(doctorService.scheduleNextVisit(userPrincipal.getId(), request));
    }

    @PutMapping("/next-visits/{id}")
    public ResponseEntity<NextVisitResponse> updateNextVisit(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id,
            @RequestBody NextVisitRequest request) {
        return ResponseEntity.ok(doctorService.updateNextVisit(userPrincipal.getId(), id, request));
    }

    @DeleteMapping("/next-visits/{id}")
    public ResponseEntity<Void> deleteNextVisit(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long id) {
        doctorService.deleteNextVisit(userPrincipal.getId(), id);
        return ResponseEntity.ok().build();
    }
}
