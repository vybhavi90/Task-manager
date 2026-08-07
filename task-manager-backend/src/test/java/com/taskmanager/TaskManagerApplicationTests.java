package com.taskmanager;

import com.taskmanager.dto.TaskRequestDTO;
import com.taskmanager.dto.TaskResponseDTO;
import com.taskmanager.model.TaskStatus;
import com.taskmanager.service.TaskService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class TaskManagerApplicationTests {

    @Autowired
    private TaskService taskService;

    @Test
    void contextLoads() {
    }

    @Test
    void createTask_shouldPersistAndReturnTask() {
        TaskRequestDTO dto = new TaskRequestDTO();
        dto.setTitle("Test Task");
        dto.setDescription("Test Description");
        dto.setStatus(TaskStatus.TODO);

        TaskResponseDTO saved = taskService.createTask(dto);

        assertNotNull(saved.getId());
        assertEquals("Test Task", saved.getTitle());
        assertEquals(TaskStatus.TODO, saved.getStatus());
    }

    @Test
    void getAllTasks_shouldReturnList() {
        TaskRequestDTO dto = new TaskRequestDTO();
        dto.setTitle("List Test Task");
        taskService.createTask(dto);

        List<TaskResponseDTO> tasks = taskService.getAllTasks();

        assertFalse(tasks.isEmpty());
    }

    @Test
    void updateTask_shouldModifyExistingTask() {
        TaskRequestDTO createDto = new TaskRequestDTO();
        createDto.setTitle("Original");
        createDto.setStatus(TaskStatus.TODO);
        TaskResponseDTO saved = taskService.createTask(createDto);

        TaskRequestDTO updateDto = new TaskRequestDTO();
        updateDto.setTitle("Updated");
        updateDto.setStatus(TaskStatus.IN_PROGRESS);

        Optional<TaskResponseDTO> result = taskService.updateTask(saved.getId(), updateDto);

        assertTrue(result.isPresent());
        assertEquals("Updated", result.get().getTitle());
        assertEquals(TaskStatus.IN_PROGRESS, result.get().getStatus());
    }

    @Test
    void deleteTask_shouldRemoveTask() {
        TaskRequestDTO dto = new TaskRequestDTO();
        dto.setTitle("To Delete");
        TaskResponseDTO toDelete = taskService.createTask(dto);

        boolean deleted = taskService.deleteTask(toDelete.getId());

        assertTrue(deleted);
        assertFalse(taskService.getTaskById(toDelete.getId()).isPresent());
    }

    @Test
    void deleteTask_withInvalidId_shouldReturnFalse() {
        boolean deleted = taskService.deleteTask(99999L);
        assertFalse(deleted);
    }
}
