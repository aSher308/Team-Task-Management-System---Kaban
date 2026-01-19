"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { KanbanBoard } from "@/components/kanban/kanban-board"

export default function KanbanPage() {
  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          title="Kanban Board"
          description="Drag and drop tasks to update their status"
        />
        <main className="flex-1 overflow-hidden p-6">
          <KanbanBoard />
        </main>
      </div>
    </div>
  )
}
