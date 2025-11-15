import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import PermissionModal from './PermissionModal';
import { useNavigate } from 'react-router-dom';
import { attendanceService, permissionService } from '../../services/auth';
import { useAuth } from '../../context/AuthContext';

// Material-UI Icons
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ScheduleIcon from '@mui/icons-material/Schedule';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HistoryIcon from '@mui/icons-material/History';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import PendingActionsIcon from '@mui/icons-material/PendingActions';

const Attendance = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [permissionModal, setPermissionModal] = useState(false);
  const [stats, setStats] = useState({
    presentDays: 0,
    workingHours: 0,
    averageHours: 0,
    pendingPermissions: 0
  });

  useEffect(() => {
    loadAttendance();
    loadPermissions();
  }, [selectedMonth, selectedYear]);

  const loadAttendance = async () => {
    try {
      const data = await attendanceService.getMyAttendance(selectedMonth, selectedYear);
      setAttendance(data);
      calculateStats(data);
    } catch (error) {
      console.error('Failed to load attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPermissions = async () => {
    try {
      const data = await permissionService.getMyPermissions(selectedMonth, selectedYear, 'pending');
      setPermissions(data);
      updatePermissionStats(data);
    } catch (error) {
      console.error('Failed to load permissions:', error);
    }
  };

  const calculateStats = (attendanceData) => {
    const presentDays = attendanceData.filter(a => 
      a.status === 'present' || a.status === 'half-day' || a.status === 'present-with-permission'
    ).length;
    const totalWorkingHours = attendanceData.reduce((sum, record) => sum + (record.workingHours || 0), 0);
    const averageHours = presentDays > 0 ? (totalWorkingHours / presentDays).toFixed(1) : 0;

    setStats(prev => ({
      ...prev,
      presentDays,
      workingHours: totalWorkingHours.toFixed(1),
      averageHours
    }));
  };

  const updatePermissionStats = (permissionData) => {
    setStats(prev => ({
      ...prev,
      pendingPermissions: permissionData.length
    }));
  };

  const handleCheckIn = async () => {
    setChecking(true);
    try {
      await attendanceService.checkIn();
      await loadAttendance(); // Refresh data
    } catch (error) {
      console.error('Check-in failed:', error);
      alert(error.response?.data?.message || 'Check-in failed');
    } finally {
      setChecking(false);
    }
  };

  const handleCheckOut = async () => {
    setChecking(true);
    try {
      await attendanceService.checkOut();
      await loadAttendance(); // Refresh data
    } catch (error) {
      console.error('Check-out failed:', error);
      alert(error.response?.data?.message || 'Check-out failed');
    } finally {
      setChecking(false);
    }
  };

  const handlePermissionSuccess = () => {
    loadPermissions(); // Refresh permissions list
  };

  const getTodayAttendance = () => {
    const today = new Date().toDateString();
    return attendance.find(a => new Date(a.date).toDateString() === today);
  };

  const getStatusBadge = (record) => {
    if (!record.checkIn) {
      return <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">Absent</span>;
    }
    
    if (!record.checkOut) {
      return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">Working</span>;
    }
    
    switch (record.status) {
      case 'present':
        return <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Present</span>;
      case 'half-day':
        return <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded-full">Half Day</span>;
      case 'present-with-permission':
        return <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">With Permission</span>;
      case 'absent':
        return <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">Absent</span>;
      default:
        return <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">Unknown</span>;
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const todayAttendance = getTodayAttendance();
  const canCheckIn = !todayAttendance?.checkIn;
  const canCheckOut = todayAttendance?.checkIn && !todayAttendance?.checkOut;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Attendance</h1>
          <p className="text-gray-600">Track your daily attendance and working hours</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Permission Request Button */}
          <Button
            variant="outline"
            onClick={() => setPermissionModal(true)}
            className="flex items-center space-x-2"
          >
            <RequestQuoteIcon className="w-4 h-4" />
            <span>Request Permission</span>
          </Button>
          <Button
  variant="outline"
  onClick={() => navigate('/attendance/my-permissions')}
  className="flex items-center space-x-2"
>
  <HistoryIcon className="w-4 h-4" />
  <span>View History</span>
</Button>
          
          {/* Check In/Out Button */}
          {canCheckIn ? (
            <Button
              onClick={handleCheckIn}
              loading={checking}
              size="lg"
              className="min-w-32"
            >
              <AccessTimeIcon className="w-5 h-5 mr-2" />
              Check In
            </Button>
          ) : canCheckOut ? (
            <Button
              variant="outline"
              onClick={handleCheckOut}
              loading={checking}
              size="lg"
              className="min-w-32"
            >
              <AccessTimeIcon className="w-5 h-5 mr-2" />
              Check Out
            </Button>
          ) : (
            <div className="text-center">
              <span className="text-green-600 font-semibold block">Completed for today</span>
              <span className="text-sm text-gray-500">
                {todayAttendance?.workingHours ? `${todayAttendance.workingHours}h worked` : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Today's Status & Monthly Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Today's Status */}
        <Card className="lg:col-span-2">
          <Card.Header>
            <Card.Title>Today's Status - {new Date().toLocaleDateString()}</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold mb-1 ${
                  todayAttendance ? 'text-green-600' : 'text-red-600'
                }`}>
                  {todayAttendance ? (
                    <CheckCircleIcon className="w-8 h-8" />
                  ) : (
                    <CancelIcon className="w-8 h-8" />
                  )}
                </div>
                <p className="text-sm font-medium text-gray-600">Status</p>
                <p className="text-lg font-semibold text-gray-900">
                  {todayAttendance ? 
                    (todayAttendance.checkOut ? 'Completed' : 'Checked In') : 
                    'Not Checked In'
                  }
                </p>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {formatTime(todayAttendance?.checkIn)}
                </div>
                <p className="text-sm font-medium text-gray-600">Check In</p>
              </div>
              
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {formatTime(todayAttendance?.checkOut)}
                </div>
                <p className="text-sm font-medium text-gray-600">Check Out</p>
              </div>
            </div>
            
            {todayAttendance?.workingHours > 0 && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-blue-700">Total Working Hours:</span>
                  <span className="text-lg font-bold text-blue-900">
                    {todayAttendance.workingHours}h
                  </span>
                </div>
              </div>
            )}
          </Card.Content>
        </Card>

        {/* Monthly Stats */}
        <Card className="lg:col-span-2">
          <Card.Header>
            <Card.Title>
              Monthly Summary - {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
            </Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {stats.presentDays}
                </div>
                <p className="text-sm font-medium text-green-700">Present Days</p>
                <EventAvailableIcon className="w-5 h-5 text-green-600 mx-auto mt-1" />
              </div>
              
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  {stats.workingHours}
                </div>
                <p className="text-sm font-medium text-blue-700">Total Hours</p>
                <ScheduleIcon className="w-5 h-5 text-blue-600 mx-auto mt-1" />
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {stats.averageHours}
                </div>
                <p className="text-sm font-medium text-purple-700">Avg Hours/Day</p>
                <TrendingUpIcon className="w-5 h-5 text-purple-600 mx-auto mt-1" />
              </div>

              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600 mb-1">
                  {stats.pendingPermissions}
                </div>
                <p className="text-sm font-medium text-orange-700">Pending Requests</p>
                <PendingActionsIcon className="w-5 h-5 text-orange-600 mx-auto mt-1" />
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>

      {/* Pending Permissions */}
      {permissions.length > 0 && (
        <Card>
          <Card.Header>
            <Card.Title className="flex items-center">
              <PendingActionsIcon className="w-5 h-5 mr-2 text-orange-600" />
              Pending Permission Requests ({permissions.length})
            </Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="space-y-3">
              {permissions.map((permission) => (
                <div key={permission._id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-orange-800 capitalize">
                        {permission.permissionType?.replace('-', ' ')}
                      </span>
                      <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded-full">
                        Pending
                      </span>
                    </div>
                    <p className="text-sm text-orange-700">{permission.reason}</p>
                    <div className="flex items-center space-x-4 text-xs text-orange-600 mt-1">
                      <span>
                        {new Date(permission.date).toLocaleDateString()} • {formatTime(permission.startTime)} - {formatTime(permission.endTime)}
                      </span>
                      <span>•</span>
                      <span>{permission.duration}h</span>
                    </div>
                  </div>
                  <div className="text-sm text-orange-600">
                    Applied {new Date(permission.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </Card.Content>
        </Card>
      )}

      {/* Attendance History */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <Card.Title className="flex items-center">
              <HistoryIcon className="w-5 h-5 mr-2 text-gray-600" />
              Attendance History
            </Card.Title>
            <div className="flex space-x-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {Array.from({ length: 5 }, (_, i) => {
                  const year = new Date().getFullYear() - 2 + i;
                  return <option key={year} value={year}>{year}</option>;
                })}
              </select>
            </div>
          </div>
        </Card.Header>
        <Card.Content>
          <div className="overflow-hidden border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Day
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check In
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check Out
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Working Hours
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attendance.map((record) => (
                  <tr key={record._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(record.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(record.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(record.checkIn)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatTime(record.checkOut)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.workingHours > 0 ? `${record.workingHours}h` : '--'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(record)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {attendance.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <CalendarMonthIcon className="w-16 h-16 mx-auto" />
                </div>
                <p className="text-gray-500">No attendance records found for selected period</p>
                <p className="text-sm text-gray-400 mt-2">
                  Select a different month or year to view attendance history
                </p>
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

export default Attendance;