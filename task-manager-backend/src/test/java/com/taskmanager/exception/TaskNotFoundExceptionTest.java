package com.taskmanager.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TaskNotFoundExceptionTest {

    @Test
    void constructor_shouldSetMessageWithId() {
        TaskNotFoundException ex = new TaskNotFoundException(7L);

        assertEquals("Task not found with id: 7", ex.getMessage());
    }

    @Test
    void isRuntimeException() {
        TaskNotFoundException ex = new TaskNotFoundException(1L);

        assertInstanceOf(RuntimeException.class, ex);
    }
}
