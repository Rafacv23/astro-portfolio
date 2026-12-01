import projectsData from "@lib/data/projects.json"

const projects: Project[] = projectsData.projects

export const getImportantProjects = (): Project[] =>
  projects.filter((project) => project.important)

// Newest first; toSorted leaves the source data untouched.
export const getSortedProjects = (): Project[] =>
  projects.toSorted((a, b) => b.year - a.year)
