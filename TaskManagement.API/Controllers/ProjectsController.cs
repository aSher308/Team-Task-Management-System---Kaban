using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskManagement.Application.DTOs.Projects;
using TaskManagement.Application.Interfaces;

namespace TaskManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly IProjectService _projectService;
        private readonly IActivityLogService _activityLogService;

        public ProjectsController(IProjectService projectService, IActivityLogService activityLogService)
        {
            _projectService = projectService;
            _activityLogService = activityLogService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateProject([FromBody] CreateProjectDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var project = await _projectService.CreateProjectAsync(userId, dto);

            var userName = User.FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";
            await _activityLogService.LogActivityAsync(userId, userName, "Created a new project", "project_created", null, project.Name, project.Name);

            return CreatedAtAction(nameof(GetProject), new { id = project.Id }, project);
        }

        [HttpGet]
        public async Task<IActionResult> GetMyProjects()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var projects = await _projectService.GetUserProjectsAsync(userId);
            return Ok(projects);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProject(int id)
        {
            var project = await _projectService.GetProjectByIdAsync(id);
            if (project == null) return NotFound();
            return Ok(project);
        }

        [HttpPost("{id}/members")]
        public async Task<IActionResult> AddMember(int id, [FromBody] AddMemberDto dto)
        {
            var success = await _projectService.AddMemberAsync(id, dto.Email);
            if (!success) return BadRequest("User not found or already a member.");
            return Ok(new { message = "Member added successfully" });
        }

        [HttpDelete("{id}/members/{memberUserId}")]
        public async Task<IActionResult> RemoveMember(int id, int memberUserId)
        {
            var success = await _projectService.RemoveMemberAsync(id, memberUserId);
            if (!success) return BadRequest("Member not found or cannot be removed.");
            return Ok(new { message = "Member removed successfully" });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProject(int id, [FromBody] CreateProjectDto dto)
        {
            var project = await _projectService.UpdateProjectAsync(id, dto);
            if (project == null) return NotFound();
            return Ok(project);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProject(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var (success, projectName) = await _projectService.DeleteProjectAsync(id, userId);
            
            if (!success) return NotFound("Project not found or you don't have permission to delete it.");

            var userName = User.FindFirst(ClaimTypes.Name)?.Value ?? "Unknown";
            await _activityLogService.LogActivityAsync(userId, userName, "Deleted a project", "project_deleted", null, projectName, projectName ?? "Unknown");

            return Ok(new { message = "Project deleted successfully" });
        }
    }
}
