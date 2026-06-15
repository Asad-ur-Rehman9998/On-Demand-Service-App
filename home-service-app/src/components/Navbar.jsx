import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth, db } from '../firebase';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  FaUserCircle,
  FaBars,
  FaTimes,
  FaListUl,
  FaExchangeAlt,
  FaSignOutAlt,
} from 'react-icons/fa';
import AppImage from './AppImage';
import Button from './ui/Button';
import { DEFAULT_PROFILE_IMAGE, LOGO_SRC } from '../utils/images';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About Us' },
];

const Navbar = () => {
  const [userData, setUserData] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken();
          localStorage.setItem('firebaseIdToken', token);
          const docSnap = await getDoc(doc(db, 'users', user.uid));
          setUserData({ uid: user.uid, ...docSnap.data() });
        } catch (err) {
          console.error('Error fetching user data:', err);
        }
      } else {
        localStorage.removeItem('firebaseIdToken');
        setUserData(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('firebaseIdToken');
      if (token) {
        fetch('http://127.0.0.1:8000/api/auth/logout/', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {});
      }
      await signOut(auth);
      localStorage.removeItem('firebaseIdToken');
      localStorage.removeItem('adminAccessToken');
      localStorage.removeItem('adminRefreshToken');
      setDropdownOpen(false);
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <AppImage src={LOGO_SRC} alt="On-Demand Services" className="h-9 w-auto" loading="eager" />
            <span className="hidden sm:block text-lg font-bold text-purple-700">On-Demand Services</span>
          </Link>

          <ul className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(link.to)
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden md:flex items-center gap-3">
            {userData ? (
              <div className="relative" ref={dropdownRef}>
                {userData.photoURL ? (
                  <AppImage
                    src={userData.photoURL}
                    alt="Profile"
                    fallback={DEFAULT_PROFILE_IMAGE}
                    className="w-10 h-10 rounded-full object-cover cursor-pointer ring-2 ring-purple-500 ring-offset-2"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                  />
                ) : (
                  <FaUserCircle
                    className="text-3xl cursor-pointer text-purple-600"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                  />
                )}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-xl py-1 z-50">
                    <Link
                      to="/bookings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                    >
                      <FaListUl className="text-purple-600" /> My Bookings
                    </Link>
                    <Link
                      to="/provider"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                    >
                      <FaExchangeAlt className="text-purple-600" /> Switch to Provider
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Button size="sm" onClick={() => navigate('/login')}>
                Login / Sign Up
              </Button>
            )}
          </div>

          <button
            type="button"
            className="md:hidden p-2 text-gray-600 hover:text-purple-600 rounded-lg"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <FaTimes className="text-xl" /> : <FaBars className="text-xl" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={`block px-4 py-3 rounded-xl text-sm font-medium ${
                isActive(link.to) ? 'bg-purple-100 text-purple-700' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {userData ? (
            <div className="pt-3 mt-3 border-t border-gray-100 space-y-1">
              <Link to="/bookings" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 rounded-xl hover:bg-gray-50">
                <FaListUl className="text-purple-600" /> My Bookings
              </Link>
              <Link to="/provider" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 rounded-xl hover:bg-gray-50">
                <FaExchangeAlt className="text-purple-600" /> Switch to Provider
              </Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="flex items-center gap-3 w-full px-4 py-3 text-sm text-red-600 rounded-xl hover:bg-red-50">
                <FaSignOutAlt /> Logout
              </button>
            </div>
          ) : (
            <Button className="w-full mt-3" onClick={() => { setMenuOpen(false); navigate('/login'); }}>
              Login / Sign Up
            </Button>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
