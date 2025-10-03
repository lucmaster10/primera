import { useEffect, useState } from 'react';
import SearchBar from '@/components/SearchBar';
import JobCard from '@/components/JobCard';

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ keywords: '', location: '', employmentType: '' });
  const [loading, setLoading] = useState(false);

  const fetchJobs = async (nextFilters = filters) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (nextFilters.keywords) params.append('keywords', nextFilters.keywords);
    if (nextFilters.location) params.append('location', nextFilters.location);
    if (nextFilters.employmentType) params.append('employmentType', nextFilters.employmentType);
    const response = await fetch(`/api/jobs?${params.toString()}`);
    const data = await response.json();
    setJobs(data.jobs);
    setFilters(nextFilters);
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section>
      <h1 className="section-title">Explore job opportunities</h1>
      <SearchBar onSearch={fetchJobs} initialFilters={filters} />
      <div className="list" style={{ marginTop: '1.5rem' }}>
        {loading && <p>Loading jobs…</p>}
        {!loading && jobs.length === 0 && <p>No matching jobs found. Try adjusting your search.</p>}
        {!loading && jobs.map((job) => <JobCard key={job.id} job={job} />)}
      </div>
    </section>
  );
}
