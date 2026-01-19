using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.Projects;
using TaskManagement.Application.Interfaces;
using TaskManagement.Domain.Entities;
using TaskManagement.Infrastructure.Data;

namespace TaskManagement.Application.Services
{
    public class ProjectService : IProjectService
    {
        private readonly ApplicationDbContext _context;

        public ProjectService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ProjectDto> CreateProjectAsync(int userId, CreateProjectDto dto)
        {
            var project = new Project
            {
                Name = dto.Name,
                Description = dto.Description,
                Color = dto.Color,
                OwnerId = userId,
                // Add owner as a member with 'Owner' role
                Members = new List<ProjectMember>
                {
                    new ProjectMember { UserId = userId, Role = "Owner" }
                }
            };

            _context.Projects.Add(project);
            await _context.SaveChangesAsync();

            return new ProjectDto
            {
                Id = project.Id,
                Name = project.Name,
                Description = project.Description,
                Color = project.Color,
                OwnerId = project.OwnerId,
                OwnerName = await _context.Users.Where(u => u.Id == userId).Select(u => u.Username).FirstOrDefaultAsync() ?? "Unknown",
                CreatedAt = project.CreatedAt,
                Members = new List<ProjectMemberDto>
                {
                    new ProjectMemberDto
                    {
                        UserId = userId,
                        Username = await _context.Users.Where(u => u.Id == userId).Select(u => u.Username).FirstOrDefaultAsync() ?? "Unknown",
                        Email = await _context.Users.Where(u => u.Id == userId).Select(u => u.Email).FirstOrDefaultAsync() ?? "",
                        Role = "Owner"
                    }
                }
            };
        }

        public async Task<IEnumerable<ProjectDto>> GetUserProjectsAsync(int userId)
        {
            // Get projects where user is a member
            return await _context.Projects
                .Where(p => p.Members.Any(parsed => parsed.UserId == userId))
                .Select(p => new ProjectDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Color = p.Color,
                    OwnerId = p.OwnerId,
                    OwnerName = p.Owner != null ? p.Owner.Username : "Unknown",
                    CreatedAt = p.CreatedAt,
                    Members = p.Members.Select(m => new ProjectMemberDto
                    {
                        UserId = m.UserId,
                        Username = m.User.Username,
                        Email = m.User.Email,
                        Role = m.Role
                    }).ToList()
                })
                .ToListAsync();
        }

        public async Task<ProjectDto?> GetProjectByIdAsync(int projectId)
        {
             return await _context.Projects
                .Where(p => p.Id == projectId)
                .Select(p => new ProjectDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Color = p.Color,
                    OwnerId = p.OwnerId,
                    OwnerName = p.Owner != null ? p.Owner.Username : "Unknown",
                    CreatedAt = p.CreatedAt,
                    Members = p.Members.Select(m => new ProjectMemberDto
                    {
                        UserId = m.UserId,
                        Username = m.User.Username,
                        Email = m.User.Email,
                        Role = m.Role
                    }).ToList()
                })
                .FirstOrDefaultAsync();
        }

        public async Task<bool> AddMemberAsync(int projectId, string email, string role = "Member")
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (user == null) return false;

            var project = await _context.Projects
                .Include(p => p.Members)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null) return false;

            // Check if already a member
            if (project.Members.Any(u => u.UserId == user.Id)) return false;

            project.Members.Add(new ProjectMember
            {
                UserId = user.Id,
                Role = role
            });

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> RemoveMemberAsync(int projectId, int userId)
        {
            var member = await _context.ProjectMembers
                .FirstOrDefaultAsync(pm => pm.ProjectId == projectId && pm.UserId == userId);
            
            if (member == null) return false;

            // Don't allow removing the owner
            var project = await _context.Projects.FindAsync(projectId);
            if (project?.OwnerId == userId) return false;

            _context.ProjectMembers.Remove(member);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<ProjectDto> UpdateProjectAsync(int projectId, CreateProjectDto dto)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null) return null;

            project.Name = dto.Name;
            project.Description = dto.Description;
            project.Color = dto.Color;

            await _context.SaveChangesAsync();

            return new ProjectDto
            {
                Id = project.Id,
                Name = project.Name,
                Description = project.Description,
                Color = project.Color,
                OwnerId = project.OwnerId,
                CreatedAt = project.CreatedAt
            };
        }

        public async Task<(bool success, string? projectName)> DeleteProjectAsync(int projectId, int userId)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null) return (false, null);

            // Only owner can delete
            if (project.OwnerId != userId) return (false, null);

            var projectName = project.Name;
            _context.Projects.Remove(project);
            await _context.SaveChangesAsync();
            return (true, projectName);
        }
    }
}
