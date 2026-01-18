using System.ComponentModel.DataAnnotations;

namespace TaskManagement.Domain.Entities
{
    public class SubTask
    {
        public int Id { get; set; }

        public int TaskItemId { get; set; }
        public TaskItem? TaskItem { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public bool IsDone { get; set; } = false;
    }
}
