package com.hms.dto;

import java.time.LocalDate;

public class NextVisitRequest {
    private Long patientId;
    private Long doctorId;
    private LocalDate nextVisitDate;
    private String notes;

    public NextVisitRequest() {
    }

    public NextVisitRequest(Long patientId, Long doctorId, LocalDate nextVisitDate, String notes) {
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.nextVisitDate = nextVisitDate;
        this.notes = notes;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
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
