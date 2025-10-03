import { v4 as uuid } from 'uuid';

// In-memory data store used by API routes. This persists for the lifetime of the server process.
export const users = [];
export const jobs = [];
export const applications = [];
export const reviews = [];

export const createUser = (payload) => {
  const id = `usr_${uuid()}`;
  const baseUser = {
    id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    name: '',
    email: '',
    password: '',
    role: 'jobseeker',
    location: '',
    bio: '',
    resume: '',
    company: {
      name: '',
      description: '',
      location: '',
      industry: '',
      size: '',
      logo: '',
    },
    workHistory: [],
    ...payload,
  };
  users.push(baseUser);
  return baseUser;
};

export const authenticateUser = (email, password, role) =>
  users.find((user) => user.email === email && user.password === password && user.role === role);

export const getUserById = (id) => users.find((user) => user.id === id);

export const updateUser = (id, updates) => {
  const user = getUserById(id);
  if (!user) return null;
  Object.assign(user, updates, { updatedAt: new Date().toISOString() });
  return user;
};

export const createJob = (payload) => {
  const id = `job_${uuid()}`;
  const baseJob = {
    id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    title: '',
    description: '',
    requirements: '',
    location: '',
    employmentType: 'Full-time',
    salary: '',
    employerId: '',
    companyName: '',
    isFilled: false,
    applicationIds: [],
    ...payload,
  };
  jobs.push(baseJob);
  return baseJob;
};

export const updateJob = (id, updates) => {
  const job = jobs.find((item) => item.id === id);
  if (!job) return null;
  Object.assign(job, updates, { updatedAt: new Date().toISOString() });
  return job;
};

export const listJobs = (filters = {}) => {
  const { keywords = '', location = '', employmentType = '', includeFilled = false } = filters;
  return jobs.filter((job) => {
    const matchesKeywords = keywords
      ? [job.title, job.description, job.requirements, job.companyName]
          .join(' ')
          .toLowerCase()
          .includes(keywords.toLowerCase())
      : true;
    const matchesLocation = location
      ? job.location.toLowerCase().includes(location.toLowerCase())
      : true;
    const matchesEmploymentType = employmentType ? job.employmentType === employmentType : true;
    const includeJob = includeFilled ? true : !job.isFilled;
    return matchesKeywords && matchesLocation && matchesEmploymentType && includeJob;
  });
};

export const getJobById = (id) => jobs.find((job) => job.id === id);

export const getApplicationsForJob = (jobId) =>
  applications.filter((application) => application.jobId === jobId);

export const getApplicationsForJobSeeker = (jobSeekerId) =>
  applications.filter((application) => application.jobSeekerId === jobSeekerId);

export const getApplicationsForEmployer = (employerId) =>
  applications.filter((application) => getJobById(application.jobId)?.employerId === employerId);

export const createApplication = ({ jobId, jobSeekerId }) => {
  const job = getJobById(jobId);
  if (!job) {
    throw new Error('Job not found');
  }
  const existing = applications.find(
    (application) => application.jobId === jobId && application.jobSeekerId === jobSeekerId,
  );
  if (existing) {
    return existing;
  }
  const id = `app_${uuid()}`;
  const application = {
    id,
    jobId,
    jobSeekerId,
    employerId: job.employerId,
    createdAt: new Date().toISOString(),
    status: 'Applied',
    employerReviewId: null,
    seekerReviewId: null,
  };
  applications.push(application);
  job.applicationIds.push(id);
  return application;
};

export const updateApplicationStatus = (applicationId, status) => {
  const application = applications.find((item) => item.id === applicationId);
  if (!application) return null;
  application.status = status;
  application.updatedAt = new Date().toISOString();
  if (status === 'Hired') {
    const job = getJobById(application.jobId);
    if (job) {
      job.isFilled = true;
      job.hiredApplicationId = application.id;
      job.updatedAt = new Date().toISOString();
    }
    const user = getUserById(application.jobSeekerId);
    if (user && job) {
      user.workHistory = [
        {
          id: `hist_${uuid()}`,
          jobId: job.id,
          title: job.title,
          company: job.companyName,
          employmentType: job.employmentType,
          salary: job.salary,
          location: job.location,
          hiredAt: new Date().toISOString(),
        },
        ...user.workHistory,
      ];
    }
  }
  return application;
};

export const createReview = ({ reviewerId, targetId, targetType, rating, comment, applicationId }) => {
  const id = `rev_${uuid()}`;
  const review = {
    id,
    reviewerId,
    targetId,
    targetType, // 'jobseeker' or 'employer'
    rating,
    comment,
    applicationId,
    createdAt: new Date().toISOString(),
  };
  reviews.push(review);
  const application = applications.find((item) => item.id === applicationId);
  if (application) {
    if (targetType === 'jobseeker') {
      application.employerReviewId = id;
    } else {
      application.seekerReviewId = id;
    }
  }
  return review;
};

export const getReviewsForTarget = (targetId, targetType) =>
  reviews.filter((review) => review.targetId === targetId && review.targetType === targetType);

export const seedDemoData = () => {
  if (users.length > 0) return; // already seeded

  const employer = createUser({
    role: 'employer',
    email: 'hiring@acme.com',
    password: 'employer123',
    name: 'Acme Hiring Manager',
    company: {
      name: 'Acme Robotics',
      description: 'Building the next generation of collaborative warehouse robots.',
      location: 'Austin, TX',
      industry: 'Robotics',
      size: '201-500 employees',
      logo: '',
    },
  });

  const seeker = createUser({
    role: 'jobseeker',
    email: 'jane@applicant.com',
    password: 'jobseeker123',
    name: 'Jane Applicant',
    location: 'Remote',
    bio: 'Front-end developer with a passion for human-centered design.',
    resume:
      'Jane Applicant\nFront-end Developer\nSkills: React, TypeScript, Design Systems\nExperience: 4 years building SaaS products.\nEducation: B.S. Computer Science',
  });

  createJob({
    employerId: employer.id,
    companyName: employer.company.name,
    title: 'Front-end Engineer',
    description:
      'Help us design and develop responsive interfaces for our robotics management suite. You will collaborate with designers and robotics engineers.',
    requirements: '3+ years with React, familiarity with design systems, strong UX focus.',
    location: 'Austin, TX (Hybrid)',
    employmentType: 'Full-time',
    salary: '$110k - $135k',
  });

  createJob({
    employerId: employer.id,
    companyName: employer.company.name,
    title: 'Technical Writer',
    description:
      'Craft clear documentation and release notes for our robotics platform. Work closely with product and engineering teams to explain complex topics simply.',
    requirements: 'Strong writing background, ability to collaborate cross-functionally.',
    location: 'Remote',
    employmentType: 'Contract',
    salary: '$50/hr',
  });

  createApplication({ jobId: jobs[0].id, jobSeekerId: seeker.id });
};
