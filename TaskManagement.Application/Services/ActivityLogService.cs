using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Interfaces;
using TaskManagement.Domain.Entities;
using TaskManagement.Infrastructure.Data;

namespace TaskManagement.Application.Services
{
    public class ActivityLogService : IActivityLogService
    {
        private readonly ApplicationDbContext _context;

        public ActivityLogService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task LogActivityAsync(int userId, string userName, string action, string target)
        {
            var log = new ActivityLog
            {
                UserId = userId,
                UserName = userName,
                Action = action,
                Target = target,
                Timestamp = DateTime.UtcNow
            };

            _context.ActivityLogs.Add(log);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<ActivityLog>> GetRecentLogsAsync(int userId)
        {
            // For now, return global logs or project-related logs visible to user
            // Simplified: Return latest 10 logs globally for now (or improve to filter by user's projects if needed)
            return await _context.ActivityLogs
                .OrderByDescending(l => l.Timestamp)
                .Take(10)
                .ToListAsync();
        }
    }
}
