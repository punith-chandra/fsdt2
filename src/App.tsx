import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { JobDetailsModal } from './components/JobDetailsModal';
import { QuickRoleLogin } from './components/QuickRoleLogin';

// Pages
import { Home } from './pages/Home';
import { JobSearchPage } from './pages/JobSearchPage';
import { CompanySearchPage } from './pages/CompanySearchPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';

// Seeker Pages
import { SeekerDashboard } from './pages/seeker/SeekerDashboard';
import { SeekerProfile } from './pages/seeker/SeekerProfile';

// Employer Pages
import { EmployerDashboard } from './pages/employer/EmployerDashboard';
import { CompanyProfile } from './pages/employer/CompanyProfile';
import { PostJob } from './pages/employer/PostJob';
import { ManageApplicants } from './pages/employer/ManageApplicants';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { NotFound } from './pages/NotFound';

function MainApp() {
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [routeParams, setRouteParams] = useState<any>({});
  const [selectedJobIdModal, setSelectedJobIdModal] = useState<string | null>(null);

  const { notifications, unreadCount, markAsRead } = useNotifications();
  const { user } = useAuth();

  const handleNavigate = (page: string, params: any = {}) => {
    setCurrentPage(page);
    setRouteParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <Home
            onNavigate={handleNavigate}
            onViewJobDetails={(jobId) => setSelectedJobIdModal(jobId)}
          />
        );

      case 'jobs':
        return (
          <JobSearchPage
            initialFilters={routeParams}
            onViewJobDetails={(jobId) => setSelectedJobIdModal(jobId)}
          />
        );

      case 'companies':
        return (
          <CompanySearchPage
            onSelectCompany={(companyName) =>
              handleNavigate('jobs', { companyName })
            }
          />
        );

      case 'login':
        return <Login onNavigate={handleNavigate} />;

      case 'register':
        return <Register onNavigate={handleNavigate} />;

      case 'forgot-password':
        return <ForgotPassword onNavigate={handleNavigate} />;

      case 'reset-password':
        return (
          <ResetPassword
            initialEmail={routeParams?.email}
            initialToken={routeParams?.token}
            onNavigate={handleNavigate}
          />
        );

      // Seeker Routes
      case 'seeker-dashboard':
        return (
          <SeekerDashboard
            onNavigate={handleNavigate}
            onViewJobDetails={(jobId) => setSelectedJobIdModal(jobId)}
          />
        );

      case 'seeker-profile':
        return <SeekerProfile onNavigate={handleNavigate} />;

      // Employer Routes
      case 'employer-dashboard':
        return (
          <EmployerDashboard
            onNavigate={handleNavigate}
            onViewJobDetails={(jobId) => setSelectedJobIdModal(jobId)}
          />
        );

      case 'company-profile':
        return <CompanyProfile onNavigate={handleNavigate} />;

      case 'post-job':
        return <PostJob jobId={routeParams?.jobId} onNavigate={handleNavigate} />;

      case 'manage-applicants':
        return (
          <ManageApplicants
            initialJobId={routeParams?.jobId}
            onNavigate={handleNavigate}
          />
        );

      // Admin Routes
      case 'admin-dashboard':
        return (
          <AdminDashboard
            onNavigate={handleNavigate}
            onViewJobDetails={(jobId) => setSelectedJobIdModal(jobId)}
          />
        );

      default:
        return <NotFound onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkNotificationsRead={markAsRead}
      />

      <main className="flex-1 pb-16">{renderPage()}</main>

      <Footer onNavigate={handleNavigate} />

      {/* Quick Role Switcher Floating Bar */}
      <QuickRoleLogin onNavigate={handleNavigate} />

      {/* Global Job Details Modal */}
      {selectedJobIdModal && (
        <JobDetailsModal
          jobId={selectedJobIdModal}
          onClose={() => setSelectedJobIdModal(null)}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <MainApp />
      </NotificationProvider>
    </AuthProvider>
  );
}
