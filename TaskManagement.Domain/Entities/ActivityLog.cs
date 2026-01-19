using System.ComponentModel.DataAnnotations;

namespace TaskManagement.Domain.Entities
{
    public class ActivityLog
    {
        public int Id { get; set; }

        public int? UserId { get; set; } // Nullable if system action or user deleted
        public string UserName { get; set; } = "System";

        [Required]
        public string Action { get; set; } = string.Empty; // Description of the action

        public string Type { get; set; } = string.Empty; // task_created, task_updated, task_completed, member_added, comment_added
        
        public string? TaskTitle { get; set; }
        public string? ProjectName { get; set; }

        public string Target { get; set; } = string.Empty;

        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    }
}
