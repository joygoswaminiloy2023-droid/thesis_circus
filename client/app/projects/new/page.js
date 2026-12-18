'use client';
import Protected from '@/components/Protected';
import ProjectForm from '@/components/ProjectForm';

export default function NewProject() {
  return (
    <Protected needProfile>
      <div className="container-x max-w-3xl py-10">
        <h1 className="page-title">Submit your work</h1>
        <p className="mt-1.5 mb-8 text-muted">Thesis paper or project. Add a PDF, a video and your links so people can actually see it.</p>
        <ProjectForm />
      </div>
    </Protected>
  );
}
