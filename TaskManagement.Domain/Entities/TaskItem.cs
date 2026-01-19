using System.ComponentModel.DataAnnotations;

namespace TaskManagement.Domain.Entities
{
    public class TaskItem
    {
        public int Id { get; set; }

        public int ProjectId { get; set; }
        public Project? Project { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public string Status { get; set; } = "todo"; // todo, in-progress, review, done
        public string Priority { get; set; } = "medium"; // low, medium, high, urgent

        public string Tags { get; set; } = string.Empty;

        public DateTime? DueDate { get; set; }

        public int? AssignedUserId { get; set; }
        public User? AssignedUser { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<SubTask> SubTasks { get; set; } = new List<SubTask>();
    }
}
