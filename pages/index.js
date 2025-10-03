import { useEffect, useState } from 'react';
import Link from 'next/link';
import JobCard from '@/components/JobCard';

export default function Home() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    const loadJobs = async () => {
      const response = await fetch('/api/jobs');
      const data = await response.json();
      setJobs(data.jobs.slice(0, 3));
    };
    loadJobs();
  }, []);

  return (
    <div className="grid-two" style={{ alignItems: 'start' }}>
      <section className="card" style={{ padding: '2.5rem 2.5rem' }}>
        <h1 style={{ fontSize: '2.4rem', margin: '0 0 1rem 0' }}>Find your next opportunity with Chambex.</h1>
        <p style={{ fontSize: '1.1rem', color: '#475569', marginBottom: '2rem' }}>
          Job seekers can showcase their talent, while employers manage postings and applications in one place.
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link href="/jobs" className="primary-button">
            Browse Jobs
          </Link>
          <Link href="/auth" className="nav-link" style={{ fontWeight: 600 }}>
            Create an account →
          </Link>
        </div>
      </section>
      <section>
        <h2 className="section-title">Latest jobs</h2>
        <div className="list">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
          {jobs.length === 0 && <p>No job posts yet. Be the first employer to publish an opportunity!</p>}
        </div>
      </section>
    </div>
  );
}
