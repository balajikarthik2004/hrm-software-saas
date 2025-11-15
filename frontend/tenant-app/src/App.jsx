import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/layout/Layout';
import Login from './pages/auth/Login';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import EmployeeDashboard from './pages/dashboard/EmployeeDashboard';
import EmployeeList from './pages/employees/EmployeeList';
import EmployeeForm from './pages/employees/EmployeeForm';
import Profile from './pages/employees/Profile';
import Attendance from './pages/attendance/Attendance';
import AttendanceReport from './pages/attendance/AttendanceReport';
import LeaveApplication from './pages/leaves/LeaveApplication';
import LeaveList from './pages/leaves/LeaveList';
import LeaveManagement from './pages/leaves/LeaveManagement';
import PayrollList from './pages/payroll/PayrollList';
import PayrollReport from './pages/payroll/PayrollReport';
import Settings from './pages/settings/Settings';
import EmployeeView from './pages/employees/EmployeeView';
import PermissionManagement from './pages/attendance/PermissionManagement';
import MyPermissions from './pages/attendance/MyPermissions';
import PermissionHistory from './pages/attendance/PermissionHistory';
import CompanySelector from './pages/auth/CompanySelector';
// Project Management Pages
import ProjectsListPage from './pages/projects/ProjectList';
import ProjectForm from './pages/projects/ProjectForm';
import ProjectDetails from './pages/projects/ProjectDetails';
import TaskBoard from './pages/projects/TaskBoard';
import TaskForm from './pages/projects/TaskForm';
// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

            <Route 
        path="/select-company" 
        element={
          <PublicRoute>
            <CompanySelector />
          </PublicRoute>
        } 
      />


      {/* Dashboard Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            {user?.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <EmployeeDashboard />
            )}
          </ProtectedRoute>
        }
      />

      {/* Employee Routes */}
      <Route
        path="/employees"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employees/add"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employees/edit/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employees/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <EmployeeView />
          </ProtectedRoute>
        }
      />

      {/* Profile Route */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* Attendance Routes */}
      <Route
        path="/attendance"
        element={
          <ProtectedRoute>
            <Attendance />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attendance/report"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AttendanceReport />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attendance/summary"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AttendanceReport />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attendance/my-permissions"
        element={
          <ProtectedRoute>
            <MyPermissions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/permissions/history"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PermissionHistory />
          </ProtectedRoute>
        }
      />

  {/* Project Management Routes */}
      <Route
        path="/projects"
        element={
          <ProtectedRoute>
            <ProjectsListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/create"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ProjectForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/edit/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ProjectForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/:id"
        element={
          <ProtectedRoute>
            <ProjectDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/board"
        element={
          <ProtectedRoute>
            <TaskBoard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks/create"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <TaskForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks/edit/:id"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <TaskForm />
          </ProtectedRoute>
        }
      />

      {/* Leave Routes */}
      <Route
        path="/leaves"
        element={
          <ProtectedRoute>
            {user?.role === 'admin' ? <LeaveManagement /> : <LeaveList />}
          </ProtectedRoute>
        }
      />
      <Route
        path="/leaves/apply"
        element={
          <ProtectedRoute allowedRoles={['employee']}>
            <LeaveApplication />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leaves/pending"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <LeaveManagement />
          </ProtectedRoute>
        }
      />

      {/* Payroll Routes */}
      <Route
        path="/payroll"
        element={
          <ProtectedRoute>
            {user?.role === 'admin' ? <PayrollReport /> : <PayrollList />}
          </ProtectedRoute>
        }
      />
      <Route
        path="/payroll/generate"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PayrollReport />
          </ProtectedRoute>
        }
      />

      {/* Settings Route */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/attendance/permissions"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PermissionManagement />
          </ProtectedRoute>
        }
      />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <ThemeProvider>
      <AuthProvider>
     
          <AppRoutes />
      
      </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
