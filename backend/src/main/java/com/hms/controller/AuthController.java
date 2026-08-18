package com.hms.controller;

import com.hms.dto.LoginRequest;
import com.hms.dto.LoginResponse;
import com.hms.dto.PatientLoginRequest;
import com.hms.dto.PatientRegistrationRequest;
import com.hms.dto.PatientResponse;
import com.hms.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest loginRequest) {
        return ResponseEntity.ok(authService.login(loginRequest));
    }

    @PostMapping("/register-hospital")
    public ResponseEntity<com.hms.dto.AdminResponse> registerHospital(@RequestBody com.hms.dto.HospitalRegistrationRequest request) {
        return ResponseEntity.ok(authService.registerHospital(request));
    }

    @PostMapping("/patient-login")
    public ResponseEntity<LoginResponse> patientLogin(@RequestBody PatientLoginRequest loginRequest) {
        return ResponseEntity.ok(authService.patientLogin(loginRequest));
    }
}
