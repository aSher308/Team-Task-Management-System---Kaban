"use client"

import React from "react"
import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { useTaskStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import type { User } from "@/lib/types"

const roleColors: Record<User["role"], string> = {
  admin: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  owner: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  member: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  viewer: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
}

const Loading = () => null;

function TeamContent() {
  const { members, tasks, projects, initialLoadComplete } = useTaskStore()
  const [searchQuery, setSearchQuery] = useState("")

  if (!initialLoadComplete) {
    return null
  }

  const filteredMembers = (members || []).filter(
    (member) =>
      member && (
        member.username?.toLowerCase().includes(searchQuery.toLowerCase())
      )
  )

  const getMemberStats = (userId: number) => {
    // Compare as strings to be safe against type mismatches
    const memberTasks = tasks.filter((t) => String(t.assigneeId) === String(userId))
    const completed = memberTasks.filter((t) => t.status === "done").length
    const memberProjects = projects.filter((p) => (p.members || []).some((m) => String(m.userId) === String(userId)))
    return { total: memberTasks.length, completed, projects: memberProjects.length }
  }

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          title="Team"
          description="View and manage your team members"
        />
        <main className="flex-1 overflow-y-auto p-6">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6">
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search members..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Team Stats */}
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <Card className="premium-card">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold">{members.length}</div>
                <p className="text-sm text-muted-foreground">Total Members</p>
              </CardContent>
            </Card>
            <Card className="premium-card">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold">{members.filter((m) => m.role.toLowerCase() === "admin" || m.role.toLowerCase() === "owner").length}</div>
                <p className="text-sm text-muted-foreground">Admins</p>
              </CardContent>
            </Card>
            <Card className="premium-card">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold">{projects.length}</div>
                <p className="text-sm text-muted-foreground">Active Projects</p>
              </CardContent>
            </Card>
          </div>

          {/* Team Members Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMembers.map((member) => {
              const stats = getMemberStats(member.userId)
              const roleKey = member.role.toLowerCase() as keyof typeof roleColors;
              return (
                <Card key={member.userId} className="premium-card group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback>{(member.username || "U").charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-base">{member.username}</CardTitle>
                          <p className="text-xs text-muted-foreground">{member.email || "no-email@example.com"}</p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Badge className={cn("font-normal capitalize", roleColors[roleKey] || roleColors.member)}>
                      {member.role === "owner" ? "Admin" : member.role}
                    </Badge>

                    <div className="grid grid-cols-3 gap-4 text-center border-t pt-4">
                      <div>
                        <p className="text-lg font-bold">{stats.total}</p>
                        <p className="text-[10px] text-muted-foreground capitalize tracking-wider">Tasks</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-emerald-600">{stats.completed}</p>
                        <p className="text-[10px] text-muted-foreground capitalize tracking-wider">Done</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold">{stats.projects}</p>
                        <p className="text-[10px] text-muted-foreground capitalize tracking-wider">Projects</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {filteredMembers.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-1">No members found</h3>
              <p className="text-sm text-muted-foreground">Try adjusting your search query</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default function TeamPage() {
  return (
    <Suspense fallback={<Loading />}>
      <TeamContent />
    </Suspense>
  )
}
