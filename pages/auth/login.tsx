import { FormEvent, useState } from 'react';
import { getCsrfToken, signIn } from 'next-auth/react';
import { GetServerSideProps } from 'next';
import AuthLayout from '../../components/AuthLayout';

export default function Login({ csrfToken }: { csrfToken?: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result = await signIn('credentials', { redirect: false, email, password });
    setLoading(false);
    if (result?.error) {
      setError(result.error);
    } else {
      window.location.href = '/dashboard';
    }
  };

  return (
    <AuthLayout title="Login">
      <form onSubmit={onSubmit} className="space-y-4">
        <input name="csrfToken" type="hidden" defaultValue={csrfToken} />
        <div className="space-y-2">
          <label className="text-sm font-medium">Email</label>
          <input
            type="email"
            className="w-full rounded-lg border border-slate-200 px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Password</label>
          <input
            type="password"
            className="w-full rounded-lg border border-slate-200 px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          className="w-full bg-slate-900 text-white rounded-lg py-2 font-semibold disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <div className="pt-4">
        <button
          onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
          className="w-full border border-slate-300 rounded-lg py-2 font-medium hover:bg-slate-50"
        >
          Login dengan Google
        </button>
      </div>
    </AuthLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const csrfToken = await getCsrfToken(context);
  return { props: { csrfToken } };
};
