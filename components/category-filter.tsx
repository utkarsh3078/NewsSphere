"use client"

import { useEffect, useState } from "react"
import { LayoutGrid, Cpu, BriefcaseBusiness, Trophy, HeartPulse, FlaskConical, Clapperboard, CalendarDays } from "lucide-react"

const categories = [
  ["all", "All News", LayoutGrid],
  ["technology", "Technology", Cpu],
  ["business", "Business", BriefcaseBusiness],
  ["sports", "Sports", Trophy],
  ["health", "Health", HeartPulse],
  ["science", "Science", FlaskConical],
  ["entertainment", "Entertainment", Clapperboard],
] as const

export default function CategoryFilter({ selected, onChange }: {
  selected: string
  onChange: (category: string) => void
}) {
  const [date, setDate] = useState("")
  useEffect(() => {
    function update() {
      setDate(new Date().toLocaleDateString("en-US", {weekday: "short", month: "short", day: "numeric", year: "numeric"}))
    }
    update()
    const timer = setInterval(update, 60000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="topics">
      <div className="wrap topic-row">
        <nav aria-label="News categories">
          {categories.map(([id, label, Icon]) => (
            <button key={id} aria-pressed={selected === id} onClick={e => {
              e.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" })
              onChange(id)
            }}>
              <Icon size={17} />{label}
            </button>
          ))}
        </nav>
        <span className="today"><CalendarDays size={16} />{date}</span>
      </div>
    </div>
  )
}
