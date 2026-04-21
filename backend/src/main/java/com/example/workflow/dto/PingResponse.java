package com.example.workflow.dto;

public record PingResponse(String status) {
    public static PingResponse ok() {
        return new PingResponse("ok");
    }
}
