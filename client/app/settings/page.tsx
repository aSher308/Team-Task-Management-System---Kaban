"use client"

import React from "react"

import { useState, useEffect } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTaskStore } from "@/lib/store"
import { Bell, Shield, Palette, User, Building, Save } from "lucide-react"

export default function SettingsPage() {
  const { currentUser } = useTaskStore()
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    bio: "Product Manager at Tech Company",
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const { updateProfile, changePassword } = useTaskStore()

  useEffect(() => {
    if (currentUser) {
      setProfileForm(prev => ({
        ...prev,
        name: currentUser.name || prev.name,
        email: currentUser.email || prev.email,
      }))
    }
  }, [currentUser])

  const [workspaceForm, setWorkspaceForm] = useState({
    name: "TaskFlow Workspace",
    description: "Our team collaboration hub for managing projects and tasks",
  })

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    taskAssigned: true,
    taskCompleted: true,
    projectUpdates: true,
    weeklyDigest: false,
    mentions: true,
  })

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = await updateProfile({
      username: profileForm.name,
      email: profileForm.email
    })
    if (result.success) {
      alert("Profile updated successfully!")
    } else {
      alert("Failed to update profile: " + result.error)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("New passwords do not match")
      return
    }
    const result = await changePassword({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    })
    if (result.success) {
      alert("Password changed successfully!")
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" })
    } else {
      alert("Failed to change password: " + result.error)
    }
  }

  const handleWorkspaceSave = (e: React.FormEvent) => {
    e.preventDefault()
    alert("Workspace settings saved!")
  }

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader
          title="Settings"
          description="Manage your account and workspace preferences"
        />
        <main className="flex-1 overflow-y-auto p-6">
          <Tabs defaultValue="profile" className="max-w-4xl">
            <TabsList className="mb-6">
              <TabsTrigger value="profile" className="gap-2">
                <User className="h-4 w-4" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="appearance" className="gap-2">
                <Palette className="h-4 w-4" />
                Appearance
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-2">
                <Shield className="h-4 w-4" />
                Security
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Settings</CardTitle>
                  <CardDescription>
                    Update your personal information
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileSave} className="space-y-6">
                    {/* Avatar */}
                    <div className="flex items-center gap-6">
                      <Avatar className="h-20 w-20">
                        <AvatarImage src={currentUser?.avatar || undefined} alt={currentUser?.name || "User"} />
                        <AvatarFallback className="text-2xl">{currentUser?.name?.charAt(0) || "U"}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">Profile Avatar</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Avatar is automatically generated from your name via DiceBear.
                        </p>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={profileForm.email}
                          disabled
                        />
                        <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit">
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>
                    Manage your password and account security
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <Input
                        id="current-password"
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <Input
                          id="new-password"
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                        <Input
                          id="confirm-password"
                          type="password"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button type="submit">
                        <Shield className="mr-2 h-4 w-4" />
                        Change Password
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Appearance Tab */}
            <TabsContent value="appearance">
              <Card>
                <CardHeader>
                  <CardTitle>Appearance</CardTitle>
                  <CardDescription>
                    Customize the look and feel of the application
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium mb-4">Theme</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <button
                        type="button"
                        className="flex flex-col items-center gap-2 rounded-lg border-2 border-border p-4 hover:border-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                        onClick={() => {
                          localStorage.setItem("theme", "light")
                          document.documentElement.classList.remove("dark")
                        }}
                      >
                        <div className="h-16 w-full rounded-md bg-white border border-border" />
                        <span className="text-sm">Light</span>
                      </button>
                      <button
                        type="button"
                        className="flex flex-col items-center gap-2 rounded-lg border-2 border-border p-4 hover:border-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                        onClick={() => {
                          localStorage.setItem("theme", "dark")
                          document.documentElement.classList.add("dark")
                        }}
                      >
                        <div className="h-16 w-full rounded-md bg-zinc-900 border border-border" />
                        <span className="text-sm">Dark</span>
                      </button>
                      <button
                        type="button"
                        className="flex flex-col items-center gap-2 rounded-lg border-2 border-border p-4 hover:border-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                        onClick={() => {
                          localStorage.removeItem("theme")
                          const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
                          document.documentElement.classList.toggle("dark", prefersDark)
                        }}
                      >
                        <div className="h-16 w-full rounded-md bg-gradient-to-r from-white to-zinc-900 border border-border" />
                        <span className="text-sm">System</span>
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
