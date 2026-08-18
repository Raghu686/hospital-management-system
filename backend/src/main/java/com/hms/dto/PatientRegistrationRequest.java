package com.hms.dto;

import java.util.List;

public class PatientRegistrationRequest {
    private String name;
    private String mobileNumber;
    private String password;
    private Integer age;
    private String gender;
    private String address;
    private List<AssignmentItem> assignments;

    public PatientRegistrationRequest() {
    }

    public PatientRegistrationRequest(String name, String mobileNumber, Integer age, String gender, String address) {
        this.name = name;
        this.mobileNumber = mobileNumber;
        this.age = age;
        this.gender = gender;
        this.address = address;
    }

    public PatientRegistrationRequest(String name, String mobileNumber, String password, Integer age, String gender, String address) {
        this.name = name;
        this.mobileNumber = mobileNumber;
        this.password = password;
        this.age = age;
        this.gender = gender;
        this.address = address;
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

    public List<AssignmentItem> getAssignments() {
        return assignments;
    }

    public void setAssignments(List<AssignmentItem> assignments) {
        this.assignments = assignments;
    }

    public static class AssignmentItem {
        private Long departmentId;
        private Long doctorId;

        public AssignmentItem() {
        }

        public AssignmentItem(Long departmentId, Long doctorId) {
            this.departmentId = departmentId;
            this.doctorId = doctorId;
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
}
