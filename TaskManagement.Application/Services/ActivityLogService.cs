using TaskManagement.Application.DTOs.Tasks;
using TaskManagement.Application.Interfaces;
using TaskManagement.Domain.Entities;
using TaskManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace TaskManagement.Application.Services
{
    public class ActivityLogService : IActivityLogService
    {
        private readonly ApplicationDbContext _context;

        public ActivityLogService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task LogActivityAsync(int userId, string userName, string action, string type, string? taskTitle = null, string? projectName = null, string target = "")
        {
            var log = new ActivityLog
            {
                UserId = userId,
                UserName = userName,
                Action = action,
                Type = type,
                TaskTitle = taskTitle,
                ProjectName = projectName,
                Target = target,
                Timestamp = DateTime.UtcNow
            };

            _context.ActivityLogs.Add(log);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<ActivityLogDto>> GetRecentLogsAsync(int userId)
        {
            return await _context.ActivityLogs
                .OrderByDescending(l => l.Timestamp)
                .Take(20)
                .Select(l => new ActivityLogDto
                {
                    Id = l.Id,
                    UserId = l.UserId,
                    UserName = l.UserName,
                    Action = l.Action,
                    Type = l.Type,
                    TaskTitle = l.TaskTitle,
                    ProjectName = l.ProjectName,
                    Target = l.Target,
                    Timestamp = l.Timestamp
                })
                .ToListAsync();
        }
    }
}
