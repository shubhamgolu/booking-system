'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '../../services/auth';
import useAuthStore from '../../store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, isAuthenticated } = useAuthStore();
  const [email, setEmail] = useState('react@hipster-inc.com');
  const [password, setPassword] = useState('React@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Check if already logged in
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      console.log('Login page: Already logged in, redirecting to home');
      router.replace('/');
    }
  }, [router]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Login: Form submitted');
    
    setLoading(true);
    setError('');
    
    try {
      const result = await authService.login(email, password);
      console.log('Login: Result received', result);
      
      if (result && result.success === true) {
        console.log('Login: Success, setting user and redirecting');
        
        if (result.data && result.data.user) {
          setUser(result.data.user);
        }
        
        // Use window.location for hard redirect to avoid any middleware issues
        window.location.href = '/';
      } else {
        console.log('Login: Failed', result?.error);
        setError(result?.error || 'Login failed. Please try again.');
        setLoading(false);
      }
    } catch (err) {
      console.error('Login: Error', err);
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-2xl shadow-xl">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-blue-600 rounded-xl flex items-center justify-center">
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Spa Booking System
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to manage appointments and therapists
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          
          <div className="bg-blue-50 border border-blue-200 text-blue-700 p-3 rounded-lg text-sm">
            <p className="font-medium mb-1">📋 Demo Credentials:</p>
            <p className="text-xs">Email: react@hipster-inc.com</p>
            <p className="text-xs">Password: React@123</p>
            <p className="text-xs text-green-600 mt-1">✓ Auto-filled for testing</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your email"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your password"
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Signing in...
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
        
        <div className="text-center text-xs text-gray-500">
          <p>© 2024 Spa Booking System. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}