package com.hms.dto;

public class DoctorResponse {
    private Long id;
    private Long userId;
    private String name;
    private String mobileNumber;
    private Long departmentId;
    private String departmentName;
    private String specialization;
    private Boolean isAvailable;
    private String availableTime;

    public DoctorResponse() {
    }

    public DoctorResponse(Long id, Long userId, String name, String mobileNumber, Long departmentId, String departmentName, String specialization, Boolean isAvailable, String availableTime) {
        this.id = id;
        this.userId = userId;
        this.name = name;
        this.mobileNumber = mobileNumber;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.specialization = specialization;
        this.isAvailable = isAvailable;
        this.availableTime = availableTime;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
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

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public Boolean getIsAvailable() {
        return isAvailable;
    }

    public void setIsAvailable(Boolean isAvailable) {
        this.isAvailable = isAvailable;
    }

    public String getAvailableTime() {
        return availableTime;
    }

    public void setAvailableTime(String availableTime) {
        this.availableTime = availableTime;
    }
}
