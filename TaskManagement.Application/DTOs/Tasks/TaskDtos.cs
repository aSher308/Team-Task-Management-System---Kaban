using System.ComponentModel.DataAnnotations;

namespace TaskManagement.Application.DTOs.Tasks
{
    public class CreateTaskDto
    {
        public int ProjectId { get; set; }
        [Required]
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = "medium";
        public DateTime? DueDate { get; set; }
        public int? AssignedUserId { get; set; }
        public string Tags { get; set; } = string.Empty;
    }

    public class UpdateTaskStatusDto
    {
        public string Status { get; set; } = string.Empty; // todo, in-progress, review, done
    }

    public class TaskDto
    {
        public int Id { get; set; }
        public int ProjectId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public DateTime? DueDate { get; set; }
        public int? AssignedUserId { get; set; }
        public string? AssignedUserName { get; set; }
        public string Tags { get; set; } = string.Empty;
    }

    public class ActivityLogDto
    {
        public int Id { get; set; }
        public int? UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public string? TaskTitle { get; set; }
        public string? ProjectName { get; set; }
        public string Target { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; }
    }
}
