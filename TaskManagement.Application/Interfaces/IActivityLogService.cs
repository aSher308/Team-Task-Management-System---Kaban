using TaskManagement.Domain.Entities;

namespace TaskManagement.Application.Interfaces
{
    public interface IActivityLogService
    {
        Task LogActivityAsync(int userId, string userName, string action, string target);
        Task<IEnumerable<ActivityLog>> GetRecentLogsAsync(int userId);
    }
}
