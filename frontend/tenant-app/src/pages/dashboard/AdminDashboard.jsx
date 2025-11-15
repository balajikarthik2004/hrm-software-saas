import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { dashboardService, permissionService } from '../../services/auth';
import {
  People as PeopleIcon,
  Schedule as ScheduleIcon,
  Lock as LockIcon,
  Event as EventIcon,
  Add as AddIcon,
  AttachMoney as AttachMoneyIcon,
  CalendarToday as CalendarTodayIcon,
  Analytics as AnalyticsIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  ChevronRight as ChevronRightIcon,
  AccessTime as AccessTimeIcon,
  PendingActions as PendingActionsIcon,
  Approval as ApprovalIcon,
  ScheduleSend as ScheduleSendIcon
} from '@mui/icons-material';

const StatCard = ({ title, value, icon, color, loading, change }) => (
  <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
        {loading ? (
          <div className="h-8 bg-gray-200 rounded animate-pulse w-20"></div>
        ) : (
          <p className="text-3xl font-bold text-gray-900 mb-2">{value?.toLocaleString()}</p>
        )}
        {change && (
          <p className={`text-sm ${change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-gray-500'}`}>
            {change > 0 ? '↗' : change < 0 ? '↘' : '→'} {Math.abs(change)}% from last month
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color} transition-colors duration-300 group-hover:scale-110`}>
        {icon}
      </div>
    </div>
  </Card>
);

const QuickActionCard = ({ to, title, description, icon, color }) => (
  <Link
    to={to}
    className="block p-6 bg-white rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-lg transition-all duration-300 group"
  >
    <div className="flex items-start space-x-4">
      <div className={`p-3 rounded-lg ${color} transition-colors duration-300 group-hover:scale-110`}>
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors duration-200">
          {title}
        </h3>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </div>
      <ChevronRightIcon className="w-5 h-5 text-gray-400 group-hover:text-primary-500 transform group-hover:translate-x-1 transition-all duration-200" />
    </div>
  </Link>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [permissionStats, setPermissionStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
    loadPermissionStats();
  }, []);

  const loadDashboardData = async () => {
    try {
      const dashboardData = await dashboardService.getAdminDashboard();
      setData(dashboardData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadPermissionStats = async () => {
    try {
      const permissions = await permissionService.getAllPermissions('pending');
      setPermissionStats({
        pendingPermissions: permissions.length || 0,
        recentPermissions: permissions.slice(0, 3) || []
      });
    } catch (error) {
      console.error('Failed to load permission stats:', error);
      setPermissionStats({
        pendingPermissions: 0,
        recentPermissions: []
      });
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
    loadPermissionStats();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <WarningIcon className="w-8 h-8 text-red-600" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load dashboard</h3>
        <p className="text-gray-500 mb-4">There was an error loading the dashboard data.</p>
        <Button onClick={loadDashboardData}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Here's what's happening with your team today.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          loading={refreshing}
          className="whitespace-nowrap cursor-pointer"
        >
          <RefreshIcon className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Employees"
          value={data.totalEmployees}
          change={5}
          icon={<PeopleIcon className="text-2xl" />}
          color="bg-blue-50 text-blue-600"
          loading={loading}
        />
        <StatCard
          title="Present Today"
          value={data.presentToday}
          change={2}
          icon={<AccessTimeIcon className="text-2xl" />}
          color="bg-green-50 text-green-600"
          loading={loading}
        />
        <StatCard
          title="Pending Permissions"
          value={permissionStats?.pendingPermissions || 0}
          icon={<PendingActionsIcon className="text-2xl" />}
          color="bg-orange-50 text-orange-600"
          loading={loading}
        />
        <StatCard
          title="Pending Leaves"
          value={data.pendingLeaves}
          change={-3}
          icon={<EventIcon className="text-2xl" />}
          color="bg-red-50 text-red-600"
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <Card.Header className="border-b border-gray-200 pb-4">
          <div className="flex items-center justify-between">
            <Card.Title className="text-lg font-semibold text-gray-900">
              Quick Actions
            </Card.Title>
            <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
              Most used
            </span>
          </div>
        </Card.Header>
        <Card.Content className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionCard
              to="/employees/add"
              title="Add Employee"
              description="Add new team member"
              icon={<AddIcon className="w-6 h-6" />}
              color="bg-primary-50 text-primary-600"
            />
            <QuickActionCard
              to="/attendance/permissions"
              title="Manage Permissions"
              description="Approve permission requests"
              icon={<ApprovalIcon className="w-6 h-6" />}
              color="bg-orange-50 text-orange-600"
            />
            <QuickActionCard
              to="/leaves"
              title="Manage Leaves"
              description="Approve leave requests"
              icon={<CalendarTodayIcon className="w-6 h-6" />}
              color="bg-red-50 text-red-600"
            />
            <QuickActionCard
              to="/payroll/generate"
              title="Generate Payroll"
              description="Process salary payments"
              icon={<AttachMoneyIcon className="w-6 h-6" />}
              color="bg-green-50 text-green-600"
            />
          </div>
        </Card.Content>
      </Card>

      {/* Recent Activity & Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Recent Leave Requests */}
        <Card>
          <Card.Header className="border-b border-gray-200 pb-4">
            <div className="flex items-center justify-between">
              <Card.Title className="text-lg font-semibold text-gray-900">
                Recent Leave Requests
              </Card.Title>
              <Link 
                to="/leaves" 
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                View all
              </Link>
            </div>
          </Card.Header>
          <Card.Content className="pt-6">
            <div className="space-y-4">
              {data.recentLeaves?.slice(0, 3).map((leave) => (
                <div key={leave._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-white rounded-full border border-gray-200 flex items-center justify-center">
                      <span className="text-xs font-medium text-gray-600">
                        {leave.employee.name?.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{leave.employee.name}</p>
                      <p className="text-sm text-gray-600 capitalize">
                        {leave.leaveType} • {leave.totalDays} {leave.totalDays === 1 ? 'day' : 'days'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full border border-yellow-200">
                    Pending
                  </span>
                </div>
              ))}
              {(!data.recentLeaves || data.recentLeaves.length === 0) && (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <EventIcon className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-sm">No pending leave requests</p>
                </div>
              )}
            </div>
          </Card.Content>
        </Card>

        {/* Recent Permission Requests */}
        <Card>
          <Card.Header className="border-b border-gray-200 pb-4">
            <div className="flex items-center justify-between">
              <Card.Title className="text-lg font-semibold text-gray-900">
                Permission Requests
              </Card.Title>
              <Link 
                to="/attendance/permissions" 
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                View all
              </Link>
            </div>
          </Card.Header>
          <Card.Content className="pt-6">
            <div className="space-y-4">
              {permissionStats?.recentPermissions?.map((permission) => (
                <div key={permission._id} className="flex items-center justify-between p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors duration-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-white rounded-full border border-orange-200 flex items-center justify-center">
                      <span className="text-xs font-medium text-orange-600">
                        {permission.employee?.name?.charAt(0) || 'E'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{permission.employee?.name || 'Employee'}</p>
                      <p className="text-sm text-gray-600 capitalize">
                        {permission.permissionType?.replace('-', ' ')} • {permission.duration}h
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded-full border border-orange-200">
                    Pending
                  </span>
                </div>
              ))}
              {(!permissionStats?.recentPermissions || permissionStats.recentPermissions.length === 0) && (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <PendingActionsIcon className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-sm">No pending permission requests</p>
                </div>
              )}
            </div>
          </Card.Content>
        </Card>

        {/* Department Distribution */}
        <Card>
          <Card.Header className="border-b border-gray-200 pb-4">
            <Card.Title className="text-lg font-semibold text-gray-900">
              Department Distribution
            </Card.Title>
          </Card.Header>
          <Card.Content className="pt-6">
            <div className="space-y-4">
              {data.departmentStats?.map((dept) => {
                const percentage = ((dept.count / data.totalEmployees) * 100).toFixed(1);
                return (
                  <div key={dept._id} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700">{dept._id}</span>
                      <span className="text-gray-900 font-semibold">
                        {dept.count} <span className="text-gray-500 text-xs">({percentage}%)</span>
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Summary */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total Employees</span>
                <span className="font-semibold text-gray-900">{data.totalEmployees}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-600">Departments</span>
                <span className="font-semibold text-gray-900">{data.departmentStats?.length || 0}</span>
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;