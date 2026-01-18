using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskManagement.Application.DTOs.Tasks;
using TaskManagement.Application.Interfaces;

namespace TaskManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly ITaskService _taskService;
        private readonly IActivityLogService _activityLogService;

        public TasksController(ITaskService taskService, IActivityLogService activityLogService)
        {
            _taskService = taskService;
            _activityLogService = activityLogService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateTask([FromBody] CreateTaskDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            // Optionally, verify user is in project
            var task = await _taskService.CreateTaskAsync(userId, dto);
            
            var userName = User.FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";
            await _activityLogService.LogActivityAsync(userId, userName, "Created Task", task.Title);
            
            return Ok(task);
        }

        [HttpGet("project/{projectId}")]
        public async Task<IActionResult> GetProjectTasks(int projectId)
        {
            var tasks = await _taskService.GetProjectTasksAsync(projectId);
            return Ok(tasks);
        }

        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateTaskStatusDto dto)
        {
            var success = await _taskService.UpdateTaskStatusAsync(id, dto.Status);
            if (!success) return NotFound();

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var userName = User.FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";
            var taskName = await _taskService.GetTaskNameAsync(id) ?? $"Task #{id}";
            await _activityLogService.LogActivityAsync(userId, userName, $"Moved Task to {dto.Status}", taskName);

            return NoContent();
        }
    }
}
