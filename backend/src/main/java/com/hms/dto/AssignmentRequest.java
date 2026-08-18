package com.hms.dto;

public class AssignmentRequest {
    private Long patientId;
    private Long departmentId;
    private Long doctorId;

    public AssignmentRequest() {
    }

    public AssignmentRequest(Long patientId, Long departmentId, Long doctorId) {
        this.patientId = patientId;
        this.departmentId = departmentId;
        this.doctorId = doctorId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }
}
