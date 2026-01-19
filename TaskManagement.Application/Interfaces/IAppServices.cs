using TaskManagement.Application.DTOs.Auth;
using TaskManagement.Application.DTOs.Projects;
using TaskManagement.Application.DTOs.Tasks;

namespace TaskManagement.Application.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
        Task<AuthResponseDto> LoginAsync(LoginDto dto);
        Task<AuthResponseDto> UpdateProfileAsync(int userId, UpdateProfileDto dto);
        Task<bool> ChangePasswordAsync(int userId, ChangePasswordDto dto);
    }

    public interface IProjectService
    {
        Task<ProjectDto> CreateProjectAsync(int userId, CreateProjectDto dto);
        Task<IEnumerable<ProjectDto>> GetUserProjectsAsync(int userId);
        Task<ProjectDto?> GetProjectByIdAsync(int projectId);
        Task<bool> AddMemberAsync(int projectId, string email, string role = "Member");
        Task<bool> RemoveMemberAsync(int projectId, int userId);
        Task<ProjectDto> UpdateProjectAsync(int projectId, CreateProjectDto dto);
        Task<(bool success, string? projectName)> DeleteProjectAsync(int projectId, int userId);
    }

    public interface ITaskService
    {
        Task<TaskDto> CreateTaskAsync(int userId, CreateTaskDto dto);
        Task<bool> UpdateTaskStatusAsync(int taskId, string status, int requestingUserId);
        Task<TaskDto> UpdateTaskAsync(int taskId, CreateTaskDto dto, int requestingUserId);
        Task<bool> DeleteTaskAsync(int taskId);
        Task<IEnumerable<TaskDto>> GetProjectTasksAsync(int projectId);
        Task<string?> GetTaskNameAsync(int taskId);
    }
}
