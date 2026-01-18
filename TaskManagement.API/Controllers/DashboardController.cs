using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using TaskManagement.Infrastructure.Data;

namespace TaskManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Get projects user is part of (Owner or Member)
            var userProjects = await _context.ProjectMembers
                .Where(pm => pm.UserId == userId)
                .Select(pm => pm.ProjectId)
                .ToListAsync();
            
            // Allow owners to see projects they own even if not in members table (though they should be)
            var ownedProjects = await _context.Projects
                .Where(p => p.OwnerId == userId)
                .Select(p => p.Id)
                .ToListAsync();

            var allProjectIds = userProjects.Union(ownedProjects).Distinct().ToList();

            var totalProjects = allProjectIds.Count;

            var tasks = await _context.Tasks
                .Where(t => allProjectIds.Contains(t.ProjectId))
                .ToListAsync();

            var totalTasks = tasks.Count;
            var completedTasks = tasks.Count(t => t.Status == "Done");
            var pendingTasks = tasks.Count(t => t.Status != "Done");

            return Ok(new
            {
                TotalProjects = totalProjects,
                TotalTasks = totalTasks,
                CompletedTasks = completedTasks,
                PendingTasks = pendingTasks
            });
        }
    }
}
