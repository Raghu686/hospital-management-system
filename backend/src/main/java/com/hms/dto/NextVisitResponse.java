package com.hms.dto;

import java.time.LocalDate;

public class NextVisitResponse {
    private Long id;
    private Long patientId;
    private String patientName;
    private String patientCode;
    private Long doctorId;
    private String doctorName;
    private LocalDate nextVisitDate;
    private String notes;

    public NextVisitResponse() {
    }

    public NextVisitResponse(Long id, Long patientId, String patientName, String patientCode, Long doctorId, String doctorName, LocalDate nextVisitDate, String notes) {
        this.id = id;
        this.patientId = patientId;
        this.patientName = patientName;
        this.patientCode = patientCode;
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.nextVisitDate = nextVisitDate;
        this.notes = notes;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public String getPatientCode() {
        return patientCode;
    }

    public void setPatientCode(String patientCode) {
        this.patientCode = patientCode;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public LocalDate getNextVisitDate() {
        return nextVisitDate;
    }

    public void setNextVisitDate(LocalDate nextVisitDate) {
        this.nextVisitDate = nextVisitDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
