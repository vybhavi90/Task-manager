package com.taskmanager.service;

import com.taskmanager.dto.TaskMapper;
import com.taskmanager.dto.TaskRequestDTO;
import com.taskmanager.dto.TaskResponseDTO;
import com.taskmanager.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    public List<TaskResponseDTO> getAllTasks() {
        return taskRepository.findAll().stream()
                .map(TaskMapper::toResponse)
                .collect(Collectors.toList());
    }

    public Optional<TaskResponseDTO> getTaskById(Long id) {
        return taskRepository.findById(id).map(TaskMapper::toResponse);
    }

    public TaskResponseDTO createTask(TaskRequestDTO dto) {
        return TaskMapper.toResponse(taskRepository.save(TaskMapper.toEntity(dto)));
    }

    public Optional<TaskResponseDTO> updateTask(Long id, TaskRequestDTO dto) {
        return taskRepository.findById(id).map(existing -> {
            existing.setTitle(dto.getTitle());
            existing.setDescription(dto.getDescription());
            existing.setStatus(dto.getStatus() != null ? dto.getStatus() : existing.getStatus());
            existing.setDueDate(dto.getDueDate());
            return TaskMapper.toResponse(taskRepository.save(existing));
        });
    }

    public boolean deleteTask(Long id) {
        if (taskRepository.existsById(id)) {
            taskRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
