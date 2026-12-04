import projectsData from "@lib/data/projects.json"

const projects: Project[] = projectsData.projects

// Curated for the home page: one row per project, five max.
export const getFeaturedProjects = (): Project[] => projects.filter((project) => project.featured)

// Newest first; toSorted leaves the source data untouched.
export const getSortedProjects = (): Project[] =>
  projects.toSorted((a, b) => b.year - a.year)
