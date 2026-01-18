# 🚀 Team Task Management System

A professional, full-stack project management application built with **ASP.NET Core 8 Web API** and **React (Vite + TypeScript)**. This system provides a streamlined experience for teams to manage workspaces, collaborate on projects, and track tasks via an interactive Kanban board.

## ✨ Core Features

### 📋 Project & Workspace Management
- **Dashboard Overview**: Data-driven dashboard with real-time statistics (Total Tasks, Pending, Completed).
- **Project Workspaces**: Create and manage multiple projects with dedicated headers and progress tracking.
- **Search & Filter**: Quickly find projects or tasks using the built-in search functionality.
- **Secure Deletion**: Project owners can permanently delete workspaces with a confirmation modal.

###  Kanban Board & Workflow
- **Interactive Drag & Drop**: Smoothly move tasks between **Todo**, **In Progress**, and **Done** columns.
- **One-Way Workflow Logic**: Enforces a professional workflow (Todo → In Progress → Done) to prevent accidental status regression.
- **Task Metadata**: Tracks priority, descriptions, and due dates.

### 🤝 Team Collaboration
- **Member Management**: Invite team members via email.
- **Activity Log**: Chronological feed of all actions (e.g., "Khoa moved Task A to Done") with **Vietnam Timezone (UTC+7)** support.
- **Team Presence**: Displays member avatars and roles within each project workspace.

### 🛡️ Security & Architecture
- **JWT Authentication**: Secure login and registration with token-based authorization.
- **Clean Architecture**: Organized into Domain, Application, Infrastructure, and API layers for maximum maintainability.
- **Unit Testing**: Robust testing suite for core business logic using **xUnit**, **Moq**, and **FluentAssertions**.

## 🛠 Tech Stack

- **Backend**: C#, .NET 8, EF Core, SQL Server, JWT, xUnit
- **Frontend**: React 18, TypeScript, Vite, TailwindCSS, Axios
- **Database**: SQL Server (LocalDB support)
- **API Documentation**: Swagger/OpenAPI

## 🏁 Getting Started

### 1. Backend Setup
```bash
# Update Database (Apply Migrations)
dotnet ef database update --project TaskManagement.Infrastructure --startup-project TaskManagement.API

# Run the API
cd TaskManagement.API
dotnet run
```
*API runs at `http://localhost:5038`. Swagger UI: `http://localhost:5038/swagger`*

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
*Frontend runs at `http://localhost:5173`*

### 3. Testing
```bash
cd TaskManagement.Tests
dotnet test
```

## 📦 Architecture
The project follows **Clean Architecture** principles:
- **Domain**: Core entities and business rules (POCO classes).
- **Application**: Service layer, interfaces, and DTOs.
- **Infrastructure**: Data access (EF Core), persistence logic, and external services.
- **API**: Controllers, middleware, and request/response handling.

---
*Created for Internship Interview Preparation.*

