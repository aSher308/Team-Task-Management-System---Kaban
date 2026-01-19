"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentTasks } from "@/components/dashboard/recent-tasks"
import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { ProjectOverview } from "@/components/dashboard/project-overview"

export default function DashboardPage() {
  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader 
          title="Dashboard" 
          description="Welcome back! Here's an overview of your tasks." 
        />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <StatsCards />
            <div className="grid gap-6 lg:grid-cols-3">
              <RecentTasks />
              <ActivityFeed />
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <ProjectOverview />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
