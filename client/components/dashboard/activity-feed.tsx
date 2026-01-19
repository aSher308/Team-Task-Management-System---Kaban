"use client"

import React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useTaskStore } from "@/lib/store"
import { CheckCircle2, Edit, PlusCircle, UserPlus, MessageSquare } from "lucide-react"
import type { Activity } from "@/lib/types"

const activityIcons: Record<string, React.ReactNode> = {
  task_created: <PlusCircle className="h-4 w-4 text-emerald-600" />,
  task_updated: <Edit className="h-4 w-4 text-blue-600" />,
  task_completed: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
  member_added: <UserPlus className="h-4 w-4 text-purple-600" />,
  comment_added: <MessageSquare className="h-4 w-4 text-amber-600" />,
  project_created: <PlusCircle className="h-4 w-4 text-indigo-600" />,
  project_deleted: <Trash2 className="h-4 w-4 text-red-600" />,
}

const activityMessages: Record<string, (activity: Activity) => string> = {
  task_created: (a) => `created task "${a.taskTitle}"`,
  task_updated: (a) => `updated task "${a.taskTitle}"`,
  task_completed: (a) => `completed task "${a.taskTitle}"`,
  member_added: (a) => `added a member to project "${a.projectName}"`,
  comment_added: (a) => `commented on "${a.taskTitle}"`,
  project_created: (a) => `created project "${a.projectName}"`,
  project_deleted: (a) => `deleted project "${a.projectName}"`,
}

import { Trash2 } from "lucide-react"

function formatTimeAgo(timestamp: string): string {
  const now = new Date()
  const date = new Date(timestamp)
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export function ActivityFeed() {
  const { activities } = useTaskStore()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.slice(0, 8).map((activity) => (
            <div key={activity.id} className="flex items-start gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={activity.user.avatar || "/placeholder.svg"} alt={activity.user.name} />
                <AvatarFallback>{activity.user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{activity.user.name}</span>
                  {activityIcons[activity.type] || <PlusCircle className="h-4 w-4 text-muted-foreground" />}
                </div>
                <p className="text-sm text-muted-foreground">
                  {activityMessages[activity.type]
                    ? activityMessages[activity.type](activity)
                    : activity.action || "performed an action"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatTimeAgo(activity.timestamp)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
