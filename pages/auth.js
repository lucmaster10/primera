import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('jobseeker');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    location: '',
    companyName: '',
    companyDescription: '',
    companyLocation: '',
    companyIndustry: '',
    companySize: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password, role });
      } else {
        const payload = {
          role,
          email: form.email,
          password: form.password,
          name: form.name,
          location: form.location,
        };
        if (role === 'employer') {
          payload.company = {
            name: form.companyName,
            description: form.companyDescription,
            location: form.companyLocation,
            industry: form.companyIndustry,
            size: form.companySize,
          };
        }
        await register(payload);
      }
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card" style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button
          type="button"
          className={`primary-button${mode === 'login' ? '' : ' outlined'}`}
          onClick={() => setMode('login')}
          style={mode === 'login' ? {} : { background: '#e2e8f0', color: '#0f172a' }}
        >
          Login
        </button>
        <button
          type="button"
          className={`primary-button${mode === 'register' ? '' : ' outlined'}`}
          onClick={() => setMode('register')}
          style={mode === 'register' ? {} : { background: '#e2e8f0', color: '#0f172a' }}
        >
          Sign up
        </button>
      </div>
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>I am a:</label>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="button"
            className="primary-button"
            onClick={() => setRole('jobseeker')}
            style={role === 'jobseeker' ? {} : { background: '#e2e8f0', color: '#0f172a' }}
          >
            Job seeker
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={() => setRole('employer')}
            style={role === 'employer' ? {} : { background: '#e2e8f0', color: '#0f172a' }}
          >
            Employer
          </button>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="form-grid">
        {mode === 'register' && (
          <>
            <div className="form-row">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-row">
              <label htmlFor="location">Location</label>
              <input id="location" name="location" value={form.location} onChange={handleChange} />
            </div>
            {role === 'employer' && (
              <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                <div className="form-row">
                  <label htmlFor="companyName">Company name</label>
                  <input
                    id="companyName"
                    name="companyName"
                    value={form.companyName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <label htmlFor="companyLocation">Company location</label>
                  <input
                    id="companyLocation"
                    name="companyLocation"
                    value={form.companyLocation}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-row">
                  <label htmlFor="companyIndustry">Industry</label>
                  <input
                    id="companyIndustry"
                    name="companyIndustry"
                    value={form.companyIndustry}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-row">
                  <label htmlFor="companySize">Company size</label>
                  <input
                    id="companySize"
                    name="companySize"
                    value={form.companySize}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-row" style={{ gridColumn: '1 / -1' }}>
                  <label htmlFor="companyDescription">Company description</label>
                  <textarea
                    id="companyDescription"
                    name="companyDescription"
                    value={form.companyDescription}
                    onChange={handleChange}
                    rows={4}
                  />
                </div>
              </div>
            )}
          </>
        )}
        <div className="form-row">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-row">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>
        {error && <p style={{ color: '#dc2626', fontWeight: 600 }}>{error}</p>}
        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}
        </button>
      </form>
    </section>
  );
}
