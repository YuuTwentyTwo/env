import Link from 'next/link';
import { ReactNode } from 'react';

export default function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 text-slate-700">
            <span className="text-2xl font-semibold">SimpleFlow</span>
          </div>
          <h1 className="text-xl font-bold">{title}</h1>
        </div>
        {children}
        <p className="text-center text-sm text-slate-500">
          <Link href="/auth/login" className="underline mx-2">
            Login
          </Link>
          •
          <Link href="/auth/register" className="underline mx-2">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
