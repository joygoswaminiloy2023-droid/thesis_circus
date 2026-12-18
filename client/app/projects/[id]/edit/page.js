'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Protected from '@/components/Protected';
import ProjectForm from '@/components/ProjectForm';
import Spinner from '@/components/Spinner';

export default function EditProject() {
  return <Protected needProfile><Inner /></Protected>;
}

function Inner() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [p, setP] = useState(null);

  useEffect(() => {
    api(`/api/projects/${id}`).then((d) => {
      if (d.project.authorId !== user.id) return router.replace(`/projects/${id}`);
      setP(d.project);
    }).catch(() => router.replace('/projects'));
  }, [id, user.id, router]);

  if (!p) return <div className="grid min-h-[50vh] place-items-center"><Spinner /></div>;
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="page-title mb-8">Edit your work</h1>
      <ProjectForm initial={p} />
    </div>
  );
}
