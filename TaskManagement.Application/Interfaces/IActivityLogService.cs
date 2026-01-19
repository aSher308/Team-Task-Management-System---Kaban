using TaskManagement.Application.DTOs.Tasks;
using TaskManagement.Domain.Entities;

namespace TaskManagement.Application.Interfaces
{
    public interface IActivityLogService
    {
        Task LogActivityAsync(int userId, string userName, string action, string type, string? taskTitle = null, string? projectName = null, string target = "");
        Task<IEnumerable<ActivityLogDto>> GetRecentLogsAsync(int userId);
    }
}
