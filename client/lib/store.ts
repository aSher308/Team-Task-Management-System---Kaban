"use client"

import { create } from "zustand"
import type { Task, Project, Activity, User, TaskStatus, Priority, ProjectMember, LoginData, RegisterData } from "./types"
import api from "./api"

interface TaskStore {
  tasks: Task[]
  projects: Project[]
  activities: Activity[]
  members: ProjectMember[]
  currentUser: User | null
  selectedProject: string | null
  stats: { totalProjects: number; totalTasks: number; completedTasks: number; pendingTasks: number } | null
  isLoading: boolean
  initialLoadComplete: boolean

  // App initialization
  init: () => Promise<void>

  // Task actions
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  moveTask: (taskId: string, newStatus: TaskStatus) => Promise<void>

  // Project actions
  addProject: (project: Omit<Project, "id" | "createdAt" | "tasks">) => Promise<void>
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  addMember: (projectId: string, email: string) => Promise<void>
  removeMember: (projectId: string, userId: string) => Promise<void>
  setSelectedProject: (id: string | null) => void

  // User actions
  setCurrentUser: (user: User | null) => void

  // Auth actions
  login: (data: LoginData) => Promise<{ success: boolean; error?: string }>
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>
  updateProfile: (data: { username: string; email: string }) => Promise<{ success: boolean; error?: string }>
  changePassword: (data: { currentPassword: string; newPassword: string }) => Promise<{ success: boolean; error?: string }>
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  projects: [],
  activities: [],
  members: [],
  currentUser: null,
  selectedProject: null,
  stats: null,
  isLoading: false,
  initialLoadComplete: false,

  init: async () => {
    set({ isLoading: true })
    try {
      const [projectsRes, activitiesRes, statsRes] = await Promise.all([
        api.get("/projects"),
        api.get("/activitylogs"),
        api.get("/dashboard/stats"),
      ])

      const projects = projectsRes.data.map((p: any) => ({
        ...p,
        id: p.id.toString(),
        tasks: [] // Will fetch tasks per project or for all projects
      }))

      // For simplicity, let's fetch tasks for all projects or the selected one
      // If we want all tasks:
      const tasksRes = await Promise.all(projects.map((p: { id: string }) => api.get(`/tasks/project/${p.id}`)))
      const allTasks = tasksRes.flatMap((res: { data: any[] }) => res.data).map((t: any) => ({
        ...t,
        id: t.id.toString(),
        projectId: t.projectId.toString(),
        status: t.status?.toLowerCase() || "todo",
        assigneeId: t.assignedUserId ?? null,
        assignee: t.assignedUserId ? {
          id: t.assignedUserId.toString(),
          name: t.assignedUserName || "Unknown",
          email: "", // We might not have task-level email easily without more joins
          avatar: "",
          role: "member"
        } : undefined,
        tags: t.tags ? t.tags.split(",").filter(Boolean) : []
      }))

      // Aggregate members from all projects
      const membersMap = new Map<number, ProjectMember>()
      projects.forEach((p: Project) => {
        p.members?.forEach((m: ProjectMember) => {
          membersMap.set(m.userId, m)
        })
      })
      const members = Array.from(membersMap.values())

      set({
        projects,
        activities: activitiesRes.data.map((a: any) => ({
          ...a,
          id: a.id.toString(),
          user: { id: a.userId?.toString() || "0", name: a.userName, avatar: "", role: "member" }
        })),
        tasks: allTasks,
        stats: statsRes.data,
        members,
        isLoading: false,
        initialLoadComplete: true
      })
    } catch (error) {
      console.error("Failed to initialize data:", error)
      set({ isLoading: false, initialLoadComplete: true })
    }
  },

