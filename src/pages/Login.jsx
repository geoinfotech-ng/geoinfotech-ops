import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { isAuthenticated, loading, login, authError } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface-50">
        <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-surface-50">
      <div className="w-full max-w-sm mx-4">
        <div className="card p-8 text-center">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="Geoinfotech"
            className="w-16 h-16 mx-auto mb-4 object-contain"
          />
          <h1 className="text-lg font-bold text-ink-900 mb-1">Geoinfotech OPS</h1>
          <p className="text-sm text-ink-500 mb-6">Strategy & Operations Management</p>

          {authError && (
            <div className="mb-4 p-3 bg-status-danger-bg border border-red-200 rounded-md">
              <p className="text-sm text-status-danger">{authError}</p>
            </div>
          )}

          <button onClick={login} className="btn-primary w-full">
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign in with Google
          </button>

          <p className="text-2xs text-ink-400 mt-4">
            Restricted to @geoinfotech.ng accounts
          </p>
        </div>
      </div>
    </div>
  );
}
