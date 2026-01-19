"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { TaskCard } from "./task-card"
import { cn } from "@/lib/utils"
import type { Task, TaskStatus } from "@/lib/types"

const statusConfig: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: "To Do", color: "bg-slate-500" },
  "in-progress": { label: "In Progress", color: "bg-blue-500" },
  review: { label: "In Review", color: "bg-purple-500" },
  done: { label: "Done", color: "bg-emerald-500" },
}

interface KanbanColumnProps {
  status: TaskStatus
  tasks: Task[]
  projectColors: Record<string, string>
  onEditTask?: (task: Task) => void
  onDeleteTask?: (taskId: string) => void
}

export function KanbanColumn({
  status,
  tasks,
  projectColors,
  onEditTask,
  onDeleteTask,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const config = statusConfig[status]

  return (
    <div className="flex flex-col h-full min-w-[320px] w-[320px]">
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2.5">
          <div className={cn("h-2.5 w-2.5 rounded-full ring-2 ring-white/20 premium-shadow", config.color)} />
          <h3 className="font-bold text-sm tracking-tight text-foreground/90">{config.label}</h3>
          <span className="flex items-center justify-center rounded-full bg-secondary/80 px-2 py-0.5 text-[10px] font-bold text-secondary-foreground ring-1 ring-inset ring-black/5 uppercase">
            {tasks.length}
          </span>
        </div>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 space-y-3 rounded-2xl p-3 transition-all duration-300 min-h-[150px] glass overflow-y-auto scrollbar-hide",
          isOver && "bg-accent/40 ring-2 ring-primary/20",
          status === "done" && "bg-emerald-50/10 dark:bg-emerald-950/5"
        )}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              projectColor={projectColors[task.projectId]}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}
