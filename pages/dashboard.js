import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const emptyJobForm = {
  title: '',
  description: '',
  requirements: '',
  location: '',
  employmentType: 'Full-time',
  salary: '',
};

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    name: '',
    location: '',
    bio: '',
    resume: '',
    companyName: '',
    companyDescription: '',
    companyLocation: '',
    companyIndustry: '',
    companySize: '',
  });
  const [jobForm, setJobForm] = useState(emptyJobForm);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [jobSeekerApplications, setJobSeekerApplications] = useState([]);
  const [applicants, setApplicants] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [reviewDrafts, setReviewDrafts] = useState({});

  const isEmployer = user?.role === 'employer';
  const isJobSeeker = user?.role === 'jobseeker';

  useEffect(() => {
    if (!user) return;

    const loadProfile = async () => {
      const response = await fetch(`/api/users/${user.id}`);
      if (!response.ok) return;
      const data = await response.json();
      setProfileForm({
        name: data.user.name || '',
        location: data.user.location || '',
        bio: data.user.bio || '',
        resume: data.user.resume || '',
        companyName: data.user.company?.name || '',
        companyDescription: data.user.company?.description || '',
        companyLocation: data.user.company?.location || '',
        companyIndustry: data.user.company?.industry || '',
        companySize: data.user.company?.size || '',
      });
    };

    const loadJobs = async () => {
      if (!isEmployer) return;
      const response = await fetch('/api/jobs?includeFilled=true');
      const data = await response.json();
      setJobs(data.jobs.filter((job) => job.employerId === user.id));
    };

    const loadEmployerApplications = async () => {
      if (!isEmployer) return;
      const response = await fetch(`/api/applications?employerId=${user.id}`);
      const data = await response.json();
      setApplications(data.applications);
      const profileMap = {};
      await Promise.all(
        data.applications.map(async (application) => {
          if (!profileMap[application.jobSeekerId]) {
            const res = await fetch(`/api/users/${application.jobSeekerId}`);
            const payload = await res.json();
            profileMap[application.jobSeekerId] = payload.user;
          }
        }),
      );
      setApplicants(profileMap);
    };

    const loadJobSeekerApplications = async () => {
      if (!isJobSeeker) return;
      const response = await fetch(`/api/applications?jobSeekerId=${user.id}`);
      const data = await response.json();
      const enriched = await Promise.all(
        data.applications.map(async (application) => {
          const jobRes = await fetch(`/api/jobs/${application.jobId}`);
          const jobData = await jobRes.json();
          return { ...application, job: jobData.job };
        }),
      );
      setJobSeekerApplications(enriched);
    };

    loadProfile();
    loadJobs();
    loadEmployerApplications();
    loadJobSeekerApplications();
  }, [user, isEmployer, isJobSeeker]);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      name: profileForm.name,
      location: profileForm.location,
    };
    if (isJobSeeker) {
      payload.bio = profileForm.bio;
      payload.resume = profileForm.resume;
    } else {
      payload.company = {
        name: profileForm.companyName,
        description: profileForm.companyDescription,
        location: profileForm.companyLocation,
        industry: profileForm.companyIndustry,
        size: profileForm.companySize,
      };
    }

    const response = await fetch(`/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      setStatusMessage('Profile updated successfully.');
      refreshUser(user.id);
    }
  };

  const handleJobFormChange = (event) => {
    const { name, value } = event.target;
    setJobForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateJob = async (event) => {
    event.preventDefault();
    const payload = {
      ...jobForm,
      employerId: user.id,
      companyName: user.company?.name || user.name,
    };
    const response = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return;
    const data = await response.json();
    setJobs((prev) => [data.job, ...prev]);
    setJobForm(emptyJobForm);
    setStatusMessage('Job posted!');
  };

  const jobApplicationsByJob = useMemo(() => {
    if (!isEmployer) return {};
    return applications.reduce((acc, application) => {
      acc[application.jobId] = acc[application.jobId] || [];
      acc[application.jobId].push(application);
      return acc;
    }, {});
  }, [applications, isEmployer]);

  const handleStatusChange = async (applicationId, status) => {
    const response = await fetch(`/api/applications/${applicationId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) return;
    const data = await response.json();
    setApplications((prev) => prev.map((item) => (item.id === applicationId ? data.application : item)));
    if (status === 'Hired') {
      refreshUser(user.id);
    }
    setStatusMessage('Application status updated.');
  };

  const handleReviewChange = (applicationId, field, value) => {
    setReviewDrafts((prev) => ({
      ...prev,
      [applicationId]: { ...prev[applicationId], [field]: value },
    }));
  };

  const handleSubmitReview = async (application, targetType) => {
    const draft = reviewDrafts[application.id];
    if (!draft?.rating) return;
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reviewerId: user.id,
        targetType,
        targetId: targetType === 'jobseeker' ? application.jobSeekerId : application.employerId,
        rating: Number(draft.rating),
        comment: draft.comment || '',
        applicationId: application.id,
      }),
    });
    if (!response.ok) return;
    setReviewDrafts((prev) => ({ ...prev, [application.id]: {} }));
    if (isJobSeeker) {
      setJobSeekerApplications((prev) =>
        prev.map((item) =>
          item.id === application.id ? { ...item, seekerReviewId: 'submitted' } : item,
        ),
      );
    } else {
      setApplications((prev) =>
        prev.map((item) => (item.id === application.id ? { ...item, employerReviewId: 'submitted' } : item)),
      );
    }
    setStatusMessage('Review submitted.');
  };

  if (!user) {
    return (
      <section className="card" style={{ maxWidth: '640px', margin: '0 auto' }}>
        <h1 className="section-title">Welcome to Chambex</h1>
        <p>Please login or create an account to access your dashboard.</p>
        <Link href="/auth" className="primary-button" style={{ display: 'inline-block', marginTop: '1rem' }}>
          Login or Sign up
        </Link>
      </section>
    );
  }

  return (
    <div className="list">
      <header className="card">
        <h1 className="section-title" style={{ marginBottom: '0.5rem' }}>
          {isEmployer ? 'Employer dashboard' : 'Job seeker dashboard'}
        </h1>
        <p style={{ color: '#475569' }}>
          Manage your {isEmployer ? 'job postings and applicants' : 'profile and applications'}.
        </p>
        {statusMessage && <p style={{ color: '#0f766e', fontWeight: 600 }}>{statusMessage}</p>}
      </header>

      <section className="card">
        <h2 style={{ fontSize: '1.4rem' }}>Profile information</h2>
        <form onSubmit={handleProfileSubmit} className="form-grid" style={{ marginTop: '1rem' }}>
          <div className="form-row">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              value={profileForm.name}
              onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })}
            />
          </div>
          <div className="form-row">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              name="location"
              value={profileForm.location}
              onChange={(event) => setProfileForm({ ...profileForm, location: event.target.value })}
            />
          </div>
          {isJobSeeker && (
            <>
              <div className="form-row">
                <label htmlFor="bio">Bio</label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={4}
                  value={profileForm.bio}
                  onChange={(event) => setProfileForm({ ...profileForm, bio: event.target.value })}
                />
              </div>
              <div className="form-row">
                <label htmlFor="resume">Resume</label>
                <textarea
                  id="resume"
                  name="resume"
                  rows={6}
                  value={profileForm.resume}
                  onChange={(event) => setProfileForm({ ...profileForm, resume: event.target.value })}
                />
              </div>
            </>
          )}
          {isEmployer && (
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
              <div className="form-row">
                <label htmlFor="companyName">Company name</label>
                <input
                  id="companyName"
                  name="companyName"
                  value={profileForm.companyName}
                  onChange={(event) => setProfileForm({ ...profileForm, companyName: event.target.value })}
                />
              </div>
              <div className="form-row">
                <label htmlFor="companyLocation">Company location</label>
                <input
                  id="companyLocation"
                  name="companyLocation"
                  value={profileForm.companyLocation}
                  onChange={(event) => setProfileForm({ ...profileForm, companyLocation: event.target.value })}
                />
              </div>
              <div className="form-row">
                <label htmlFor="companyIndustry">Industry</label>
                <input
                  id="companyIndustry"
                  name="companyIndustry"
                  value={profileForm.companyIndustry}
                  onChange={(event) => setProfileForm({ ...profileForm, companyIndustry: event.target.value })}
                />
              </div>
              <div className="form-row">
                <label htmlFor="companySize">Company size</label>
                <input
                  id="companySize"
                  name="companySize"
                  value={profileForm.companySize}
                  onChange={(event) => setProfileForm({ ...profileForm, companySize: event.target.value })}
                />
              </div>
              <div className="form-row" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="companyDescription">Company description</label>
                <textarea
                  id="companyDescription"
                  name="companyDescription"
                  rows={4}
                  value={profileForm.companyDescription}
                  onChange={(event) => setProfileForm({ ...profileForm, companyDescription: event.target.value })}
                />
              </div>
            </div>
          )}
          <button type="submit" className="primary-button" style={{ marginTop: '0.5rem' }}>
            Save profile
          </button>
        </form>
      </section>

      {isEmployer && (
        <>
          <section className="card">
            <h2 style={{ fontSize: '1.4rem' }}>Post a new job</h2>
            <form onSubmit={handleCreateJob} className="form-grid" style={{ marginTop: '1rem' }}>
              <div className="form-row">
                <label htmlFor="title">Job title</label>
                <input id="title" name="title" value={jobForm.title} onChange={handleJobFormChange} required />
              </div>
              <div className="form-row">
                <label htmlFor="location">Location</label>
                <input id="location" name="location" value={jobForm.location} onChange={handleJobFormChange} required />
              </div>
              <div className="form-row">
                <label htmlFor="employmentType">Employment type</label>
                <select
                  id="employmentType"
                  name="employmentType"
                  value={jobForm.employmentType}
                  onChange={handleJobFormChange}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
              <div className="form-row">
                <label htmlFor="salary">Compensation</label>
                <input id="salary" name="salary" value={jobForm.salary} onChange={handleJobFormChange} />
              </div>
              <div className="form-row">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  value={jobForm.description}
                  onChange={handleJobFormChange}
                  required
                />
              </div>
              <div className="form-row">
                <label htmlFor="requirements">Requirements</label>
                <textarea
                  id="requirements"
                  name="requirements"
                  rows={4}
                  value={jobForm.requirements}
                  onChange={handleJobFormChange}
                />
              </div>
              <button type="submit" className="primary-button">
                Publish job
              </button>
            </form>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.4rem' }}>Manage job postings</h2>
            {jobs.length === 0 && <p>You have not posted any jobs yet.</p>}
            {jobs.map((job) => (
              <article key={job.id} className="card" style={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{job.title}</h3>
                    <p style={{ margin: 0, color: '#475569' }}>
                      {job.location} • {job.employmentType}
                    </p>
                  </div>
                  <span className="badge" style={{ background: job.isFilled ? 'rgba(248, 113, 113, 0.15)' : undefined }}>
                    {job.isFilled ? 'Filled' : 'Open'}
                  </span>
                </header>
                <p style={{ marginTop: '0.75rem', color: '#475569' }}>{job.description.slice(0, 180)}...</p>
                <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
                  {jobApplicationsByJob[job.id]?.length || 0} applicant
                  {jobApplicationsByJob[job.id]?.length === 1 ? '' : 's'}
                </p>
                <details style={{ marginTop: '0.75rem' }}>
                  <summary style={{ cursor: 'pointer', color: '#2563eb', fontWeight: 600 }}>
                    View applications
                  </summary>
                  <div style={{ marginTop: '0.75rem' }}>
                    {!(jobApplicationsByJob[job.id]?.length > 0) && <p>No applications yet.</p>}
                    {jobApplicationsByJob[job.id]?.map((application) => {
                      const applicant = applicants[application.jobSeekerId];
                      return (
                        <article
                          key={application.id}
                          className="card"
                          style={{ boxShadow: 'none', border: '1px solid #cbd5f5', marginTop: '0.75rem' }}
                        >
                          <h4 style={{ margin: '0 0 0.25rem 0' }}>{applicant?.name || 'Applicant'}</h4>
                          <p style={{ margin: '0 0 0.5rem 0', color: '#475569' }}>{applicant?.location}</p>
                          <Link href={`/profile/${application.jobSeekerId}`} className="nav-link" style={{ fontWeight: 600 }}>
                            View profile
                          </Link>
                          <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <label htmlFor={`status-${application.id}`} style={{ fontWeight: 600 }}>
                              Status
                            </label>
                            <select
                              id={`status-${application.id}`}
                              value={application.status}
                              onChange={(event) => handleStatusChange(application.id, event.target.value)}
                            >
                              <option value="Applied">Applied</option>
                              <option value="Reviewing">Reviewing</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Hired">Hired</option>
                            </select>
                          </div>
                          {application.status === 'Hired' && !application.employerReviewId && (
                            <form
                              onSubmit={(event) => {
                                event.preventDefault();
                                handleSubmitReview(application, 'jobseeker');
                              }}
                              style={{ marginTop: '0.75rem', display: 'grid', gap: '0.5rem' }}
                            >
                              <div className="form-row">
                                <label htmlFor={`rating-${application.id}`}>Rate candidate</label>
                                <select
                                  id={`rating-${application.id}`}
                                  value={reviewDrafts[application.id]?.rating || ''}
                                  onChange={(event) => handleReviewChange(application.id, 'rating', event.target.value)}
                                  required
                                >
                                  <option value="">Select rating</option>
                                  {[1, 2, 3, 4, 5].map((value) => (
                                    <option key={value} value={value}>
                                      {value} Star{value === 1 ? '' : 's'}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="form-row">
                                <label htmlFor={`comment-${application.id}`}>Feedback</label>
                                <textarea
                                  id={`comment-${application.id}`}
                                  rows={3}
                                  value={reviewDrafts[application.id]?.comment || ''}
                                  onChange={(event) => handleReviewChange(application.id, 'comment', event.target.value)}
                                />
                              </div>
                              <button type="submit" className="primary-button">
                                Submit review
                              </button>
                            </form>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </details>
              </article>
            ))}
          </section>
        </>
      )}

      {isJobSeeker && (
        <section className="card">
          <h2 style={{ fontSize: '1.4rem' }}>My applications</h2>
          {jobSeekerApplications.length === 0 && <p>You have not applied to any jobs yet.</p>}
          {jobSeekerApplications.map((application) => (
            <article key={application.id} className="card" style={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0 }}>{application.job?.title}</h3>
                  <p style={{ margin: 0, color: '#475569' }}>{application.job?.companyName}</p>
                </div>
                <span className="status-pill">{application.status}</span>
              </div>
              <p style={{ marginTop: '0.75rem', color: '#475569' }}>{application.job?.location}</p>
              <Link href={`/jobs/${application.jobId}`} className="nav-link" style={{ fontWeight: 600 }}>
                View job details
              </Link>
              {application.status === 'Hired' && !application.seekerReviewId && (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleSubmitReview(application, 'employer');
                  }}
                  style={{ marginTop: '0.75rem', display: 'grid', gap: '0.5rem' }}
                >
                  <div className="form-row">
                    <label htmlFor={`rating-${application.id}`}>Rate employer</label>
                    <select
                      id={`rating-${application.id}`}
                      value={reviewDrafts[application.id]?.rating || ''}
                      onChange={(event) => handleReviewChange(application.id, 'rating', event.target.value)}
                      required
                    >
                      <option value="">Select rating</option>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <option key={value} value={value}>
                          {value} Star{value === 1 ? '' : 's'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-row">
                    <label htmlFor={`comment-${application.id}`}>Share feedback</label>
                    <textarea
                      id={`comment-${application.id}`}
                      rows={3}
                      value={reviewDrafts[application.id]?.comment || ''}
                      onChange={(event) => handleReviewChange(application.id, 'comment', event.target.value)}
                    />
                  </div>
                  <button type="submit" className="primary-button">
                    Submit review
                  </button>
                </form>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
