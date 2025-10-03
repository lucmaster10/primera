import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function ProfilePage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    if (!id) return;
    const loadProfile = async () => {
      const response = await fetch(`/api/users/${id}`);
      if (!response.ok) return;
      const data = await response.json();
      setProfile(data.user);
      setReviews(data.reviews || []);
    };
    const loadJobs = async () => {
      const response = await fetch('/api/jobs');
      const data = await response.json();
      setJobs(data.jobs.filter((job) => job.employerId === id));
    };
    loadProfile();
    loadJobs();
  }, [id]);

  if (!profile) {
    return <p>Loading profile…</p>;
  }

  const seekerReviews = reviews.filter((review) => review.targetType === 'jobseeker');
  const employerReviews = reviews.filter((review) => review.targetType === 'employer');

  const averageRating = (list) =>
    list.length > 0 ? (list.reduce((acc, review) => acc + review.rating, 0) / list.length).toFixed(1) : null;

  return (
    <div className="grid-two" style={{ alignItems: 'start' }}>
      <section className="card">
        <h1 className="section-title" style={{ marginBottom: '0.25rem' }}>
          {profile.name || 'Chambex Member'}
        </h1>
        <p style={{ margin: '0 0 0.75rem 0', color: '#475569' }}>{profile.location || 'Location not specified'}</p>
        {profile.role === 'jobseeker' ? (
          <>
            <h2 style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>Bio</h2>
            <p style={{ color: '#475569', whiteSpace: 'pre-line' }}>{profile.bio || 'No bio yet.'}</p>
            <h2 style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>Resume</h2>
            <pre
              style={{
                background: '#0f172a',
                color: '#e2e8f0',
                padding: '1rem',
                borderRadius: '12px',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
              }}
            >
              {profile.resume || 'Upload or paste your resume from the dashboard.'}
            </pre>
            <h2 style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>Work history</h2>
            {profile.workHistory.length === 0 && <p>No work history logged yet.</p>}
            <ul style={{ paddingLeft: '1.2rem' }}>
              {profile.workHistory.map((item) => (
                <li key={item.id} style={{ marginBottom: '0.75rem' }}>
                  <strong>{item.title}</strong> at {item.company}
                  <br />
                  <span style={{ color: '#64748b', fontSize: '0.9rem' }}>
                    {item.location} • {item.employmentType} • Hired{' '}
                    {new Date(item.hiredAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                  </span>
                </li>
              ))}
            </ul>
            <h2 style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>
              Employer feedback {averageRating(seekerReviews) && `(${averageRating(seekerReviews)} ★)`}
            </h2>
            {seekerReviews.length === 0 && <p>No reviews yet.</p>}
            <div className="list">
              {seekerReviews.map((review) => (
                <article key={review.id} className="card" style={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}>
                  <div className="rating-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div>
                  <p style={{ color: '#475569' }}>{review.comment}</p>
                </article>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 style={{ fontSize: '1.2rem', marginTop: '1.25rem' }}>Company overview</h2>
            <p style={{ color: '#475569' }}>{profile.company?.description || 'No description yet.'}</p>
            <div className="grid-two" style={{ marginTop: '1rem' }}>
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>Industry</h3>
                <p style={{ color: '#475569' }}>{profile.company?.industry || 'Not specified'}</p>
              </div>
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>Company size</h3>
                <p style={{ color: '#475569' }}>{profile.company?.size || 'Not specified'}</p>
              </div>
            </div>
            <h2 style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>
              Job openings
            </h2>
            {jobs.length === 0 && <p>No open roles right now.</p>}
            <ul style={{ paddingLeft: '1.2rem' }}>
              {jobs.map((job) => (
                <li key={job.id} style={{ marginBottom: '0.75rem' }}>
                  <a href={`/jobs/${job.id}`} className="nav-link" style={{ fontWeight: 600 }}>
                    {job.title}
                  </a>
                  <br />
                  <span style={{ color: '#64748b', fontSize: '0.9rem' }}>
                    {job.location} • {job.employmentType}
                  </span>
                </li>
              ))}
            </ul>
            <h2 style={{ fontSize: '1.2rem', marginTop: '1.5rem' }}>
              Candidate reviews {averageRating(employerReviews) && `(${averageRating(employerReviews)} ★)`}
            </h2>
            {employerReviews.length === 0 && <p>No reviews yet.</p>}
            <div className="list">
              {employerReviews.map((review) => (
                <article key={review.id} className="card" style={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}>
                  <div className="rating-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</div>
                  <p style={{ color: '#475569' }}>{review.comment}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
      {user?.id === profile.id && (
        <aside className="card">
          <h2 style={{ fontSize: '1.3rem' }}>Your profile controls</h2>
          <p style={{ color: '#475569' }}>
            Visit the dashboard to edit your information, manage jobs or review applications.
          </p>
          <a href="/dashboard" className="primary-button" style={{ display: 'inline-block', marginTop: '1rem' }}>
            Go to dashboard
          </a>
        </aside>
      )}
    </div>
  );
}
