import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { LogIn, UserPlus, ShieldCheck, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';
import { CitySelect } from '../components/CitySelect.js';
import { useAuth } from '../context/AuthContext.js';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register, quickSwitch } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );
  const redirectPath = searchParams.get('redirect') || '/dashboard';

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [preferredTransport, setPreferredTransport] = useState('ANY');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({
          email,
          password,
          fullName,
          phone,
          city,
          preferredTransport
        });
      }
      navigate(redirectPath);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleTestRole = async (roleKey: 'admin' | 'ops' | 'arjun' | 'priya') => {
    setLoading(true);
    setError(null);
    try {
      await quickSwitch(roleKey);
      if (roleKey === 'admin' || roleKey === 'ops') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl border border-slate-200/90 shadow-elevated">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <img src="/logo-icon.svg" alt="Routogether" className="w-8 h-8 object-contain" />
            <span className="text-xl font-extrabold font-brand tracking-tight">
              <span className="text-brand-midnight">ROUTO</span>
              <span className="text-brand-teal">GETHER</span>
            </span>
          </Link>
          <h2 className="text-2xl font-extrabold text-brand-midnight font-brand">
            {mode === 'login' ? 'Sign in to Your Account' : 'Join the Collective Network'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            "Travel Together. Save Together."
          </p>
        </div>

        {/* 1-Click Testing Credentials Banner */}
        <div className="p-3.5 bg-brand-cloud rounded-2xl border border-slate-200 text-xs space-y-2">
          <div className="flex items-center justify-between font-bold text-brand-midnight text-[11px]">
            <span className="flex items-center gap-1 text-brand-saffronDark">
              <Sparkles className="w-3.5 h-3.5" /> 1-Click Demo Profiles:
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleTestRole('admin')}
              className="p-1.5 rounded-lg bg-slate-900 text-brand-saffron font-bold text-[10px] hover:bg-slate-800 transition"
            >
              Vikramaditya (Admin)
            </button>
            <button
              type="button"
              onClick={() => handleTestRole('ops')}
              className="p-1.5 rounded-lg bg-slate-900 text-brand-mint font-bold text-[10px] hover:bg-slate-800 transition"
            >
              Ananya (Ops Mgr)
            </button>
            <button
              type="button"
              onClick={() => handleTestRole('arjun')}
              className="p-1.5 rounded-lg bg-brand-softGrey text-brand-midnight font-bold text-[10px] hover:bg-slate-200 transition"
            >
              Arjun (Flight Pax)
            </button>
            <button
              type="button"
              onClick={() => handleTestRole('priya')}
              className="p-1.5 rounded-lg bg-brand-softGrey text-brand-midnight font-bold text-[10px] hover:bg-slate-200 transition"
            >
              Priya (Chhath Pax)
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Mode Switcher Tabs */}
        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-lg transition ${
              mode === 'login' ? 'bg-white text-brand-midnight shadow-sm' : 'text-slate-500'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-lg transition ${
              mode === 'register' ? 'bg-white text-brand-midnight shadow-sm' : 'text-slate-500'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {mode === 'register' && (
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Arjun Sharma"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl"
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl"
            />
          </div>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Mobile Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <CitySelect
                    label="Home City"
                    value={city}
                    onChange={setCity}
                    placeholder="Select City"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Preferred Transport</label>
                <select
                  value={preferredTransport}
                  onChange={(e) => setPreferredTransport(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  <option value="ANY">Any / Multi-Modal</option>
                  <option value="FLIGHT">Flight</option>
                  <option value="TRAIN">Train</option>
                  <option value="BUS">AC Sleeper Bus</option>
                </select>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brand-midnight hover:bg-brand-teal text-white font-extrabold text-sm transition shadow-md flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : mode === 'login' ? (
              <>
                <LogIn className="w-4 h-4 text-brand-saffron" />
                <span>Sign In to Routogether</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4 text-brand-saffron" />
                <span>Create Passenger Account</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

