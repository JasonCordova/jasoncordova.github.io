import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import projectData from '../../../../public/data.json';
import './index.css';

const githubSVG = <svg className="large" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 2048"><path d="M769 1756v56l1 17v100l.96 13c.16 5.07-1.43 17.1-2.99 22-8.28 26.07-30.12 33.29-54.97 33-13.8-.17-29.05-6.73-42-11.58l-73-30.11c-110.59-50.78-204.1-116.27-292-200.35L282.96 1731a1031.981 1031.981 0 0 1-55.57-63c-110.03-135.43-181.05-293.54-211.97-465-4.78-26.51-8-53.23-10.59-80l-1.92-23-.91-10-1.04-17v-14L0 1047v-47l.96-12v-14l1-11c1.28-29.45 4.56-58.79 8.77-88 14.12-97.96 41.77-190.05 82.96-280 39.14-85.46 92.1-167.93 153.59-239l35.63-39L333 267.91C469.19 141.67 651.04 50.43 834 17.42c37.8-6.81 75.73-11.88 114-14.51l26-1.95h14l12-.96h48l12 .96h14l11 1c29.46 1.28 58.78 4.56 88 8.77 61.04 8.8 127.9 24.29 186 44.96 109.99 39.14 207.12 91.09 299 163.52 28.16 22.2 55.11 46.06 81 70.83l31 31.96c21.59 21.65 49.11 55.39 67.88 80 55.5 72.75 101.91 152.98 135.92 238 37.06 92.65 59.75 185.71 69.37 285l3.83 58 1 17v46l-.96 12v13l-1.04 12v9l-2.83 31c-3.49 34.89-8.16 69.61-15.17 104-44.69 219.26-155.93 411.85-322 561.83-89.42 80.76-194.3 144.13-306 188.77l-18 6.82-34 11.57c-4.18.9-5.78.99-10 1.01h-12c-13.02-.16-27.14-6.61-35.1-17-3.6-4.7-5.61-8.44-7.56-14-2.5-7.18-3.33-12.42-3.34-20v-76l1-15v-206l-.91-12c-2.03-28.98-7.22-57.71-17.51-85-7.35-19.47-17.2-37.58-30-54l-19.58-22 25-3.42 51-8.19c54.36-10.19 108.1-25.5 158-49.65 52.95-25.63 101.36-63.27 137.58-109.74 50.93-65.35 76.26-143.85 87.55-225l4.96-49 .91-10 1-21v-49l-.91-12c-1.8-26.19-5.46-52.63-12.51-78-10.9-39.18-26.71-77.03-49.25-111l-27.75-38c-2.91-3.55-12.22-13.35-12.97-17-.6-2.94 1.73-8.04 2.72-11l6.78-23c4.94-19.78 7.59-39.72 8.98-60l.91-12v-22l-1.04-12v-9c-2.7-27.03-7.77-53.92-15.38-80l-9.92-30c-1.14-3.25-3.28-10.08-6.05-12.02-3.21-2.24-20.08-3.03-24.61-2.98l-9 .83c-21.67 2.1-38.08 5.17-59 11.45-40.24 12.07-78.4 30.15-115 50.58l-51 30.83c-4.29 2.76-17.99 12.91-22 13.34-2.49.27-7.38-1.46-10-2.15l-19-4.75-61-12.88c-36-6.25-72.55-10.7-109-12.29l-11-1h-15l-12-.96h-37l-12 .96h-15l-10 .95-28 1.92c-32.85 3.18-65.57 6.92-98 13.37l-52 11.67c-4.48 1.12-19.54 5.81-23 4.99-2.6-.61-7.59-4.25-10-5.86l-17-11-51-30.14c-43.58-24.17-98.7-48.15-148-56.43l-31-3.25c-4.01-.28-19.8 1.05-22.78 3.4-2.81 2.23-4.15 7.1-5.41 10.42l-9.09 27c-12.64 41.96-18.23 83.25-17.72 127l.91 10c1.47 21.46 4.23 42.06 9.46 63l6.49 22c.97 2.8 3.49 8.2 2.91 11-.59 2.84-3.73 5.85-5.62 8l-11.73 14c-12.64 16.2-24.49 33.06-34.56 51-28.51 50.79-44.42 103.13-50.03 161L374 954v44l1 21 .91 10 6.67 62c12.01 77.41 36.27 147.89 83.79 211 12.93 17.17 29.7 35.43 45.63 49.83 28.06 25.38 60.17 46.12 94 62.92 48.16 23.92 104.23 39.75 157 49.64l52 8.34 24 3.27-18.99 21c-11.91 15.18-22.51 33.92-29.33 52-5.28 14.01-9.64 28.33-12.68 43-.83 4.05-2.63 18.27-4.59 20.59-1.67 1.95-6.91 3.96-9.41 4.96l-22 8.12c-17.26 5.75-50.06 13.12-68 13.33l-15 .96-17-.96c-7.2-.09-14.91-1.52-22-2.75-43.13-7.5-81.51-29.83-110.83-62.25-22.61-25-31.11-45.01-50.59-70-7.19-9.22-14.34-16.76-22.58-25-31.48-31.48-68.49-54.19-114-55.96-4.56-.18-5.9.4-10 .79-10.26.98-19.29.84-29 5.5-5.86 2.81-11.47 7.57-10.8 14.67.8 8.6 8.97 17.23 14.8 23 20.52 20.31 34.56 20.57 57 43 27.84 27.83 55.17 71.6 72.75 107l11.11 26c7.38 17.85 17.73 36.4 30.43 51 35.85 41.22 81.92 60.4 134.71 69.08l36 3.92 22 1h9l15-1c15.61-.02 31.52-1.7 47-3.72l47-7.28Z"/></svg>;
const linkSVG = <svg className="large" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 95.782 95.656"><path d="M67.892.229c14.51-1.87 26.6 7.88 27.81 22.54.98 11.85-7.19 19.38-14.81 27s-13.47 14.86-25 15.81c-6.63.55-21.64-3.87-19.67-12.55 2.26-10.41 12.96.6 18.67 0 4.23-.06 8.08-3.53 11-6.3 6.63-6.3 21.8-17.81 15.91-27.94a13.263 13.263 0 0 0-5.91-5.45c-8.59-4.04-14.32 4.5-20 9.28-3.53 2.98-9.2 4.85-11.22-.91-1.38-3.94 1.79-7.31 4.26-9.94 6.45-6.84 9.82-9.5 18.96-11.54Zm-30 30c6.7-.86 19.97 1.62 21.67 9.55.71 3.32-1.05 6.97-4.69 7.34-4.37.44-8.04-5.22-13.98-4.83-3.82.26-7.3 3.1-10 5.57l-8 7.91c-5.19 5.19-13.28 11.82-9.43 20a13.647 13.647 0 0 0 2.65 3.78c9.4 9.39 16.8-.75 23.78-6.63 3.53-2.98 9.2-4.85 11.22.91 1.51 4.32-2.51 8.16-5.24 10.94-6.2 6.32-13.64 11.59-22.98 10.81-13.21-1.09-23.94-12.22-22.81-25.81.91-11.01 7.49-16.68 14.81-24 8.26-8.26 11.23-12.92 23-15.54Z"/></svg>;

