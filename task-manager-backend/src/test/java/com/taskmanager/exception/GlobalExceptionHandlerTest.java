package com.taskmanager.exception;

import com.taskmanager.dto.ErrorResponse;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;

import jakarta.validation.Path;
import java.util.Objects;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler handler;

    @BeforeEach
    void setUp() {
        handler = new GlobalExceptionHandler();
    }

    @Test
    void handleTaskNotFound_shouldReturn404WithMessage() {
        TaskNotFoundException ex = new TaskNotFoundException(42L);

        ResponseEntity<ErrorResponse> response = handler.handleTaskNotFound(ex);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertEquals(404, Objects.requireNonNull(response.getBody()).getStatus());
        assertTrue(response.getBody().getMessage().contains("42"));
    }

    @Test
    void handleValidationErrors_shouldReturn400WithFieldErrors() {
        BeanPropertyBindingResult bindingResult =
                new BeanPropertyBindingResult(new Object(), "taskRequestDTO");
        bindingResult.addError(new FieldError("taskRequestDTO", "title", "Title is required"));
        MethodArgumentNotValidException ex =
                new MethodArgumentNotValidException(null, bindingResult);

        ResponseEntity<ErrorResponse> response = handler.handleValidationErrors(ex);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(400, Objects.requireNonNull(response.getBody()).getStatus());
        assertNotNull(response.getBody().getErrors());
        assertEquals("Title is required", response.getBody().getErrors().get("title"));
    }

    @Test
    void handleValidationErrors_shouldCollectMultipleFieldErrors() {
        BeanPropertyBindingResult bindingResult =
                new BeanPropertyBindingResult(new Object(), "taskRequestDTO");
        bindingResult.addError(new FieldError("taskRequestDTO", "title", "Title is required"));
        bindingResult.addError(new FieldError("taskRequestDTO", "description", "Too long"));
        MethodArgumentNotValidException ex =
                new MethodArgumentNotValidException(null, bindingResult);

        ResponseEntity<ErrorResponse> response = handler.handleValidationErrors(ex);

        assertEquals(2, Objects.requireNonNull(response.getBody()).getErrors().size());
    }

    @Test
    void handleConstraintViolation_shouldReturn400WithFieldErrors() {
        ConstraintViolation<?> violation = mock(ConstraintViolation.class);
        Path path = mock(Path.class);
        when(path.toString()).thenReturn("title");
        when(violation.getPropertyPath()).thenReturn(path);
        when(violation.getMessage()).thenReturn("Title is required");
        ConstraintViolationException ex = new ConstraintViolationException(Set.of(violation));

        ResponseEntity<ErrorResponse> response = handler.handleConstraintViolation(ex);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(400, Objects.requireNonNull(response.getBody()).getStatus());
        assertEquals("Validation failed", response.getBody().getMessage());
        assertEquals("Title is required", response.getBody().getErrors().get("title"));
    }

    @Test
    void handleConstraintViolation_shouldStripLeadingPathSegments() {
        ConstraintViolation<?> violation = mock(ConstraintViolation.class);
        Path path = mock(Path.class);
        when(path.toString()).thenReturn("updateTask.dto.title");
        when(violation.getPropertyPath()).thenReturn(path);
        when(violation.getMessage()).thenReturn("Title is required");
        ConstraintViolationException ex = new ConstraintViolationException(Set.of(violation));

        ResponseEntity<ErrorResponse> response = handler.handleConstraintViolation(ex);

        assertEquals("Title is required",
                Objects.requireNonNull(response.getBody()).getErrors().get("title"));
    }

    @Test
    void handleGenericError_shouldReturn500WithMessage() {
        Exception ex = new RuntimeException("Something went wrong");

        ResponseEntity<ErrorResponse> response = handler.handleGenericError(ex);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertEquals(500, Objects.requireNonNull(response.getBody()).getStatus());
        assertEquals("An unexpected error occurred", response.getBody().getMessage());
    }
}
