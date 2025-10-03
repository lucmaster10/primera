import Link from 'next/link';

const formatRelativeTime = (input) => {
  const date = new Date(input);
  const now = new Date();
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const divisions = [
    { amount: 60, unit: 'second' },
    { amount: 60, unit: 'minute' },
    { amount: 24, unit: 'hour' },
    { amount: 7, unit: 'day' },
    { amount: 4.34524, unit: 'week' },
    { amount: 12, unit: 'month' },
    { amount: Infinity, unit: 'year' },
  ];

  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  let duration = seconds;

  for (const division of divisions) {
    if (Math.abs(duration) < division.amount) {
      return formatter.format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }
  return formatter.format(Math.round(duration), 'year');
};

export default function JobCard({ job }) {
  return (
    <article className="card">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
        <div>
          <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.3rem' }}>{job.title}</h3>
          <p style={{ margin: 0, color: '#475569', fontWeight: 500 }}>{job.companyName}</p>
          <div style={{ marginTop: '0.35rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', color: '#64748b' }}>
            <span className="badge">{job.location}</span>
            <span className="badge" style={{ background: 'rgba(22, 163, 74, 0.12)', color: '#15803d' }}>
              {job.employmentType}
            </span>
          </div>
        </div>
        <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          Posted {formatRelativeTime(job.createdAt || Date.now())}
        </span>
      </header>
      <p style={{ marginTop: '1rem', color: '#475569' }}>{job.description.slice(0, 160)}...</p>
      <footer style={{ marginTop: '1.2rem' }}>
        <Link href={`/jobs/${job.id}`} className="primary-button">
          View Details
        </Link>
      </footer>
    </article>
  );
}
