package com.taskmanager.dto;

import com.taskmanager.model.TaskStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;

@Schema(description = "Task resource returned by the API")
public class TaskResponseDTO {

    @Schema(description = "Unique identifier of the task", example = "1")
    private Long id;

    @Schema(description = "Title of the task", example = "Fix login bug")
    private String title;

    @Schema(description = "Longer description of the task", example = "Users cannot log in when 2FA is enabled")
    private String description;

    @Schema(description = "Current status of the task", example = "IN_PROGRESS", allowableValues = {"TODO", "IN_PROGRESS", "DONE"})
    private TaskStatus status;

    @Schema(description = "Due date in ISO-8601 format (yyyy-MM-dd)", example = "2026-08-15")
    private LocalDate dueDate;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
}
