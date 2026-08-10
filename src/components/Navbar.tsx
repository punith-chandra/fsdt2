import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  Briefcase,
  Bell,
  Sun,
  Moon,
  User as UserIcon,
  PlusCircle,
  Bookmark,
  LogOut,
  ChevronDown,
  Building,
  Shield,
  Menu,
  X,
  CheckCheck,
  Trash2,
} from 'lucide-react';

interface NavbarProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage }) => {
  const { user, isDarkMode, toggleDarkMode, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotif } = useNotifications();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navClass = (page: string) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
      currentPage === page
        ? 'bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400 font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-8">
            <div
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Job<span className="text-blue-600">Portal</span>
              </span>
            </div>

            {/* Main Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              <button onClick={() => onNavigate('home')} className={navClass('home')}>
                Home
              </button>
              <button onClick={() => onNavigate('jobs')} className={navClass('jobs')}>
                Find Jobs
              </button>
              <button onClick={() => onNavigate('companies')} className={navClass('companies')}>
                Companies
              </button>

              {user?.role === 'seeker' && (
                <>
                  <button onClick={() => onNavigate('seeker-dashboard')} className={navClass('seeker-dashboard')}>
                    My Dashboard
                  </button>
                  <button onClick={() => onNavigate('seeker-profile')} className={navClass('seeker-profile')}>
                    My Profile
                  </button>
                </>
              )}

              {user?.role === 'employer' && (
                <>
                  <button onClick={() => onNavigate('employer-dashboard')} className={navClass('employer-dashboard')}>
                    Employer Dashboard
                  </button>
                  <button onClick={() => onNavigate('company-profile')} className={navClass('company-profile')}>
                    Company Profile
                  </button>
                </>
              )}

              {user?.role === 'admin' && (
                <button onClick={() => onNavigate('admin-dashboard')} className={navClass('admin-dashboard')}>
                  Admin Panel
                </button>
              )}
            </nav>
          </div>

          {/* Right Action Icons & User Dropdown */}
          <div className="hidden md:flex items-center gap-3">
            {/* Post Job Quick CTA for Employer */}
            {user?.role === 'employer' && (
              <button
                onClick={() => onNavigate('post-job')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm transition"
              >
                <PlusCircle className="w-4 h-4" />
                Post a Job
              </button>
            )}

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* In-App Notifications Bell */}
            {user && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition relative"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Panel */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 z-50 overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-slate-900 dark:text-white">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300 text-xs font-medium">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 font-medium"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/50">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-slate-400 text-xs">No notifications yet.</div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition flex items-start justify-between gap-3 ${
                              !n.isRead ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                            }`}
                          >
                            <div className="flex-1 text-left cursor-pointer" onClick={() => {
                              markAsRead(n.id);
                              if (n.link) onNavigate(n.link.replace('/', ''));
                              setShowNotifications(false);
                            }}>
                              <h4 className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                                {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>}
                                {n.title}
                              </h4>
                              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                                {n.message}
                              </p>
                              <span className="text-[10px] text-slate-400 mt-1 block">
                                {new Date(n.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <button
                              onClick={() => deleteNotif(n.id)}
                              className="text-slate-400 hover:text-red-500 p-1"
                              title="Delete notification"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Auth Dropdown or Login Buttons */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div className="text-left hidden lg:block">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block leading-tight">
                      {user.name}
                    </span>
                    <span className="text-[10px] text-slate-500 capitalize">{user.role}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1.5 z-50">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>

                    {user.role === 'seeker' && (
                      <>
                        <button
                          onClick={() => {
                            onNavigate('seeker-dashboard');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                        >
                          <UserIcon className="w-4 h-4 text-blue-500" />
                          Dashboard
                        </button>
                        <button
                          onClick={() => {
                            onNavigate('seeker-profile');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                        >
                          <UserIcon className="w-4 h-4 text-emerald-500" />
                          Edit Profile
                        </button>
                      </>
                    )}

                    {user.role === 'employer' && (
                      <>
                        <button
                          onClick={() => {
                            onNavigate('employer-dashboard');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                        >
                          <Building className="w-4 h-4 text-blue-500" />
                          Dashboard
                        </button>
                        <button
                          onClick={() => {
                            onNavigate('company-profile');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                        >
                          <Building className="w-4 h-4 text-emerald-500" />
                          Company Profile
                        </button>
                      </>
                    )}

                    {user.role === 'admin' && (
                      <button
                        onClick={() => {
                          onNavigate('admin-dashboard');
                          setShowUserMenu(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                      >
                        <Shield className="w-4 h-4 text-purple-500" />
                        Admin Panel
                      </button>
                    )}

                    <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>
                    <button
                      onClick={() => {
                        logout();
                        setShowUserMenu(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('login')}
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onNavigate('register')}
                  className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-2 pb-4 space-y-2">
          <button
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Home
          </button>
          <button
            onClick={() => {
              onNavigate('jobs');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Find Jobs
          </button>
          <button
            onClick={() => {
              onNavigate('companies');
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Companies
          </button>

          {user ? (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="text-xs text-slate-500 font-semibold">Signed in as {user.name} ({user.role})</div>
              {user.role === 'seeker' && (
                <>
                  <button
                    onClick={() => {
                      onNavigate('seeker-dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left py-1.5 text-sm text-blue-600 dark:text-blue-400 font-medium"
                  >
                    My Dashboard
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('seeker-profile');
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left py-1.5 text-sm text-blue-600 dark:text-blue-400 font-medium"
                  >
                    My Profile
                  </button>
                </>
              )}
              {user.role === 'employer' && (
                <>
                  <button
                    onClick={() => {
                      onNavigate('employer-dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left py-1.5 text-sm text-emerald-600 dark:text-emerald-400 font-medium"
                  >
                    Employer Dashboard
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('post-job');
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left py-1.5 text-sm text-emerald-600 dark:text-emerald-400 font-medium"
                  >
                    Post a Job
                  </button>
                </>
              )}
              {user.role === 'admin' && (
                <button
                  onClick={() => {
                    onNavigate('admin-dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-1.5 text-sm text-purple-600 dark:text-purple-400 font-medium"
                >
                  Admin Panel
                </button>
              )}
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2 text-sm font-semibold text-red-600"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
              <button
                onClick={() => {
                  onNavigate('login');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 text-center text-sm font-medium border border-slate-300 dark:border-slate-700 rounded-lg"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  onNavigate('register');
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 text-center text-sm font-medium bg-blue-600 text-white rounded-lg"
              >
                Register
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
