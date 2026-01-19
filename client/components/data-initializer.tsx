"use client"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useTaskStore } from "@/lib/store"

export function DataInitializer({ children }: { children: React.ReactNode }) {
    const init = useTaskStore((state) => state.init)
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null

        if (!token && pathname !== "/login" && pathname !== "/register") {
            router.push("/login")
        } else if (token) {
            init()
        }
    }, [init, pathname, router])

    return <>{children}</>
}
