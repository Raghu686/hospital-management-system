package com.hms.dto;

public class DoctorRequest {
    private String name;
    private String mobileNumber;
    private String password;
    private Long departmentId;
    private String specialization;
    private String availableTime;

    public DoctorRequest() {
    }

    public DoctorRequest(String name, String mobileNumber, String password, Long departmentId, String specialization, String availableTime) {
        this.name = name;
        this.mobileNumber = mobileNumber;
        this.password = password;
        this.departmentId = departmentId;
        this.specialization = specialization;
        this.availableTime = availableTime;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getMobileNumber() {
        return mobileNumber;
    }

    public void setMobileNumber(String mobileNumber) {
        this.mobileNumber = mobileNumber;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public String getAvailableTime() {
        return availableTime;
    }

    public void setAvailableTime(String availableTime) {
        this.availableTime = availableTime;
    }
}
