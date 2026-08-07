package com.taskmanager.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import java.util.Map;

@Schema(description = "Error response returned when a request fails")
public class ErrorResponse {

    @Schema(description = "HTTP status code", example = "404")
    private final int status;

    @Schema(description = "Human-readable error message", example = "Task not found with id: 42")
    private final String message;

    @Schema(description = "Timestamp when the error occurred", example = "2026-07-31T10:15:30")
    private final LocalDateTime timestamp;

    @Schema(description = "Field-level validation errors (present only on 400 responses)", nullable = true,
            example = "{\"title\": \"Title is required\"}")
    private final Map<String, String> errors;

    public ErrorResponse(int status, String message) {
        this(status, message, null);
    }

    public ErrorResponse(int status, String message, Map<String, String> errors) {
        this.status = status;
        this.message = message;
        this.timestamp = LocalDateTime.now();
        this.errors = errors;
    }

    public int getStatus() { return status; }
    public String getMessage() { return message; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public Map<String, String> getErrors() { return errors; }
}
