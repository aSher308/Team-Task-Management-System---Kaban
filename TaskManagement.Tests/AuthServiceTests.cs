using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Moq;
using TaskManagement.Application.DTOs.Auth;
using TaskManagement.Application.Services;
using TaskManagement.Infrastructure.Data;
using Xunit;

namespace TaskManagement.Tests
{
    public class AuthServiceTests
    {
        private readonly ApplicationDbContext _context;
        private readonly Mock<IConfiguration> _configMock;
        private readonly AuthService _service;

        public AuthServiceTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;
            _context = new ApplicationDbContext(options);

            _configMock = new Mock<IConfiguration>();
            // Setup mock configuration for JWT
            var jwtSection = new Mock<IConfigurationSection>();
            jwtSection.Setup(s => s["SecretKey"]).Returns("super_secret_key_12345_should_be_long_enough");
            _configMock.Setup(c => c.GetSection("JwtSettings")).Returns(jwtSection.Object);

            _service = new AuthService(_context, _configMock.Object);
        }

        [Fact]
        public async Task RegisterAsync_ShouldCreateUser_WhenDataIsValid()
        {
            // Arrange
            var dto = new RegisterDto { Username = "testuser", Email = "test@example.com", Password = "password123" };

            // Act
            var result = await _service.RegisterAsync(dto);

            // Assert
            result.Should().NotBeNull();
            result.Username.Should().Be(dto.Username);
            result.Email.Should().Be(dto.Email);
            
            var userInDb = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
            userInDb.Should().NotBeNull();
            userInDb.Username.Should().Be(dto.Username);
        }

        [Fact]
        public async Task RegisterAsync_ShouldThrowException_WhenEmailExists()
        {
            // Arrange
            var dto = new RegisterDto { Username = "user1", Email = "duplicate@example.com", Password = "password123" };
            await _service.RegisterAsync(dto);

            var duplicateDto = new RegisterDto { Username = "user2", Email = "duplicate@example.com", Password = "password456" };

            // Act
            Func<Task> act = async () => await _service.RegisterAsync(duplicateDto);

            // Assert
            await act.Should().ThrowAsync<Exception>().WithMessage("Email already registered.");
        }

        [Fact]
        public async Task LoginAsync_ShouldReturnToken_WhenCredentialsAreValid()
        {
            // Arrange
            var registerDto = new RegisterDto { Username = "loginuser", Email = "login@example.com", Password = "password123" };
            await _service.RegisterAsync(registerDto);

            var loginDto = new LoginDto { Email = "login@example.com", Password = "password123" };

            // Act
            var result = await _service.LoginAsync(loginDto);

            // Assert
            result.Should().NotBeNull();
            result.Token.Should().NotBeNullOrEmpty();
            result.Email.Should().Be(loginDto.Email);
        }

        [Fact]
        public async Task LoginAsync_ShouldThrowException_WhenPasswordIsIncorrect()
        {
            // Arrange
            var registerDto = new RegisterDto { Username = "wrongpass", Email = "wrong@example.com", Password = "correct_password" };
            await _service.RegisterAsync(registerDto);

            var loginDto = new LoginDto { Email = "wrong@example.com", Password = "wrong_password" };

            // Act
            Func<Task> act = async () => await _service.LoginAsync(loginDto);

            // Assert
            await act.Should().ThrowAsync<Exception>().WithMessage("Invalid credentials.");
        }
    }
}
