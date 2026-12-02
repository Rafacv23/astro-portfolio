type Project = {
  name: string
  year: number
  img: string
  featured?: boolean
  description: string
  live?: string
  github?: string
}

type Job = {
  company: string
  role: string
  location: string
  start: string // YYYY-MM
  end: string | null // null = ongoing
  description: string
  url: string
  projects: {
    name: string
    description?: string
    stack: string[]
    link: string | null
  }[]
}

type Education = {
  school: string
  location: string
  url?: string | null
  degrees: string[]
}
