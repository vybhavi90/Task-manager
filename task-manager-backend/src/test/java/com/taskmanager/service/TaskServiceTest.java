package com.taskmanager.service;

import com.taskmanager.dto.TaskRequestDTO;
import com.taskmanager.dto.TaskResponseDTO;
import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import com.taskmanager.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TaskService taskService;

    private Task task;
    private TaskRequestDTO dto;

    @BeforeEach
    void setUp() {
        task = new Task();
        task.setId(1L);
        task.setTitle("Test Task");
        task.setDescription("Test Description");
        task.setStatus(TaskStatus.TODO);
        task.setDueDate(LocalDate.of(2025, 12, 31));

        dto = new TaskRequestDTO();
        dto.setTitle("Test Task");
        dto.setDescription("Test Description");
        dto.setStatus(TaskStatus.TODO);
        dto.setDueDate(LocalDate.of(2025, 12, 31));
    }

    @Test
    void getAllTasks_shouldReturnMappedDTOs() {
        when(taskRepository.findAll()).thenReturn(List.of(task));

        List<TaskResponseDTO> result = taskService.getAllTasks();

        assertEquals(1, result.size());
        assertEquals("Test Task", result.get(0).getTitle());
        assertEquals(TaskStatus.TODO, result.get(0).getStatus());
    }

    @Test
    void getAllTasks_shouldReturnEmptyList_whenNoTasksExist() {
        when(taskRepository.findAll()).thenReturn(List.of());

        List<TaskResponseDTO> result = taskService.getAllTasks();

        assertTrue(result.isEmpty());
    }

    @Test
    void getTaskById_shouldReturnDTO_whenFound() {
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));

        Optional<TaskResponseDTO> result = taskService.getTaskById(1L);

        assertTrue(result.isPresent());
        assertEquals(1L, result.get().getId());
        assertEquals("Test Task", result.get().getTitle());
    }

    @Test
    void getTaskById_shouldReturnEmpty_whenNotFound() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<TaskResponseDTO> result = taskService.getTaskById(99L);

        assertFalse(result.isPresent());
    }

    @Test
    void createTask_shouldSaveAndReturnDTO() {
        when(taskRepository.save(any(Task.class))).thenReturn(task);

        TaskResponseDTO result = taskService.createTask(dto);

        assertNotNull(result);
        assertEquals("Test Task", result.getTitle());
        assertEquals(TaskStatus.TODO, result.getStatus());
        verify(taskRepository, times(1)).save(any(Task.class));
    }

    @Test
    void createTask_withNullStatus_shouldDefaultStatusToTODO() {
        dto.setStatus(null);
        Task savedTask = new Task();
        savedTask.setId(2L);
        savedTask.setTitle("Test Task");
        savedTask.setStatus(TaskStatus.TODO);
        when(taskRepository.save(any(Task.class))).thenReturn(savedTask);

        TaskResponseDTO result = taskService.createTask(dto);

        assertEquals(TaskStatus.TODO, result.getStatus());
    }

    @Test
    void updateTask_shouldUpdateAndReturnDTO_whenFound() {
        dto.setTitle("Updated Title");
        dto.setStatus(TaskStatus.IN_PROGRESS);
        Task updated = new Task();
        updated.setId(1L);
        updated.setTitle("Updated Title");
        updated.setStatus(TaskStatus.IN_PROGRESS);
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenReturn(updated);

        Optional<TaskResponseDTO> result = taskService.updateTask(1L, dto);

        assertTrue(result.isPresent());
        assertEquals("Updated Title", result.get().getTitle());
        assertEquals(TaskStatus.IN_PROGRESS, result.get().getStatus());
    }

    @Test
    void updateTask_shouldReturnEmpty_whenNotFound() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<TaskResponseDTO> result = taskService.updateTask(99L, dto);

        assertFalse(result.isPresent());
        verify(taskRepository, never()).save(any());
    }

    @Test
    void updateTask_withNullStatus_shouldPreserveExistingStatus() {
        dto.setStatus(null);
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task));
        when(taskRepository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        Optional<TaskResponseDTO> result = taskService.updateTask(1L, dto);

        assertTrue(result.isPresent());
        assertEquals(TaskStatus.TODO, result.get().getStatus());
    }

    @Test
    void deleteTask_shouldReturnTrue_andCallDelete_whenExists() {
        when(taskRepository.existsById(1L)).thenReturn(true);

        boolean result = taskService.deleteTask(1L);

        assertTrue(result);
        verify(taskRepository, times(1)).deleteById(1L);
    }

    @Test
    void deleteTask_shouldReturnFalse_andSkipDelete_whenNotExists() {
        when(taskRepository.existsById(99L)).thenReturn(false);

        boolean result = taskService.deleteTask(99L);

        assertFalse(result);
        verify(taskRepository, never()).deleteById(any());
    }
}
