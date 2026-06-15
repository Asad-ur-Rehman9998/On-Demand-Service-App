import React, { useState } from 'react';
import { auth, provider, db } from '../firebase';
import {
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, setDoc, query, where } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import AppImage from '../components/AppImage';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { LOGO_SRC } from '../utils/images';

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showEmailPasswordForm, setShowEmailPasswordForm] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginInput, setLoginInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [showResetForm, setShowResetForm] = useState(false);
  const navigate = useNavigate();

  async function getFirebaseIdToken(user) {
    return await user.getIdToken();
  }

  const verifyTokenWithBackend = async (idToken) => {
    const res = await fetch('http://localhost:8000/api/verify-firebase-token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firebase_token: idToken }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Token verification failed');
    return data;
  };

  const handleAdminJwt = async (idToken) => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/admin/firebase-login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firebase_token: idToken }),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('adminAccessToken', data.access);
        localStorage.setItem('adminRefreshToken', data.refresh);
      }
    } catch {
      // Admin JWT optional if not admin
    }
  };

  const redirectBasedOnRole = async (role, idToken) => {
    if (role === 'admin') {
      await handleAdminJwt(idToken);
      navigate('/admin');
    } else {
      navigate('/');
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const res = await signInWithPopup(auth, provider);
      const userRef = doc(db, 'users', res.user.uid);
      const userSnap = await getDoc(userRef);
      const idToken = await getFirebaseIdToken(res.user);
      localStorage.setItem('firebaseIdToken', idToken);
      const verifyData = await verifyTokenWithBackend(idToken);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          email: res.user.email,
          username: res.user.email.split('@')[0],
          role: verifyData.role || 'customer',
          photoURL: res.user.photoURL || '',
        });
        await redirectBasedOnRole(verifyData.role || 'customer', idToken);
      } else {
        const role = userSnap.data().role || verifyData.role || 'customer';
        await redirectBasedOnRole(role, idToken);
      }
    } catch (err) {
      alert('Google login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignup = async () => {
    setLoading(true);
    try {
      if (!username) {
        alert('Please enter a username.');
        setLoading(false);
        return;
      }
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const idToken = await getFirebaseIdToken(userCredential.user);
      localStorage.setItem('firebaseIdToken', idToken);
      await verifyTokenWithBackend(idToken);
      const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=7c3aed&color=fff`;
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email, username, role: 'customer', photoURL: defaultAvatar,
      });
      navigate('/');
    } catch (err) {
      alert('Sign up failed. ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    setLoading(true);
    try {
      let emailToUse = loginInput;
      if (!loginInput.includes('@')) {
        const q = query(collection(db, 'users'), where('username', '==', loginInput));
        const snap = await getDocs(q);
        if (!snap.empty) emailToUse = snap.docs[0].data().email;
        else { alert('Username not found'); setLoading(false); return; }
      }
      const userCredential = await signInWithEmailAndPassword(auth, emailToUse, password);
      const idToken = await getFirebaseIdToken(userCredential.user);
      localStorage.setItem('firebaseIdToken', idToken);
      const verifyData = await verifyTokenWithBackend(idToken);
      const docSnap = await getDoc(doc(db, 'users', userCredential.user.uid));
      const role = docSnap.data()?.role || verifyData.role || 'customer';
      await redirectBasedOnRole(role, idToken);
    } catch (err) {
      alert('Login failed. ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) { alert('Please enter your email address.'); return; }
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      alert('Password reset email sent!');
      setShowResetForm(false);
      setResetEmail('');
    } catch (error) {
      alert('Failed to send reset email. ' + error.message);
    }
  };

  const inputClass = 'w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all';

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-purple-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 sm:p-10">
        <div className="flex flex-col items-center mb-8">
          <AppImage src={LOGO_SRC} alt="On-Demand Services" className="h-12 w-auto mb-4" loading="eager" />
          <h1 className="text-2xl font-bold text-gray-900">On-Demand Services</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back</p>
        </div>

        <Button
          variant="secondary"
          className="w-full"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <img src="/google-logo.svg" alt="" className="w-5 h-5" />
          {loading ? 'Authenticating...' : 'Continue with Google'}
        </Button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
          <div className="relative flex justify-center text-sm"><span className="bg-white px-3 text-gray-400">or</span></div>
        </div>

        <Button className="w-full" onClick={() => setShowEmailPasswordForm(!showEmailPasswordForm)}>
          {showEmailPasswordForm ? 'Hide Email Login' : 'Login / Sign Up with Email'}
        </Button>

        {showEmailPasswordForm && (
          <div className="mt-6 space-y-4">
            <h2 className="text-lg font-bold text-center text-purple-700">
              {isSignUp ? 'Create Account' : 'Sign In'}
            </h2>

            {isSignUp && (
              <input type="text" placeholder="Username" className={inputClass} value={username}
                onChange={(e) => setUsername(e.target.value)} disabled={loading} />
            )}

            <input
              type="text"
              placeholder={isSignUp ? 'Email' : 'Email or Username'}
              className={inputClass}
              value={isSignUp ? email : loginInput}
              onChange={(e) => isSignUp ? setEmail(e.target.value) : setLoginInput(e.target.value)}
              disabled={loading}
            />

            <input type="password" placeholder="Password" className={inputClass} value={password}
              onChange={(e) => setPassword(e.target.value)} disabled={loading} />

            {!isSignUp && (
              <button type="button" className="text-sm text-purple-600 hover:underline" onClick={() => setShowResetForm(true)}>
                Forgot Password?
              </button>
            )}

            <Button className="w-full" disabled={loading} onClick={isSignUp ? handleEmailSignup : handleEmailLogin}>
              {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Login'}
            </Button>

            <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-sm text-purple-600 hover:underline">
              {isSignUp ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
            </button>

            {showResetForm && (
              <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 space-y-3">
                <h3 className="font-semibold text-purple-800">Reset Password</h3>
                <input type="email" placeholder="Enter your email" className={inputClass} value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)} />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handlePasswordReset}>Send Email</Button>
                  <Button size="sm" variant="ghost" onClick={() => { setShowResetForm(false); setResetEmail(''); }}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="text-xs text-center text-gray-400 mt-6">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </Card>
    </div>
  );
};

export default Login;
