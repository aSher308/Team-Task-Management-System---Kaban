export type Priority = "low" | "medium" | "high" | "urgent"
export type TaskStatus = "todo" | "in-progress" | "review" | "done"

export interface User {
  id: string
  name: string
  email: string
  avatar: string
  role: "admin" | "member" | "viewer" | "owner"
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  assignee?: User
  assigneeId?: number | null
  projectId: string
  dueDate?: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface ProjectMember {
  userId: number
  username: string
  email: string
  role: string
}

export interface Project {
  id: string
  name: string
  description: string
  color: string
  members: ProjectMember[]
  tasks: Task[]
  createdAt: string
}

export interface Activity {
  id: string
  type: "task_created" | "task_updated" | "task_completed" | "member_added" | "comment_added" | "project_created" | "project_deleted"
  action: string
  user: User
  taskTitle?: string
  projectName?: string
  timestamp: string
}

export interface LoginData {
  email: string
  password: string
}

export interface RegisterData {
  username: string
  email: string
  password: string
}
