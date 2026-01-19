# TaskFlow - Team Task Management System

TaskFlow is a modern, full-stack task management application designed for agile teams. Built with **ASP.NET Core 8 Web API** and **Next.js 15**, it provides a seamless and responsive experience for managing projects, tasks, and team collaboration.

![UI Preview](/placeholder.svg) *(Add specific screenshot path if available)*

## 🚀 Technologies

### Backend
-   **Framework:** [.NET 8 Web API](https://dotnet.microsoft.com/)
-   **Database:** SQLite (Entity Framework Core)
-   **Authentication:** JWT (JSON Web Tokens)
-   **Security:** BCrypt password hashing
-   **Architecture:** Clean Architecture principles

### Frontend
-   **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
-   **Language:** TypeScript
-   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
-   **Components:** [shadcn/ui](https://ui.shadcn.com/)
-   **Icons:** [Lucide React](https://lucide.dev/)
-   **State Management:** [Zustand](https://github.com/pmndrs/zustand)
-   **HTTP Client:** Axios

## ✨ Key Features

-   **🔐 Authentication & Security**
    -   Secure Login & Registration
    -   Profile Management (Update Name, Email, Avatar)
    -   Password Change functionality
    -   Role-based access checks (Owner, Admin, Member, Viewer)

-   **📋 Project Management**
    -   Create, Edit, and Delete Projects
    -   **My Projects** vs. **Joined Projects** separation for better organization
    -   Visual Project Cards with progress bars
    -   "Manager" badges for projects you own

-   **📊 Kanban Board**
    -   Drag-and-drop task management
    -   Columns: To Do, In Progress, In Review, Done
    -   Filter tasks by assignee, priority, or search text
    -   Real-time updates

-   **👥 Team Collaboration**
    -   Invite members to projects via email
    -   Assign tasks to specific project members
    -   View team statistics and roles

-   **📈 Dashboard & Analytics**
    -   Overview of total, in-progress, and completed tasks
    -   Recent activity feed (Task creation, completion, etc.)
    -   Visual statistics

-   **🎨 User Interface**
    -   Clean, modern design
    -   **Dark Mode** / Light Mode support
    -   Responsive layout for all devices

## 🛠️ Installation & Setup

### Prerequisites
-   [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
-   [Node.js 18+](https://nodejs.org/)

### 1. Backend Setup (ASP.NET Core)
Navigate to the API directory:
```bash
cd TaskManagement.API
```
Restore dependencies and apply database migrations:
```bash
dotnet restore
dotnet ef database update
```
Run the server:
```bash
dotnet run
```
The backend API will start at `http://localhost:5000`.

### 2. Frontend Setup (Next.js)
Navigate to the client directory:
```bash
cd client
```
Install dependencies:
```bash
npm install
```
Start the development server:
```bash
npm run dev
```
The frontend application will be available at `http://localhost:3000`.

## 📝 Usage Guide

1.  **Register** a new account.
2.  **Create a Project** from the Dashboard or Projects page.
3.  **Invite Members** to your project (optional).
4.  **Create Tasks** within the project, setting priority, due dates, and assignees.
5.  Use the **Kanban Board** to track progress by dragging tasks between columns.
6.  Go to **Settings** to manage your profile or change your password.

## 📄 License
This project is licensed under the MIT License.
