import { useState } from 'react';

export default function SearchBar({ onSearch, initialFilters }) {
  const [keywords, setKeywords] = useState(initialFilters?.keywords || '');
  const [location, setLocation] = useState(initialFilters?.location || '');
  const [employmentType, setEmploymentType] = useState(initialFilters?.employmentType || '');

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch({ keywords, location, employmentType });
  };

  return (
    <form onSubmit={handleSubmit} className="card" style={{ display: 'grid', gap: '1rem' }}>
      <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="form-row">
          <label htmlFor="keywords">Keywords</label>
          <input
            id="keywords"
            type="text"
            placeholder="Job title or skills"
            value={keywords}
            onChange={(event) => setKeywords(event.target.value)}
          />
        </div>
        <div className="form-row">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            type="text"
            placeholder="City, State or Remote"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
        </div>
        <div className="form-row">
          <label htmlFor="employmentType">Employment Type</label>
          <select
            id="employmentType"
            value={employmentType}
            onChange={(event) => setEmploymentType(event.target.value)}
          >
            <option value="">Any</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
          </select>
        </div>
      </div>
      <div>
        <button type="submit" className="primary-button">
          Search Jobs
        </button>
      </div>
    </form>
  );
}
