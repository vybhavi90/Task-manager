package com.taskmanager.dto;

import com.taskmanager.model.TaskStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

@Schema(description = "Payload for creating or updating a task")
public class TaskRequestDTO {

    @Schema(description = "Short title of the task", example = "Fix login bug", requiredMode = Schema.RequiredMode.REQUIRED, maxLength = 100)
    @NotBlank(message = "Title is required")
    @Size(max = 100, message = "Title must not exceed 100 characters")
    private String title;

    @Schema(description = "Optional longer description", example = "Users cannot log in when 2FA is enabled", maxLength = 500)
    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    @Schema(description = "Task status. Defaults to TODO on creation; omitting on update retains the current value.",
            example = "IN_PROGRESS", allowableValues = {"TODO", "IN_PROGRESS", "DONE"})
    private TaskStatus status;

    @Schema(description = "Optional due date in ISO-8601 format (yyyy-MM-dd)", example = "2026-08-15")
    private LocalDate dueDate;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
}
