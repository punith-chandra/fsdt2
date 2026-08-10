import {
  User,
  Job,
  Application,
  SavedJob,
  Notification,
  JobFilters,
  AdminStats,
  EmployerStats,
  EmployerProfile,
  SeekerProfile,
} from '../types';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('jp_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API Request Failed');
  }

  return data as T;
}

export const api = {
  // Auth
  register: (payload: any) => request<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: any) => request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request<{ user: User }>('/auth/me'),
  forgotPassword: (email: string) => request<{ message: string; demoPin?: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload: any) => request<{ message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  updateProfile: (payload: { name?: string; avatar?: string; seekerProfile?: Partial<SeekerProfile>; employerProfile?: Partial<EmployerProfile> }) =>
    request<{ user: User }>('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  uploadFile: async (file: File, type: 'resume' | 'avatar' | 'companyLogo') => {
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('jp_token');

    const res = await fetch(`${API_BASE}/auth/upload?type=${type}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data as { url: string; filename: string; originalName: string; user: User };
  },

  // Jobs
  getJobs: (filters?: Partial<JobFilters> & { page?: number; limit?: number; featured?: boolean }) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== '' && v !== null) {
          params.append(k, String(v));
        }
      });
    }
    return request<{ jobs: Job[]; total: number; page: number; totalPages: number }>(`/jobs?${params.toString()}`);
  },
  getFeaturedJobs: () => request<{ jobs: Job[] }>('/jobs/featured'),
  getCategories: () => request<{ categories: { name: string; count: number }[] }>('/jobs/categories'),
  getTopCompanies: () => request<{ companies: { companyName: string; logo?: string; location: string; jobCount: number }[] }>('/jobs/companies'),
  getJobById: (id: string) => request<{ job: Job; employerProfile?: EmployerProfile }>(`/jobs/${id}`),
  createJob: (payload: Partial<Job>) => request<{ job: Job }>('/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  updateJob: (id: string, payload: Partial<Job>) => request<{ job: Job }>(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteJob: (id: string) => request<{ message: string }>(`/jobs/${id}`, { method: 'DELETE' }),

  // Employer
  getEmployerDashboard: () => request<{ stats: EmployerStats & { selectedCount: number }; jobs: Job[]; recentApplicants: Application[]; employerProfile?: EmployerProfile }>('/employer/dashboard'),
  getCompanyProfile: (identifier: string) => request<{ company: EmployerProfile; employerName: string; employerEmail: string; jobs: Job[] }>(`/employer/company/${identifier}`),
  updateCompanyProfile: (payload: Partial<EmployerProfile>) => request<{ message: string; employerProfile: EmployerProfile }>('/employer/company', { method: 'PUT', body: JSON.stringify(payload) }),
  updateApplicantStatus: (appId: string, status: string) => request<{ message: string; application: Application }>(`/employer/applicant/${appId}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Applications
  applyForJob: (payload: { jobId: string; coverNote?: string; resumeUrl?: string }) => request<{ message: string; application: Application }>('/applications/apply', { method: 'POST', body: JSON.stringify(payload) }),
  withdrawApplication: (appId: string) => request<{ message: string }>(`/applications/${appId}/withdraw`, { method: 'DELETE' }),
  getMyApplications: () => request<{ applications: (Application & { job?: Job })[] }>('/applications/my-applications'),
  getJobApplicants: (jobId: string) => request<{ job: Job; applicants: (Application & { seekerProfile?: SeekerProfile; seekerAvatar?: string })[] }>(`/applications/job/${jobId}`),
  getEmployerApplicants: (jobId?: string) => request<{ job?: Job; applicants: (Application & { seekerProfile?: SeekerProfile; seekerAvatar?: string })[] }>(jobId ? `/applications/job/${jobId}` : '/applications/my-applications'),

  // Saved Jobs / Bookmarks
  toggleSaveJob: (jobId: string) => request<{ saved: boolean; message: string; savedJob?: SavedJob }>('/saved-jobs/toggle', { method: 'POST', body: JSON.stringify({ jobId }) }),
  getSavedJobs: () => request<{ savedJobs: (SavedJob & { job?: Job })[] }>('/saved-jobs'),

  // Notifications
  getNotifications: () => request<{ notifications: Notification[]; unreadCount: number }>('/notifications'),
  markNotificationAsRead: (id: string) => request<{ message: string }>(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsAsRead: () => request<{ message: string }>('/notifications/read-all', { method: 'PUT' }),
  deleteNotification: (id: string) => request<{ message: string }>(`/notifications/${id}`, { method: 'DELETE' }),

  // Admin
  getAdminStats: () => request<{ stats: AdminStats }>('/admin/stats'),
  getAdminUsers: (role?: string, search?: string) => {
    const params = new URLSearchParams();
    if (role) params.append('role', role);
    if (search) params.append('search', search);
    return request<{ users: User[] }>(`/admin/users?${params.toString()}`);
  },
  toggleBlockUser: (id: string) => request<{ message: string; user: User }>(`/admin/users/${id}/toggle-block`, { method: 'PUT' }),
  deleteUserByAdmin: (id: string) => request<{ message: string }>(`/admin/users/${id}`, { method: 'DELETE' }),
  deleteUser: (id: string) => request<{ message: string }>(`/admin/users/${id}`, { method: 'DELETE' }),
  getAdminJobs: (status?: string) => request<{ jobs: Job[] }>(`/admin/jobs?status=${status || 'All'}`),
  updateJobStatusByAdmin: (id: string, status: 'approved' | 'rejected') => request<{ message: string; job: Job }>(`/admin/jobs/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  updateJobStatus: (id: string, status: 'approved' | 'rejected') => request<{ message: string; job: Job }>(`/admin/jobs/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
};