  login: async (data: LoginData) => {
    try {
      const res = await api.post("/auth/login", data)
      const user = {
        id: res.data.id.toString(),
        name: res.data.username,
        email: res.data.email,
        avatar: res.data.avatar,
        role: res.data.role,
      }
      set({ currentUser: user })
      localStorage.setItem("auth_token", res.data.token)
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data || "Login failed",
      }
    }
  },

  register: async (data: RegisterData) => {
    try {
      const res = await api.post("/auth/register", data)
      const user = {
        id: res.data.id.toString(),
        name: res.data.username,
        email: res.data.email,
        avatar: res.data.avatar,
        role: res.data.role,
      }
      set({ currentUser: user })
      localStorage.setItem("auth_token", res.data.token)
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data || "Registration failed",
      }
    }
  },

  updateProfile: async (data) => {
    try {
      const res = await api.put("/auth/profile", data)
      const user = {
        id: res.data.id.toString(),
        name: res.data.username,
        email: res.data.email,
        avatar: res.data.avatar,
        role: res.data.role,
      }
      set({ currentUser: user })
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data || "Update failed",
      }
    }
  },

  changePassword: async (data) => {
    try {
      await api.post("/auth/change-password", data)
      return { success: true }
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data || "Password change failed",
      }
    }
  },

  addTask: async (task) => {
    try {
      const res = await api.post("/tasks", {
        ...task,
        projectId: parseInt(task.projectId),
        tags: task.tags.join(",")
      })
      const newTask = {
        ...res.data,
        id: res.data.id.toString(),
        projectId: res.data.projectId.toString(),
        status: res.data.status?.toLowerCase() || "todo",
        assigneeId: res.data.assignedUserId ?? null,
        assignee: res.data.assignedUserId ? {
          id: res.data.assignedUserId.toString(),
          name: res.data.assignedUserName || "Unknown",
          email: "",
          avatar: "",
          role: "member"
        } : undefined,
        tags: res.data.tags ? res.data.tags.split(",") : []
      }
      set((state) => ({ tasks: [...state.tasks, newTask] }))
      get().init() // Refresh activities
    } catch (error) {
      console.error("Failed to add task:", error)
    }
  },

  updateTask: async (id, updates) => {
    try {
      const currentTask = get().tasks.find(t => t.id === id);
      if (!currentTask) return;

      const res = await api.put(`/tasks/${id}`, {
        ...currentTask,
        ...updates,
        projectId: parseInt(currentTask.projectId),
        assignedUserId: updates.assigneeId !== undefined ? (updates.assigneeId ? Number(updates.assigneeId) : null) : (currentTask.assigneeId || null),
        tags: Array.isArray(updates.tags) ? updates.tags.join(",") : (currentTask.tags ? currentTask.tags.join(",") : "")
      });

      const updatedTask = {
        ...res.data,
        id: res.data.id.toString(),
        projectId: res.data.projectId.toString(),
        status: res.data.status?.toLowerCase() || "todo",
        assigneeId: res.data.assignedUserId ?? null,
        assignee: res.data.assignedUserId ? {
          id: res.data.assignedUserId.toString(),
          name: res.data.assignedUserName || "Unknown",
          email: "",
          avatar: "",
          role: "member"
        } : undefined,
        tags: res.data.tags ? res.data.tags.split(",") : []
      };

      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t))
      }));

      get().init(); // Refresh everything
    } catch (error) {
      console.error("Failed to update task:", error)
    }
  },

  deleteTask: async (id) => {
    try {
      await api.delete(`/tasks/${id}`)
      set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) }))
      get().init();
    } catch (error) {
      console.error("Failed to delete task:", error)
    }
  },

  moveTask: async (taskId, newStatus) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus })
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? { ...task, status: newStatus, updatedAt: new Date().toISOString() }
            : task
        ),
      }))
      get().init() // Refresh activities
    } catch (error) {
      console.error("Failed to move task:", error)
    }
  },

  addProject: async (project) => {
    try {
      const res = await api.post("/projects", project)
      const newProject = {
        ...res.data,
        id: res.data.id.toString(),
        tasks: []
      }
      set((state) => ({ projects: [...state.projects, newProject] }))
    } catch (error) {
      console.error("Failed to add project:", error)
    }
  },

  updateProject: async (id, updates) => {
    try {
      const project = get().projects.find(p => p.id === id);
      if (!project) return;
      await api.put(`/projects/${id}`, { ...project, ...updates });
      get().init();
    } catch (error) {
      console.error("Failed to update project:", error)
    }
  },

  deleteProject: async (id) => {
    try {
      await api.delete(`/projects/${id}`)
      set((state) => ({
        projects: state.projects.filter((project) => project.id !== id),
        tasks: state.tasks.filter((task) => task.projectId !== id),
      }))
    } catch (error) {
      console.error("Failed to delete project:", error)
    }
  },

  addMember: async (projectId, email) => {
    try {
      await api.post(`/projects/${projectId}/members`, { email })
      get().init() // Refresh project members and activities
    } catch (error) {
      console.error("Failed to add member:", error)
      throw error // Let the UI handle the error
    }
  },

  removeMember: async (projectId, userId) => {
    try {
      await api.delete(`/projects/${projectId}/members/${userId}`)
      get().init()
    } catch (error) {
      console.error("Failed to remove member:", error)
    }
  },

  setSelectedProject: (id) => {
    set({ selectedProject: id })
  },

  setCurrentUser: (user) => {
    set({ currentUser: user })
  },
}))

