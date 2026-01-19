"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  KanbanSquare,
  FolderKanban,
  Users,
  Settings,
  Plus,
  ChevronDown,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTaskStore } from "@/lib/store"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Kanban Board", href: "/kanban", icon: KanbanSquare },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Team", href: "/team", icon: Users },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { projects, currentUser } = useTaskStore()

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-border bg-sidebar/95 backdrop-blur supports-[backdrop-filter]:bg-sidebar/60">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <KanbanSquare className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="text-lg font-semibold text-sidebar-foreground">TaskFlow</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        <div className="mb-4">
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Menu
          </p>
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </div>

        {/* Projects */}
        <div className="pt-4">
          <div className="mb-2 flex items-center justify-between px-3">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              My Projects
            </p>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-1 mb-4">
            {projects
              .filter(p => p.members.some(m => String(m.userId) === String(currentUser?.id) && (m.role.toLowerCase() === 'owner' || m.role.toLowerCase() === 'admin')))
              .map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent/50 group"
                >
                  <div
                    className="h-3 w-3 rounded-full ring-2 ring-primary/20"
                    style={{ backgroundColor: project.color }}
                  />
                  <span className="truncate font-medium">{project.name}</span>
                </Link>
              ))}
            {projects.filter(p => p.members.some(m => String(m.userId) === String(currentUser?.id) && (m.role.toLowerCase() === 'owner' || m.role.toLowerCase() === 'admin'))).length === 0 && (
              <p className="px-3 text-xs text-muted-foreground italic">No managed projects</p>
            )}
          </div>

          <div className="mb-2 px-3">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Joined Projects
            </p>
          </div>
          <div className="space-y-1">
            {projects
              .filter(p => !p.members.some(m => String(m.userId) === String(currentUser?.id) && (m.role.toLowerCase() === 'owner' || m.role.toLowerCase() === 'admin')))
              .map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent/50"
                >
                  <div
                    className="h-3 w-3 rounded-full opacity-70"
                    style={{ backgroundColor: project.color }}
                  />
                  <span className="truncate">{project.name}</span>
                </Link>
              ))}
          </div>
        </div>
      </nav>

      {/* User menu */}
      <div className="border-t border-sidebar-border p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 px-2 h-14 hover:bg-sidebar-accent/50 bg-sidebar-accent/10"
            >
              <Avatar className="h-9 w-9 border-2 border-primary/20">
                <AvatarImage src={currentUser?.avatar || "/placeholder.svg"} alt={currentUser?.name || "User"} />
                <AvatarFallback className="bg-primary/10 text-primary">{currentUser?.name?.charAt(0) || "U"}</AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-semibold truncate">{currentUser?.name || "Guest"}</p>
                <p className="text-xs text-muted-foreground capitalize truncate">{currentUser?.role || "Viewer"}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem asChild>
              <Link href="/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600" onClick={() => {
              localStorage.removeItem("auth_token")
              window.location.href = "/login"
            }}>
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  )
}
