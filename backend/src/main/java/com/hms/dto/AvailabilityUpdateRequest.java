package com.hms.dto;

public class AvailabilityUpdateRequest {
    private Boolean isAvailable;
    private String availableTime;

    public AvailabilityUpdateRequest() {
    }

    public AvailabilityUpdateRequest(Boolean isAvailable, String availableTime) {
        this.isAvailable = isAvailable;
        this.availableTime = availableTime;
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
