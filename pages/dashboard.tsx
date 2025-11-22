import { GetServerSideProps } from 'next';
import { getSession, signOut } from 'next-auth/react';
import prisma from '../lib/prisma';
import Link from 'next/link';
import { useState } from 'react';

interface WorkflowItem {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export default function Dashboard({ workflows }: { workflows: WorkflowItem[] }) {
  const [creating, setCreating] = useState(false);
  const [localWorkflows, setLocalWorkflows] = useState(workflows);

  const createWorkflow = async () => {
    const name = prompt('Nama workflow baru?') || 'Workflow Baru';
    setCreating(true);
    const res = await fetch('/api/workflows', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    setCreating(false);
    if (res.ok) {
      const data = await res.json();
      setLocalWorkflows([data, ...localWorkflows]);
    }
  };

  const runWorkflow = async (id: string) => {
    await fetch(`/api/workflows/${id}/run`, { method: 'POST' });
    alert('Workflow dijalankan di server (lihat log).');
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex justify-between items-center px-6 py-4 bg-white shadow-sm">
        <div>
          <h1 className="text-2xl font-bold">SimpleFlow Dashboard</h1>
          <p className="text-sm text-slate-500">Kelola workflow otomatisasi sederhana Anda.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => signOut({ callbackUrl: '/auth/login' })}
            className="text-sm text-slate-600 underline"
          >
            Logout
          </button>
          <button
            onClick={createWorkflow}
            className="bg-slate-900 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-50"
            disabled={creating}
          >
            {creating ? 'Membuat...' : 'Buat Workflow Baru'}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-bold mb-4">Workflow Anda</h2>
          <div className="space-y-3">
            {localWorkflows.length === 0 && <p className="text-sm text-slate-500">Belum ada workflow.</p>}
            {localWorkflows.map((wf) => (
              <div key={wf.id} className="flex items-center justify-between border border-slate-200 rounded-lg p-4">
                <div>
                  <h3 className="font-semibold">{wf.name}</h3>
                  <p className="text-sm text-slate-500">{wf.description || 'Tidak ada deskripsi'}</p>
                </div>
                <div className="flex gap-3">
                  <Link
                    href={`/workflow/${wf.id}`}
                    className="px-3 py-1 rounded-lg border border-slate-200 text-sm"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => runWorkflow(wf.id)}
                    className="px-3 py-1 rounded-lg bg-slate-900 text-white text-sm"
                  >
                    Run
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getSession(context);
  if (!session?.user?.email || !session.user.id) {
    return {
      redirect: {
        destination: '/auth/login',
        permanent: false
      }
    };
  }

  const workflows = await prisma.workflow.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      description: true,
      createdAt: true
    }
  });

  return {
    props: {
      workflows: workflows.map((wf) => ({ ...wf, createdAt: wf.createdAt.toISOString() }))
    }
  };
};
