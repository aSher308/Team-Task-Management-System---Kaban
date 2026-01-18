using TaskManagement.Application.DTOs.Auth;
using TaskManagement.Application.DTOs.Projects;
using TaskManagement.Application.DTOs.Tasks;

namespace TaskManagement.Application.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
        Task<AuthResponseDto> LoginAsync(LoginDto dto);
    }

    public interface IProjectService
    {
        Task<ProjectDto> CreateProjectAsync(int userId, CreateProjectDto dto);
        Task<IEnumerable<ProjectDto>> GetUserProjectsAsync(int userId);
        Task<ProjectDto?> GetProjectByIdAsync(int projectId);
        Task<bool> AddMemberAsync(int projectId, string email, string role = "Member");
        Task<(bool success, string? projectName)> DeleteProjectAsync(int projectId, int userId);
    }

    public interface ITaskService
    {
        Task<TaskDto> CreateTaskAsync(int userId, CreateTaskDto dto);
        Task<bool> UpdateTaskStatusAsync(int taskId, string status);
        Task<IEnumerable<TaskDto>> GetProjectTasksAsync(int projectId);
        Task<string?> GetTaskNameAsync(int taskId);
    }
}
