package com.hms.dto;

import com.hms.entity.AppointmentStatus;

public class StatusUpdateRequest {
    private AppointmentStatus status;

    public StatusUpdateRequest() {
    }

    public StatusUpdateRequest(AppointmentStatus status) {
        this.status = status;
    }

    public AppointmentStatus getStatus() {
        return status;
    }

    public void setStatus(AppointmentStatus status) {
        this.status = status;
    }
}
