import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function JobDetailsPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    const loadJob = async () => {
      const response = await fetch(`/api/jobs/${id}`);
      if (!response.ok) return;
      const data = await response.json();
      setJob(data.job);
    };
    const loadApplications = async () => {
      const response = await fetch(`/api/jobs/${id}/applications`);
      const data = await response.json();
      setApplications(data.applications);
    };
    loadJob();
    loadApplications();
  }, [id]);

  useEffect(() => {
    if (!user || user.role !== 'jobseeker') return;
    const existing = applications.find((item) => item.jobSeekerId === user.id);
    setHasApplied(Boolean(existing));
  }, [applications, user]);

  const handleApply = async () => {
    if (!user) {
      setMessage('Please log in as a job seeker to apply.');
      return;
    }
    if (user.role !== 'jobseeker') {
      setMessage('Only job seeker accounts can submit applications.');
      return;
    }
    try {
      const response = await fetch(`/api/jobs/${id}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobSeekerId: user.id }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message);
      }
      const data = await response.json();
      setApplications((prev) => [...prev, data.application]);
      setHasApplied(true);
      setMessage('Application submitted! Good luck.');
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (!job) {
    return <p>Loading job details…</p>;
  }

  return (
    <article className="card">
      <header>
        <h1 className="section-title" style={{ marginBottom: '0.5rem' }}>
          {job.title}
        </h1>
        <p style={{ margin: 0, color: '#475569', fontWeight: 600 }}>{job.companyName}</p>
        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span className="badge">{job.location}</span>
          <span className="badge" style={{ background: 'rgba(22, 163, 74, 0.12)', color: '#15803d' }}>
            {job.employmentType}
          </span>
          {job.salary && (
            <span className="badge" style={{ background: 'rgba(244, 114, 182, 0.15)', color: '#c026d3' }}>
              {job.salary}
            </span>
          )}
        </div>
      </header>
      <section style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>About the role</h2>
        <p style={{ color: '#475569', whiteSpace: 'pre-line' }}>{job.description}</p>
      </section>
      <section style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>Requirements</h2>
        <p style={{ color: '#475569', whiteSpace: 'pre-line' }}>{job.requirements || 'Not provided.'}</p>
      </section>
      <section style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>Applications</h2>
        <p style={{ color: '#64748b' }}>
          {applications.length} applicant{applications.length === 1 ? '' : 's'} so far.
        </p>
        {user?.role === 'jobseeker' && (
          <button
            type="button"
            className="primary-button"
            onClick={handleApply}
            disabled={hasApplied}
            style={hasApplied ? { background: '#94a3b8', cursor: 'not-allowed' } : undefined}
          >
            {hasApplied ? 'Already applied' : 'Apply now'}
          </button>
        )}
        {!user && (
          <p style={{ marginTop: '0.75rem', color: '#475569' }}>
            Create a free job seeker account to apply with your Chambex profile.
          </p>
        )}
        {message && <p style={{ marginTop: '0.75rem', color: '#16a34a' }}>{message}</p>}
      </section>
    </article>
  );
}
