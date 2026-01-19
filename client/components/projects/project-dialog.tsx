"use client"

import React from "react"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useTaskStore } from "@/lib/store"
import type { Project } from "@/lib/types"

const colorOptions = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#84cc16", // lime
]

interface ProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: Project | null
}

export function ProjectDialog({ open, onOpenChange, project }: ProjectDialogProps) {
  const { members, addProject, updateProject } = useTaskStore()
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: colorOptions[0],
    memberIds: [] as number[],
  })

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        description: project.description,
        color: project.color,
        memberIds: project.members.map((m) => m.userId),
      })
    } else {
      setFormData({
        name: "",
        description: "",
        color: colorOptions[0],
        memberIds: [members[0]?.userId].filter((id): id is number => id !== undefined),
      })
    }
  }, [project, members])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const selectedMembers = members.filter((m) => formData.memberIds.includes(m.userId))

    if (project) {
      updateProject(project.id, {
        name: formData.name,
        description: formData.description,
        color: formData.color,
        members: selectedMembers,
      })
    } else {
      addProject({
        name: formData.name,
        description: formData.description,
        color: formData.color,
        members: selectedMembers,
      })
    }
    onOpenChange(false)
  }

  const toggleMember = (memberId: number) => {
    setFormData((prev) => ({
      ...prev,
      memberIds: prev.memberIds.includes(memberId)
        ? prev.memberIds.filter((id) => id !== memberId)
        : [...prev.memberIds, memberId],
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{project ? "Edit Project" : "Create New Project"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="My Awesome Project"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your project..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`h-8 w-8 rounded-full transition-transform hover:scale-110 ${formData.color === color ? "ring-2 ring-offset-2 ring-primary" : ""
                    }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData({ ...formData, color })}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Team Members</Label>
            <div className="space-y-2 rounded-lg border border-border p-3 max-h-40 overflow-y-auto">
              {members.map((member) => (
                <div key={member.userId} className="flex items-center gap-3">
                  <Checkbox
                    id={`member-${member.userId}`}
                    checked={formData.memberIds.includes(member.userId)}
                    onCheckedChange={() => toggleMember(member.userId)}
                  />
                  <label
                    htmlFor={`member-${member.userId}`}
                    className="flex items-center gap-2 text-sm cursor-pointer flex-1"
                  >
                    <div className="h-6 w-6 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                      <span className="text-[10px] font-medium">
                        {(member.username || "U").charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span>{member.username}</span>
                    <span className="text-muted-foreground text-xs">({member.role})</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{project ? "Update" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
