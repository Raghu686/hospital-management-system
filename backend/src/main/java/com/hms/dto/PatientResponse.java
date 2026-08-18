package com.hms.dto;

public class PatientResponse {
    private Long id;
    private Long userId;
    private String uniquePatientCode;
    private String name;
    private String mobileNumber;
    private Integer age;
    private String gender;
    private String address;

    public PatientResponse() {
    }

    public PatientResponse(Long id, Long userId, String uniquePatientCode, String name, String mobileNumber, Integer age, String gender, String address) {
        this.id = id;
        this.userId = userId;
        this.uniquePatientCode = uniquePatientCode;
        this.name = name;
        this.mobileNumber = mobileNumber;
        this.age = age;
        this.gender = gender;
        this.address = address;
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

    public String getUniquePatientCode() {
        return uniquePatientCode;
    }

    public void setUniquePatientCode(String uniquePatientCode) {
        this.uniquePatientCode = uniquePatientCode;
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

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }
}
