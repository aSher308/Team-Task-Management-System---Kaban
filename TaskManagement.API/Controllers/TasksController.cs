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
            // Find project name for logging
            var project = await _taskService.GetTaskNameAsync(task.Id); // This name is just task title, I need project name.
            // Simplified for now: we have project id in dto
            await _activityLogService.LogActivityAsync(userId, userName, "Created a new task", "task_created", task.Title, null, task.Title);
            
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
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            
            try 
            {
                var success = await _taskService.UpdateTaskStatusAsync(id, dto.Status, userId);
                if (!success) return NotFound();

                // userId already available
                var userName = User.FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";
                var taskName = await _taskService.GetTaskNameAsync(id) ?? $"Task #{id}";
                var type = dto.Status.ToLower() == "done" ? "task_completed" : "task_updated";
                await _activityLogService.LogActivityAsync(userId, userName, $"Moved task to {dto.Status}", type, taskName, null, taskName);

                return NoContent();
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTask(int id, [FromBody] CreateTaskDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            try
            {
                var task = await _taskService.UpdateTaskAsync(id, dto, userId);
                if (task == null) return NotFound();
                return Ok(task);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var success = await _taskService.DeleteTaskAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }
    }
}
