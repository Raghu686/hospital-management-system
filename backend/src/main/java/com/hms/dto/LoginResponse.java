package com.hms.dto;

public class LoginResponse {
    private String token;
    private String role;
    private Long userId;
    private String name;
    private String mobileNumber;

    public LoginResponse() {
    }

    public LoginResponse(String token, String role, Long userId, String name, String mobileNumber) {
        this.token = token;
        this.role = role;
        this.userId = userId;
        this.name = name;
        this.mobileNumber = mobileNumber;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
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
