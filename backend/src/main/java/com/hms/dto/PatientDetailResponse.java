package com.hms.dto;

import java.util.List;

public class PatientDetailResponse {
    private PatientResponse patient;
    private List<AssignmentDetail> assignments;
    private List<VisitDetail> visitHistory;
    private List<NextVisitResponse> nextVisits;

    public PatientDetailResponse() {
    }

    public PatientDetailResponse(PatientResponse patient, List<AssignmentDetail> assignments, List<VisitDetail> visitHistory, List<NextVisitResponse> nextVisits) {
        this.patient = patient;
        this.assignments = assignments;
        this.visitHistory = visitHistory;
        this.nextVisits = nextVisits;
    }

    public PatientResponse getPatient() {
        return patient;
    }

    public void setPatient(PatientResponse patient) {
        this.patient = patient;
    }

    public List<AssignmentDetail> getAssignments() {
        return assignments;
    }

    public void setAssignments(List<AssignmentDetail> assignments) {
        this.assignments = assignments;
    }

    public List<VisitDetail> getVisitHistory() {
        return visitHistory;
    }

    public void setVisitHistory(List<VisitDetail> visitHistory) {
        this.visitHistory = visitHistory;
    }

    public List<NextVisitResponse> getNextVisits() {
        return nextVisits;
    }

    public void setNextVisits(List<NextVisitResponse> nextVisits) {
        this.nextVisits = nextVisits;
    }

    public static class AssignmentDetail {
        private Long departmentId;
        private String departmentName;
        private Long doctorId;
        private String doctorName;
        private String specialization;

        public AssignmentDetail() {
        }

        public AssignmentDetail(Long departmentId, String departmentName, Long doctorId, String doctorName, String specialization) {
            this.departmentId = departmentId;
            this.departmentName = departmentName;
            this.doctorId = doctorId;
            this.doctorName = doctorName;
            this.specialization = specialization;
        }

        public Long getDepartmentId() {
            return departmentId;
        }

        public void setDepartmentId(Long departmentId) {
            this.departmentId = departmentId;
        }

        public String getDepartmentName() {
            return departmentName;
        }

        public void setDepartmentName(String departmentName) {
            this.departmentName = departmentName;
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

        public String getSpecialization() {
            return specialization;
        }

        public void setSpecialization(String specialization) {
            this.specialization = specialization;
        }
    }

    public static class VisitDetail {
        private String date;
        private String doctorName;
        private String departmentName;
        private String status;
        private String prescriptionText;

        public VisitDetail() {
        }

        public VisitDetail(String date, String doctorName, String departmentName, String status, String prescriptionText) {
            this.date = date;
            this.doctorName = doctorName;
            this.departmentName = departmentName;
            this.status = status;
            this.prescriptionText = prescriptionText;
        }

        public String getDate() {
            return date;
        }

        public void setDate(String date) {
            this.date = date;
        }

        public String getDoctorName() {
            return doctorName;
        }

        public void setDoctorName(String doctorName) {
            this.doctorName = doctorName;
        }

        public String getDepartmentName() {
            return departmentName;
        }

        public void setDepartmentName(String departmentName) {
            this.departmentName = departmentName;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getPrescriptionText() {
            return prescriptionText;
        }

        public void setPrescriptionText(String prescriptionText) {
            this.prescriptionText = prescriptionText;
        }
    }
}
