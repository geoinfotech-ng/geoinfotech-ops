import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import Login from './pages/Login';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import OkrManagement from './pages/OkrManagement';
import Projects from './pages/Projects';
import MyTasks from './pages/MyTasks';
import DepartmentManagement from './pages/DepartmentManagement';
import UserManagement from './pages/UserManagement';
import Files from './pages/Files';
import ActivityLog from './pages/ActivityLog';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ExecutiveDashboard />} />
        <Route path="okrs" element={<OkrManagement />} />
        <Route path="projects" element={<Projects />} />
        <Route path="tasks" element={<MyTasks />} />
        <Route path="departments" element={<DepartmentManagement />} />
        <Route path="people" element={<UserManagement />} />
        <Route path="files" element={<Files />} />
        <Route path="activity" element={<ActivityLog />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
