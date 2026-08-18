package com.hms.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "patients")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
    private User user;

    @Column(name = "unique_patient_code", nullable = false, unique = true)
    private String uniquePatientCode;

    private Integer age;
    private String gender;
    private String address;

    @Column(name = "admin_id")
    private Long adminId;

    public Patient() {
    }

    public Patient(User user, String uniquePatientCode, Integer age, String gender, String address) {
        this.user = user;
        this.uniquePatientCode = uniquePatientCode;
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

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getUniquePatientCode() {
        return uniquePatientCode;
    }

    public void setUniquePatientCode(String uniquePatientCode) {
        this.uniquePatientCode = uniquePatientCode;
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

    public Long getAdminId() {
        return adminId;
    }

    public void setAdminId(Long adminId) {
        this.adminId = adminId;
    }
}
