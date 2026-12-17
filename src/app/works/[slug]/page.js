import { notFound } from "next/navigation";
import { ProjectPage } from "@/components/project/ProjectPage";
import { PROJECTS, getNextProject, getProject } from "@/data/projects";

// Every project is prerendered at build time.
export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.description ?? project.intro?.paragraphs[0],
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return <ProjectPage project={project} next={getNextProject(slug)} />;
}
