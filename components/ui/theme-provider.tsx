"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"

type Theme = "light" | "dark" | "system"
type PortfolioStyle = "bryl-minimal" | "retro-mono"

type ThemeContextValue = {
  theme: Theme
  resolvedTheme: "light" | "dark"
  setTheme: (theme: Theme) => void
  portfolioStyle: PortfolioStyle
  setPortfolioStyle: (style: PortfolioStyle) => void
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "system",
  resolvedTheme: "light",
  setTheme: () => {},
  portfolioStyle: "bryl-minimal",
  setPortfolioStyle: () => {},
})

function getSystemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function applyTheme(theme: "light" | "dark") {
  const root = document.documentElement
  root.classList.toggle("dark", theme === "dark")
  root.style.colorScheme = theme
}

export function useTheme() {
  return React.useContext(ThemeContext)
}

export function ThemeProvider({ children }: React.PropsWithChildren) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    if (typeof window === "undefined") return "system"
    try {
      const savedTheme = localStorage.getItem("theme")
      if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
        return savedTheme
      }
    } catch {
      return "system"
    }
    return "system"
  })
  const [resolvedTheme, setResolvedTheme] = React.useState<"light" | "dark">("light")
  const [portfolioStyle, setPortfolioStyleState] = React.useState<PortfolioStyle>("bryl-minimal")

  const updateTheme = React.useCallback((nextTheme: Theme) => {
    const resolved = nextTheme === "system" ? getSystemTheme() : nextTheme
    setResolvedTheme(resolved)
    applyTheme(resolved)
  }, [])

  React.useEffect(() => {
    updateTheme(theme)
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handleSystemThemeChange = () => {
      if (theme === "system") updateTheme("system")
    }
    mediaQuery.addEventListener("change", handleSystemThemeChange)
    return () => mediaQuery.removeEventListener("change", handleSystemThemeChange)
  }, [theme, updateTheme])

  React.useEffect(() => {
    let active = true
    const syncPortfolioStyle = async () => {
      try {
        const response = await fetch("/api/portfolio-style", { cache: "no-store" })
        if (!response.ok) throw new Error(`Failed to load portfolio style (${response.status})`)
        const data = await response.json()
        if (!active || (data.style !== "bryl-minimal" && data.style !== "retro-mono")) return
        setPortfolioStyleState(data.style)
        document.documentElement.dataset.portfolioStyle = data.style
      } catch (error) {
        console.error("Failed to sync portfolio style:", error)
      }
    }

    void syncPortfolioStyle()
    const intervalId = window.setInterval(() => void syncPortfolioStyle(), 15000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [])

  const setTheme = React.useCallback((nextTheme: Theme) => {
    setThemeState(nextTheme)
    try {
      localStorage.setItem("theme", nextTheme)
    } catch {
      // Theme changes still apply when storage is unavailable.
    }
  }, [])

  const setPortfolioStyle = React.useCallback((nextStyle: PortfolioStyle) => {
    setPortfolioStyleState(nextStyle)
    document.documentElement.dataset.portfolioStyle = nextStyle
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, portfolioStyle, setPortfolioStyle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  const toggleTheme = () => {
    setTheme(resolvedTheme === "light" ? "dark" : "light")
  }

  return (
    <Button className="hover:bg-gray-600" variant="secondary" size="icon" onClick={toggleTheme}>
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}

export function PortfolioStyleToggle() {
  const { portfolioStyle, setPortfolioStyle } = useTheme()
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")

  const chooseStyle = async (style: PortfolioStyle) => {
    if (saving || style === portfolioStyle) return
    setSaving(true)
    setError("")
    try {
      const response = await fetch("/api/portfolio-style", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ style }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error || `Failed to save portfolio style (${response.status})`)
      }
      setPortfolioStyle(style)
    } catch (cause) {
      console.error("Failed to save portfolio style:", cause)
      setError(cause instanceof Error ? cause.message : "Failed to save portfolio style")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div
        role="group"
        aria-label="Portfolio design"
        className="flex items-center rounded-lg border bg-background p-1 font-mono text-[10px]"
      >
        <button
          type="button"
          disabled={saving}
          aria-pressed={portfolioStyle === "bryl-minimal"}
          onClick={() => void chooseStyle("bryl-minimal")}
          className={`rounded-md px-2 py-1.5 transition disabled:opacity-60 ${
            portfolioStyle === "bryl-minimal"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Classic
        </button>
        <button
          type="button"
          disabled={saving}
          aria-pressed={portfolioStyle === "retro-mono"}
          onClick={() => void chooseStyle("retro-mono")}
          className={`rounded-md px-2 py-1.5 transition disabled:opacity-60 ${
            portfolioStyle === "retro-mono"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Classic 1.5
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </>
  )
}