using System.ComponentModel.DataAnnotations;

namespace TaskManagement.Domain.Entities
{
    public class ActivityLog
    {
        public int Id { get; set; }

        public int? UserId { get; set; } // Nullable if system action or user deleted
        public string UserName { get; set; } = "System";

        [Required]
        public string Action { get; set; } = string.Empty; // "Created Project", "Moved Task"

        public string Target { get; set; } = string.Empty; // "Project X", "Task Y"

        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    }
}