export async function generateMetadata({ params }) {
  const { projectId } = await params;
  const project = projectData[projectId];

  return {
    title: project ? `${project.name} - Jason Cordova` : "Project Not Found",
    description: project?.description || "Jason Cordova is a Software Engineer based in New Jersey specializing in Backend Development & QA.",
  };
}

export function generateStaticParams() {
  return Object.keys(projectData).map(projectId => ({ projectId }));
}

export default async function ProjectPage({ params }) {
  const { projectId } = await params;
  const project = projectData[projectId];
  if (!project) notFound();

  return (
    <main className="body-panel header-gap project-detail">
      <div className="mw g6" data-reveal-group="on-load">
        <header>
          <Link href="/projects" className="project-back fade-in">All projects</Link>

          <div className="fr center-sb wg1 project-detail-heading">
            <div>
              <h1 className="project-detail-title fade-in">{project.name}</h1>
              <p className="project-detail-subtitle fade-in">{project.subtitle}</p>
            </div>

            {(project.github || project.url) && (
              <div className="project-links">
                {project.github && (
                  <a href={project.github} target="_blank" rel="noreferrer" className="fade-in" aria-label="GitHub">
                    {githubSVG}
                  </a>
                )}
                {project.url && (
                  <a href={project.url} target="_blank" rel="noreferrer" className="fade-in" aria-label="Live demo">
                    {linkSVG}
                  </a>
                )}
              </div>
            )}
          </div>
        </header>

        <section className="project-details" aria-label="Project information">
          <div className="project-detail-description fade-in">
            <h2>Overview</h2>
            <p>{project.description}</p>
          </div>

          <div className="project-detail-tools fade-in">
            <h2>Tools</h2>
            <ul>
              {project.tech.map(tool => <li key={tool}>{tool}</li>)}
            </ul>
          </div>
        </section>

        {project.image && (
          <div className="project-graphic project-image fade-in">
            <Image src={project.image} alt={`Screenshot of ${project.name}`} fill />
          </div>
        )}

        {project.video && (
          <video
            className="project-graphic fade-in"
            src={project.video}
            poster={project.video_poster || undefined}
            aria-label={`${project.name} demo video`}
            autoPlay
            muted
            loop
            playsInline
          />
        )}

      </div>
    </main>
  );
}
