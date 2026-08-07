package com.taskmanager.dto;

import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class TaskMapperTest {

    @Test
    void toResponse_shouldMapAllFields() {
        Task task = new Task();
        task.setId(1L);
        task.setTitle("Test Title");
        task.setDescription("Test Description");
        task.setStatus(TaskStatus.IN_PROGRESS);
        task.setDueDate(LocalDate.of(2025, 6, 15));

        TaskResponseDTO dto = TaskMapper.toResponse(task);

        assertEquals(1L, dto.getId());
        assertEquals("Test Title", dto.getTitle());
        assertEquals("Test Description", dto.getDescription());
        assertEquals(TaskStatus.IN_PROGRESS, dto.getStatus());
        assertEquals(LocalDate.of(2025, 6, 15), dto.getDueDate());
    }

    @Test
    void toResponse_shouldHandleNullOptionalFields() {
        Task task = new Task();
        task.setId(2L);
        task.setTitle("Minimal Task");
        task.setStatus(TaskStatus.TODO);

        TaskResponseDTO dto = TaskMapper.toResponse(task);

        assertEquals(2L, dto.getId());
        assertEquals("Minimal Task", dto.getTitle());
        assertNull(dto.getDescription());
        assertNull(dto.getDueDate());
    }

    @Test
    void toEntity_shouldMapAllFields() {
        TaskRequestDTO dto = new TaskRequestDTO();
        dto.setTitle("Entity Title");
        dto.setDescription("Entity Description");
        dto.setStatus(TaskStatus.DONE);
        dto.setDueDate(LocalDate.of(2025, 3, 20));

        Task task = TaskMapper.toEntity(dto);

        assertEquals("Entity Title", task.getTitle());
        assertEquals("Entity Description", task.getDescription());
        assertEquals(TaskStatus.DONE, task.getStatus());
        assertEquals(LocalDate.of(2025, 3, 20), task.getDueDate());
    }

    @Test
    void toEntity_withNullStatus_shouldDefaultToTODO() {
        TaskRequestDTO dto = new TaskRequestDTO();
        dto.setTitle("Default Status Task");
        dto.setStatus(null);

        Task task = TaskMapper.toEntity(dto);

        assertEquals(TaskStatus.TODO, task.getStatus());
    }

    @Test
    void toEntity_withExplicitStatus_shouldKeepProvidedStatus() {
        TaskRequestDTO dto = new TaskRequestDTO();
        dto.setTitle("In Progress Task");
        dto.setStatus(TaskStatus.IN_PROGRESS);

        Task task = TaskMapper.toEntity(dto);

        assertEquals(TaskStatus.IN_PROGRESS, task.getStatus());
    }
}
