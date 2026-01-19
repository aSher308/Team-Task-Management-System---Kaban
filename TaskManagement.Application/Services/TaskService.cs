using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.Tasks;
using TaskManagement.Application.Interfaces;
using TaskManagement.Domain.Entities;
using TaskManagement.Infrastructure.Data;

namespace TaskManagement.Application.Services
{
    public class TaskService : ITaskService
    {
        private readonly ApplicationDbContext _context;

        public TaskService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<TaskDto> CreateTaskAsync(int userId, CreateTaskDto dto)
        {
            var task = new TaskItem
            {
                ProjectId = dto.ProjectId,
                Title = dto.Title,
                Description = dto.Description,
                Priority = dto.Priority,
                Tags = dto.Tags,
                DueDate = dto.DueDate,
                AssignedUserId = dto.AssignedUserId,
                Status = "todo"
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            return await MapToDto(task);
        }

        public async Task<bool> UpdateTaskStatusAsync(int taskId, string status, int requestingUserId)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null) return false;

            if (task.AssignedUserId.HasValue && task.AssignedUserId != requestingUserId)
            {
                throw new UnauthorizedAccessException("You can only edit tasks assigned to you.");
            }

            task.Status = status;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<TaskDto> UpdateTaskAsync(int taskId, CreateTaskDto dto, int requestingUserId)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null) return null;

            if (task == null) return null;

            if (task.AssignedUserId.HasValue && task.AssignedUserId != requestingUserId)
            {
                throw new UnauthorizedAccessException("You can only edit tasks assigned to you.");
            }

            task.Title = dto.Title;
            task.Description = dto.Description;
            task.Priority = dto.Priority;
            task.Tags = dto.Tags;
            task.DueDate = dto.DueDate;
            task.AssignedUserId = dto.AssignedUserId;

            await _context.SaveChangesAsync();
            return await MapToDto(task);
        }

        public async Task<bool> DeleteTaskAsync(int taskId)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null) return false;

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<string?> GetTaskNameAsync(int taskId)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            return task?.Title;
        }

        public async Task<IEnumerable<TaskDto>> GetProjectTasksAsync(int projectId)
        {
            var tasks = await _context.Tasks
                .Include(t => t.AssignedUser) // Include user to get username
                .Where(t => t.ProjectId == projectId)
                .ToListAsync();
            
            var dtos = new List<TaskDto>();
            foreach(var task in tasks)
            {
                dtos.Add(new TaskDto
                {
                    Id = task.Id,
                    ProjectId = task.ProjectId,
                    Title = task.Title,
                    Description = task.Description,
                    Status = task.Status,
                    Priority = task.Priority,
                    DueDate = task.DueDate,
                    AssignedUserId = task.AssignedUserId,
                    AssignedUserName = task.AssignedUser?.Username,
                    Tags = task.Tags
                });
            }
            return dtos;
        }

        private async Task<TaskDto> MapToDto(TaskItem task)
        {
             var assignedUserName = task.AssignedUserId.HasValue 
                ? await _context.Users.Where(u => u.Id == task.AssignedUserId).Select(u => u.Username).FirstOrDefaultAsync() 
                : null;

            return new TaskDto
            {
                Id = task.Id,
                ProjectId = task.ProjectId,
                Title = task.Title,
                Description = task.Description,
                Status = task.Status,
                Priority = task.Priority,
                DueDate = task.DueDate,
                AssignedUserId = task.AssignedUserId,
                AssignedUserName = assignedUserName,
                Tags = task.Tags
            };
        }
    }
}
