package com.hms.dto;

public class ReceptionistResponse {
    private Long id;
    private Long userId;
    private String name;
    private String mobileNumber;

    public ReceptionistResponse() {
    }

    public ReceptionistResponse(Long id, Long userId, String name, String mobileNumber) {
        this.id = id;
        this.userId = userId;
        this.name = name;
        this.mobileNumber = mobileNumber;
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
}
