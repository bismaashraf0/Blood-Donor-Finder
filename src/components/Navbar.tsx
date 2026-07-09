import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { auth } from '../firebase/config';
import { signOut } from 'firebase/auth';
import { logout } from '../redux/authSlice';
import { ThemeToggle } from './ThemeToggle';
import { Heart, Menu, X, User, LogOut, Settings, Award, Droplet } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      dispatch(logout());
      navigate('/');
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  const activeClassName = "text-red-600 dark:text-red-500 font-semibold border-b-2 border-red-600 dark:border-red-500 py-1.5";
  const inactiveClassName = "text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 font-medium transition-colors py-1.5";

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/find-blood', label: 'Find Blood' },
    { to: '/become-donor', label: 'Become a Donor' },
    { to: '/emergency', label: 'Emergency Requests' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
    { to: '/faq', label: 'FAQ' },
  ];

  return (
    <nav id="app-navbar" className="bg-white dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/80 sticky top-0 z-50 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 gap-x-8">
          {/* Logo */}
          <div className="flex items-center">
            <Link id="navbar-logo" to="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <div className="absolute inset-0 bg-red-500/20 dark:bg-red-500/30 blur-md rounded-xl group-hover:scale-110 transition-transform duration-300"></div>
                <div className="relative w-11 h-11 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl flex items-center justify-center shadow-md shadow-red-500/10 group-hover:scale-105 transition-transform duration-300">
                  <Droplet className="w-6 h-6 text-red-600 dark:text-red-500 fill-red-600 dark:fill-red-500 animate-pulse" />
                </div>
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white font-display">
                Blood<span className="bg-gradient-to-r from-red-600 to-rose-500 bg-clip-text text-transparent font-extrabold">Sync</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-6 lg:ml-10">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => (isActive ? activeClassName : inactiveClassName)}
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Right Side Buttons */}
          <div className="hidden lg:flex items-center space-x-4">
            <ThemeToggle />

            {user ? (
              <div className="flex items-center space-x-3">
                {user.role === 'admin' && (
                  <Link
                    id="nav-admin-link"
                    to="/admin"
                    className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 dark:text-blue-300 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 transition-all"
                  >
                    <Award className="w-4 h-4" />
                    <span>Admin Panel</span>
                  </Link>
                )}
                <Link
                  id="nav-dashboard-link"
                  to="/dashboard"
                  className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  <User className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <button
                  id="nav-logout-btn"
                  onClick={handleLogout}
                  className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  id="nav-login-link"
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all"
                >
                  Login
                </Link>
                <Link
                  id="nav-register-link"
                  to="/register"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-all shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden space-x-2">
            <ThemeToggle />
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div id="mobile-menu" className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-all duration-200">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-xl text-base ${
                    isActive
                      ? 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-500 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-red-600 dark:hover:text-red-400'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="pt-4 pb-4 border-t border-slate-200 dark:border-slate-800 px-4">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center space-x-3 px-3 py-2">
                  <User className="w-5 h-5 text-slate-400" />
                  <span className="text-slate-800 dark:text-slate-200 font-medium">{user.name}</span>
                </div>
                {user.role === 'admin' && (
                  <Link
                    id="mobile-nav-admin"
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="block px-3 py-2 rounded-xl text-base font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  id="mobile-nav-dashboard"
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 rounded-xl text-base font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Dashboard
                </Link>
                <button
                  id="mobile-nav-logout"
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left block px-3 py-2 rounded-xl text-base font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  id="mobile-nav-login"
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-center px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Login
                </Link>
                <Link
                  id="mobile-nav-register"
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="text-center px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-sm font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
