type Project = {
  name: string
  slug: string
  languages: string[]
  year: number
  functionalities: string[]
  img: string
  important: boolean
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
  degree: string
  location: string
  url?: string | null
}
