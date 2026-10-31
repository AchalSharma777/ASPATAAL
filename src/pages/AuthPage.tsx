import { useState } from 'react';
import { HeartPulse, User, Building2, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { navigate, type Route } from '@/lib/router';
import type { UserRole } from '@/lib/types';

interface AuthPageProps {
  route: Route & { name: 'auth' };
}

export function AuthPage({ route }: AuthPageProps) {
  const { signIn, signUp } = useAuth();
  const [role, setRole] = useState<UserRole>(route.role ?? 'patient');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSignUp = route.mode === 'signup';
  const isFacilitySignup = isSignUp && route.role === 'facility_manager';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    if (isSignUp) {
      const { error: err, needsConfirmation } = await signUp(email, password, fullName, phone, role);
      if (err) {
        setError(err);
        setLoading(false);
        return;
      }
      if (needsConfirmation) {
        setSuccess('Your account was created. Please confirm your email, then sign in to continue.');
        setLoading(false);
        return;
      }
      navigate(role === 'facility_manager' ? { name: 'register-facility' } : { name: 'facilities' });
    } else {
      const { error: err } = await signIn(email, password);
      if (err) {
        setError(err);
        setLoading(false);
        return;
      }
      navigate({ name: 'home' });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-yellow-50 to-white px-4 py-12">
      <div className="w-full max-w-md">
        <button onClick={() => navigate({ name: 'home' })} className="flex items-center gap-2 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white">
            <HeartPulse size={22} />
          </div>
          <span className="text-xl font-bold text-gray-900">ASPATAAL</span>
        </button>

        <div className="bg-white rounded-3xl shadow-xl p-8 border border-amber-100">
          <div className="text-center mb-6">
            <div className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center ${isFacilitySignup ? 'bg-amber-100 text-amber-600' : 'bg-sky-100 text-sky-600'}`}>
              {isFacilitySignup ? <Building2 size={28} /> : isSignUp ? <User size={28} /> : <HeartPulse size={28} />}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {isFacilitySignup ? 'Register Your Facility' : isSignUp ? 'Create Your Patient Account' : 'Welcome Back'}
            </h2>
            <p className="text-sm text-gray-500">
              {isFacilitySignup ? 'Create a facility manager account to list your clinic or hospital.' : isSignUp ? 'Save your details and book doctor slots for free.' : 'Sign in to manage your bookings'}
            </p>
          </div>

          {isFacilitySignup && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6">
              <ShieldCheck size={18} className="text-amber-600 mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-amber-800">For healthcare providers</div>
                <div className="text-xs text-amber-700 mt-1">After this account step, you’ll add your facility details, doctors, schedules, and subscription plan.</div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 text-green-700 text-sm px-4 py-3 rounded-xl mb-4">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <Input label="Full Name" value={fullName} onChange={setFullName} required placeholder="John Doe" />
                <Input label="Phone Number" value={phone} onChange={setPhone} required placeholder="+91 98765 43210" />
              </>
            )}
            <Input label="Email" type="email" value={email} onChange={setEmail} required placeholder="you@example.com" />
            <Input label="Password" type="password" value={password} onChange={setPassword} required placeholder="Min 6 characters" />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:shadow-amber-200 transition-all disabled:opacity-50"
            >
              {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            {isSignUp ? (
              <>
                Already have an account?{' '}
                <button onClick={() => navigate({ name: 'auth', mode: 'signin' })} className="text-amber-600 font-medium hover:underline">
                  Sign In
                </button>
              </>
            ) : (
              <>
                Don't have an account?{' '}
                <button onClick={() => navigate({ name: 'auth', mode: 'signup', role: 'patient' })} className="text-amber-600 font-medium hover:underline">
                  Sign Up Free
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', required, placeholder }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none transition-all text-sm"
      />
    </div>
  );
}
