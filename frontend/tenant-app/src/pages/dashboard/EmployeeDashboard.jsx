import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import PermissionModal from '../attendance/PermissionModal';
import { useNavigate } from 'react-router-dom';
import { dashboardService, attendanceService, permissionService } from '../../services/auth';

// Material-UI Icons
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import WorkHistoryIcon from '@mui/icons-material/WorkHistory';
import HistoryIcon from '@mui/icons-material/WorkHistory';
import PaidIcon from '@mui/icons-material/Paid';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import TimerOffIcon from '@mui/icons-material/TimerOff';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

const StatCard = ({ title, value, subtitle, icon, color, loading, onClick, clickable = false }) => (
  <Card 
    className={`relative overflow-hidden group hover:shadow-lg transition-all duration-300 ${
      clickable ? 'cursor-pointer transform hover:scale-[1.02]' : ''
    }`}
    onClick={onClick}
  >
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
        {loading ? (
          <div className="h-8 bg-gray-200 rounded animate-pulse w-20 mb-2"></div>
        ) : (
          <p className="text-3xl font-bold text-gray-900 mb-2">{value}</p>
        )}
        {subtitle && (
          <p className="text-xs text-gray-500">{subtitle}</p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color} transition-colors duration-300 group-hover:scale-110`}>
        {icon}
      </div>
    </div>
    {clickable && (
      <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <TrendingFlatIcon className="w-4 h-4 text-gray-400" />
      </div>
    )}
  </Card>
);

const QuickActionCard = ({ title, description, icon, color, onClick, buttonText }) => (
    <Card className="group hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-gray-100">
      <Card.Content className="p-6">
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
        </div>
        <Button
          onClick={onClick}
          variant="outline"
          size="sm"
          className="w-full mt-4 justify-center"
        >
          {buttonText}
        </Button>
      </Card.Content>
    </Card>
  );

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [permissionStats, setPermissionStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [permissionModal, setPermissionModal] = useState(false);

  useEffect(() => {
    loadDashboardData();
    loadPermissionStats();
  }, []);

  const loadDashboardData = async () => {
    try {
      const dashboardData = await dashboardService.getEmployeeDashboard();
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
      const stats = await permissionService.getStats();
      setPermissionStats(stats);
    } catch (error) {
      console.error('Failed to load permission stats:', error);
    }
  };

  const handleCheckIn = async () => {
    setChecking(true);
    try {
      await attendanceService.checkIn();
      await loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Check-in failed:', error);
      alert(error.response?.data?.message || 'Check-in failed. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const handleCheckOut = async () => {
    setChecking(true);
    try {
      await attendanceService.checkOut();
      await loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Check-out failed:', error);
      alert(error.response?.data?.message || 'Check-out failed. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const handlePermissionSuccess = () => {
    loadPermissionStats(); // Refresh permission stats
    loadDashboardData(); // Refresh dashboard data
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
    loadPermissionStats();
  };

  const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const getAttendanceStatus = () => {
    if (!data?.todaysAttendance?.checkIn) {
      return { status: 'not_checked_in', label: 'Not Checked In', color: 'text-gray-600 dark:text-gray-300', bgColor: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100' };
    }
    if (!data.todaysAttendance.checkOut) {
      return { status: 'checked_in', label: 'Checked In', color: 'text-green-600 dark:text-green-300', bgColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
    }
    return { status: 'completed', label: 'Completed', color: 'text-blue-600 dark:text-blue-300', bgColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' };
  };

  const getPendingPermissionsCount = () => {
    if (!permissionStats?.yearlyStats) return 0;
    const pendingStat = permissionStats.yearlyStats.find(stat => stat._id === 'pending');
    return pendingStat ? pendingStat.count : 0;
  };

  const getApprovedPermissionsCount = () => {
    if (!permissionStats?.yearlyStats) return 0;
    const approvedStat = permissionStats.yearlyStats.find(stat => stat._id === 'approved');
    return approvedStat ? approvedStat.count : 0;
  };

  const attendanceStatus = getAttendanceStatus();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Here's your daily overview and performance metrics.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          loading={refreshing}
          className="whitespace-nowrap"
        >
          <RefreshIcon className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Today's Attendance & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Attendance Status */}
        <Card className="lg:col-span-2">
          <Card.Header className="border-b border-gray-200 pb-4">
            <div className="flex items-center justify-between">
              <Card.Title className="text-lg font-semibold text-gray-900">
                Today's Attendance
              </Card.Title>
              <div className={`px-3 py-1 rounded-full text-xs font-medium border ${attendanceStatus.bgColor}`}>
                {attendanceStatus.label}
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </Card.Header>
          <Card.Content className="pt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Time Tracking */}
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 dark:from-gray-800 dark:to-gray-700 dark:border-gray-700 dark:bg-gradient-to-br">
                      <AccessTimeIcon className="w-8 h-8 text-blue-600 dark:text-blue-300 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                        {formatTime(data?.todaysAttendance?.checkIn)}
                      </div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Check In</p>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 dark:from-gray-800 dark:to-gray-700 dark:border-gray-700 dark:bg-gradient-to-br">
                      <AccessTimeIcon className="w-8 h-8 text-green-600 dark:text-green-300 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                        {formatTime(data?.todaysAttendance?.checkOut)}
                      </div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Check Out</p>
                    </div>
                </div>
                
                {data?.todaysAttendance?.workingHours > 0 && (
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <WorkHistoryIcon className="w-5 h-5 text-blue-600" />
                        <span className="text-sm font-medium text-blue-700">Today's Working Hours</span>
                      </div>
                      <span className="text-xl font-bold text-blue-900">
                        {data.todaysAttendance.workingHours}h
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Section */}
              <div className="flex flex-col justify-center space-y-4">
                {!data?.todaysAttendance?.checkIn ? (
                  <Button
                    onClick={handleCheckIn}
                    loading={checking}
                    size="lg"
                    className="w-full justify-center py-4 text-base bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 border-0 shadow-lg dark:from-green-600 dark:to-green-700 dark:text-white"
                  >
                    <AccessTimeIcon className="w-5 h-5 mr-2" />
                    Check In Now
                  </Button>
                ) : !data.todaysAttendance?.checkOut ? (
                  <Button
                    onClick={handleCheckOut}
                    loading={checking}
                    size="lg"
                    className="w-full justify-center py-4 text-base bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 border-0 shadow-lg dark:from-orange-600 dark:to-orange-700 dark:text-white"
                  >
                    <AccessTimeIcon className="w-5 h-5 mr-2" />
                    Check Out Now
                  </Button>
                ) : (
                  <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl dark:from-green-900 dark:to-green-800 dark:border-green-700 dark:bg-gradient-to-br">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner dark:bg-green-800">
                      <CheckCircleIcon className="w-8 h-8 text-green-600 dark:text-green-300" />
                    </div>
                    <p className="text-green-800 dark:text-green-200 font-semibold text-lg">Attendance Completed</p>
                    <p className="text-green-600 dark:text-green-300 mt-1">Great work today!</p>
                  </div>
                )}
                
                <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                  <p className="text-xs text-gray-500 font-medium dark:text-gray-300">
                    Current time: {new Date().toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit',
                      hour12: false 
                    })}
                  </p>
                </div>
              </div>
            </div>
          </Card.Content>
        </Card>

        {/* Permission Overview */}
        <Card>
          <Card.Header className="border-b border-gray-200 pb-4">
            <Card.Title className="text-lg font-semibold text-gray-900 flex items-center">
              <PendingActionsIcon className="w-5 h-5 mr-2 text-orange-600" />
              Permission Status
            </Card.Title>
          </Card.Header>
          <Card.Content className="pt-6">
            <div className="space-y-4">
              <div 
                className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl cursor-pointer hover:shadow-md transition-all duration-300"
                onClick={() => setPermissionModal(true)}
              >
                <PendingActionsIcon className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-orange-700 mb-1">
                  {getPendingPermissionsCount()}
                </div>
                <p className="text-sm font-medium text-orange-700">Pending Requests</p>
                <p className="text-xs text-orange-600 mt-1">Click to request</p>
              </div>
              
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl">
                <CheckCircleIcon className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-700 mb-1">
                  {getApprovedPermissionsCount()}
                </div>
                <p className="text-sm font-medium text-green-700">Approved This Year</p>
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>

      {/* Monthly Performance & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <StatCard
          title="Present Days"
          value={data?.monthlyStats?.presentDays || 0}
          subtitle="This month"
          icon={<EventAvailableIcon className="w-6 h-6" />}
          color="bg-primary-50 text-primary-600"
          loading={loading}
        />
        <StatCard
          title="Working Hours"
          value={`${data?.monthlyStats?.totalWorkingHours || 0}h`}
          subtitle="Total this month"
          icon={<WorkHistoryIcon className="w-6 h-6" />}
          color="bg-green-50 text-green-600"
          loading={loading}
        />
        <StatCard
          title="Avg Hours/Day"
          value={data?.monthlyStats?.averageHours || 0}
          subtitle="This month"
          icon={<TrendingUpIcon className="w-6 h-6" />}
          color="bg-purple-50 text-purple-600"
          loading={loading}
        />
        <StatCard
          title="Half Days"
          value={data?.monthlyStats?.halfDays || 0}
          subtitle="This month"
          icon={<TimerOffIcon className="w-6 h-6" />}
          color="bg-orange-50 text-orange-600"
          loading={loading}
        />
      </div>

      {/* Quick Actions & Payroll */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <NotificationsActiveIcon className="w-5 h-5 mr-2 text-primary-600" />
            Quick Actions
          </h3>
          <QuickActionCard
            title="Request Permission"
            description="Apply for short leave, half-day, or other permissions"
            icon={<RequestQuoteIcon className="w-6 h-6" />}
            color="bg-orange-50 text-orange-600"
            onClick={() => setPermissionModal(true)}
            buttonText="Request Now"
          />
          <QuickActionCard
            title="View Attendance"
            description="Check your attendance history and reports"
            icon={<AssessmentIcon className="w-6 h-6" />}
            color="bg-blue-50 text-blue-600"
            onClick={() => navigate('/attendance')} // Fixed: Use navigate instead of window.location.href
            buttonText="View History"
          />
          <QuickActionCard
  title="Permission History"
  description="View all your permission requests and track their status"
  icon={<HistoryIcon className="w-6 h-6" />}
  color="bg-purple-50 text-purple-600"
  onClick={() => navigate('/attendance/my-permissions')}
  buttonText="View History"
/>
        </div>

        {/* Current Payroll */}
        <Card className="lg:col-span-2">
          <Card.Header className="border-b border-gray-200 pb-4">
            <Card.Title className="text-lg font-semibold text-gray-900 flex items-center">
              <AttachMoneyIcon className="w-5 h-5 mr-2 text-green-600" />
              Salary Overview
            </Card.Title>
          </Card.Header>
          <Card.Content className="pt-6">
            {data?.currentPayroll ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-green-600">Net Salary</p>
                    <p className="text-3xl font-bold text-green-700">
                      ${data.currentPayroll.netSalary?.toLocaleString()}
                    </p>
                  </div>
                  <div className={`px-4 py-2 rounded-full text-sm font-medium border ${
                    data.currentPayroll.status === 'paid' 
                      ? 'bg-green-100 text-green-800 border-green-200'
                      : data.currentPayroll.status === 'processed'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                  }`}>
                    {data.currentPayroll.status?.charAt(0).toUpperCase() + data.currentPayroll.status?.slice(1)}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600">Period</p>
                    <p className="font-semibold text-gray-900">
                      {new Date(data.currentPayroll.year, data.currentPayroll.month - 1).toLocaleString('default', { month: 'long' })} {data.currentPayroll.year}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600">Working Days</p>
                    <p className="font-semibold text-gray-900">{data.currentPayroll.workingDays}</p>
                  </div>
                </div>
                
                {data.currentPayroll.paymentDate && (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600 text-center">
                      Paid on {new Date(data.currentPayroll.paymentDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <PaidIcon className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 font-medium">No payroll data available</p>
                <p className="text-sm text-gray-400 mt-1">for current period</p>
              </div>
            )}
          </Card.Content>
        </Card>
      </div>

      {/* Upcoming Leaves */}
      <Card>
        <Card.Header className="border-b border-gray-200 pb-4">
          <div className="flex items-center justify-between">
            <Card.Title className="text-lg font-semibold text-gray-900 flex items-center">
              <CalendarTodayIcon className="w-5 h-5 mr-2 text-blue-600" />
              Upcoming Time Off
            </Card.Title>
            <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full font-medium">
              {data?.upcomingLeaves?.length || 0} scheduled
            </span>
          </div>
        </Card.Header>
        <Card.Content className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.upcomingLeaves?.map((leave) => (
              <div key={leave._id} className="flex items-center justify-between p-4 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl hover:shadow-md transition-all duration-300">
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">
                    {new Date(leave.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(leave.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-sm text-gray-600 capitalize mt-1">
                    {leave.leaveType} Leave • {leave.totalDays} {leave.totalDays === 1 ? 'day' : 'days'}
                  </p>
                </div>
                <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full border border-green-200">
                  Approved
                </span>
              </div>
            ))}
            
            {(!data?.upcomingLeaves || data.upcomingLeaves.length === 0) && (
              <div className="col-span-3 text-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <CalendarTodayIcon className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-500 font-medium text-lg">No upcoming leaves scheduled</p>
                <p className="text-gray-400 mt-2">Plan your next time off through the leave management system</p>
              </div>
            )}
          </div>
        </Card.Content>
      </Card>

      {/* Permission Modal */}
      <PermissionModal
        isOpen={permissionModal}
        onClose={() => setPermissionModal(false)}
        onSuccess={handlePermissionSuccess}
      />
    </div>
  );
};

export default EmployeeDashboard;