"use client"

import { use, useState, useMemo } from "react"
import { notFound } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { TaskDialog } from "@/components/kanban/task-dialog"
import { InviteMemberDialog } from "@/components/projects/invite-member-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Plus, MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { useTaskStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { Task, Priority, TaskStatus } from "@/lib/types"

const priorityColors: Record<Priority, string> = {
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  medium: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  high: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  urgent: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
}

const statusColors: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  "in-progress": "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  review: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300",
  done: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { projects, tasks, deleteTask, initialLoadComplete } = useTaskStore()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const project = projects.find((p) => p.id === id)

  const projectTasks = useMemo(() => {
    return tasks.filter((t) => t.projectId === id)
  }, [tasks, id])

  const stats = useMemo(() => {
    const total = projectTasks.length
    const completed = projectTasks.filter((t) => t.status === "done").length
    const inProgress = projectTasks.filter((t) => t.status === "in-progress").length
    const urgent = projectTasks.filter((t) => t.priority === "urgent").length
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0
    return { total, completed, inProgress, urgent, progress }
  }, [projectTasks])

  if (!initialLoadComplete) {
    return null
  }

  if (!project) {
    notFound()
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setDialogOpen(true)
  }

  const handleDeleteTask = (taskId: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteTask(taskId)
    }
  }

  const handleCloseDialog = (open: boolean) => {
    setDialogOpen(open)
    if (!open) setEditingTask(null)
  }

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          title={project.name}
          description={project.description}
        />
        <main className="flex-1 overflow-y-auto p-6">
          {/* Project Header */}
          <div className="mb-6">
            <div className="flex items-center gap-4 mb-4">
              <div
                className="h-12 w-12 rounded-lg flex items-center justify-center text-white text-xl font-semibold"
                style={{ backgroundColor: project.color }}
              >
                {project.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-xl font-semibold">{project.name}</h2>
                </div>
                <p className="text-sm text-muted-foreground">{project.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => {
                  const name = prompt("Project Name:", project.name);
                  const desc = prompt("Description:", project.description);
                  if (name) {
                    useTaskStore.getState().updateProject(project.id, { name, description: desc || "" });
                  }
                }}>
                  Edit Project
                </Button>
                <Button variant="outline" onClick={() => setInviteDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Invite Member
                </Button>
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Task
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4 mb-6">
              <Card>
                <CardContent className="pt-4">
                  <div className="text-2xl font-bold">{stats.total}</div>
                  <p className="text-sm text-muted-foreground">Total Tasks</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-2xl font-bold text-emerald-600">{stats.completed}</div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-2xl font-bold">{stats.progress}%</div>
                  </div>
                  <Progress value={stats.progress} className="h-2" />
                </CardContent>
              </Card>
            </div>

            {/* Team Members */}
            <Card className="mb-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Team Members</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {project.members?.map((member) => (
                    <div key={member.userId} className="flex items-center gap-2 rounded-lg border border-border p-2 pr-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{(member.username || "U").charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="mr-2">
                        <p className="text-sm font-medium">{member.username}</p>
                        <p className="text-xs text-muted-foreground capitalize">{member.role}</p>
                      </div>
                      {member.role !== "Owner" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            if (confirm(`Remove ${member.username}?`)) {
                              useTaskStore.getState().removeMember(project.id, member.userId.toString());
                            }
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tasks */}
          <Tabs defaultValue="all">
            <TabsList className="mb-4">
              <TabsTrigger value="all">All Tasks ({projectTasks.length})</TabsTrigger>
              <TabsTrigger value="todo">To Do ({projectTasks.filter((t) => t.status === "todo").length})</TabsTrigger>
              <TabsTrigger value="in-progress">In Progress ({projectTasks.filter((t) => t.status === "in-progress").length})</TabsTrigger>
              <TabsTrigger value="done">Done ({projectTasks.filter((t) => t.status === "done").length})</TabsTrigger>
            </TabsList>

            {["all", "todo", "in-progress", "done"].map((tab) => (
              <TabsContent key={tab} value={tab}>
                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Task</TableHead>
                          <TableHead>Assignee</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Priority</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead className="w-12"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {projectTasks
                          .filter((task) => tab === "all" || task.status === tab)
                          .map((task) => (
                            <TableRow key={task.id}>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{task.title}</p>
                                  {task.description && (
                                    <p className="text-sm text-muted-foreground line-clamp-1">
                                      {task.description}
                                    </p>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                {task.assignee ? (
                                  <div className="flex items-center gap-2">
                                    <Avatar className="h-6 w-6">
                                      <AvatarImage src={task.assignee.avatar || "/placeholder.svg"} alt={task.assignee.name} />
                                      <AvatarFallback>{task.assignee.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm">{task.assignee.name}</span>
                                  </div>
                                ) : (
                                  <span className="text-sm text-muted-foreground">Unassigned</span>
                                )}
                              </TableCell>
                              <TableCell>
                                <Badge className={cn("font-normal", statusColors[task.status])}>
                                  {task.status.replace("-", " ")}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge className={cn("font-normal", priorityColors[task.priority])}>
                                  {task.priority}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {task.dueDate || "-"}
                              </TableCell>
                              <TableCell>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleEditTask(task)}>
                                      <Edit className="mr-2 h-4 w-4" />
                                      Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      className="text-destructive"
                                      onClick={() => handleDeleteTask(task.id)}
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        {projectTasks.filter((task) => tab === "all" || task.status === tab).length === 0 && (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                              No tasks found
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </main>
      </div>

      <TaskDialog
        open={dialogOpen}
        onOpenChange={handleCloseDialog}
        task={editingTask}
        defaultStatus="todo"
      />

      <InviteMemberDialog
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
        projectId={project.id}
      />
    </div>
  )
}
