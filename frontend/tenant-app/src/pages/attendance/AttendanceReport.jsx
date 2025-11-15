import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import { attendanceService, employeeService, permissionService } from '../../services/auth';

// Material-UI Icons
import FilterListIcon from '@mui/icons-material/FilterList';
import DownloadIcon from '@mui/icons-material/Download';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ScheduleIcon from '@mui/icons-material/Schedule';
import EventIcon from '@mui/icons-material/Event';
import PersonIcon from '@mui/icons-material/Person';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const AttendanceReport = () => {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedEmployee, setSelectedEmployee] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailModal, setDetailModal] = useState({ isOpen: false, record: null });
  const [mobileView, setMobileView] = useState('stats'); // 'stats', 'summary', 'details'

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (employees.length > 0) {
      loadAttendance();
      loadSummary();
      loadPermissions();
    }
  }, [selectedMonth, selectedYear, selectedEmployee, dateFilter, statusFilter]);

  const loadInitialData = async () => {
    try {
      const [employeesData] = await Promise.all([
        employeeService.getAll()
      ]);
      setEmployees(employeesData.filter(emp => emp.isActive));
      await loadAttendance();
      await loadSummary();
      await loadPermissions();
    } catch (error) {
      console.error('Failed to load initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAttendance = async () => {
    try {
      const params = {
        month: selectedMonth,
        year: selectedYear,
        ...(selectedEmployee !== 'all' && { employeeId: selectedEmployee }),
        ...(dateFilter && { date: dateFilter })
      };

      const data = await attendanceService.getAllAttendance(params);
      setAttendance(data || []);
    } catch (error) {
      console.error('Failed to load attendance:', error);
      setAttendance([]);
    }
  };

  const loadSummary = async () => {
    setSummaryLoading(true);
    try {
      const data = await attendanceService.getAttendanceSummary(selectedMonth, selectedYear);
      setSummary(data || []);
    } catch (error) {
      console.error('Failed to load summary:', error);
      setSummary([]);
    } finally {
      setSummaryLoading(false);
    }
  };

  const loadPermissions = async () => {
    try {
      const data = await permissionService.getAllPermissions('approved', selectedMonth, selectedYear);
      setPermissions(data || []);
    } catch (error) {
      console.error('Failed to load permissions:', error);
      setPermissions([]);
    }
  };

  const getStatusBadge = (record) => {
    if (!record.checkIn) {
      return (
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">Absent</span>
        </div>
      );
    }
    
    if (!record.checkOut) {
      return (
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
          <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">Working</span>
        </div>
      );
    }
    
    switch (record.status) {
      case 'present':
        return (
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Present</span>
          </div>
        );
      case 'half-day':
        return (
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded-full">Half Day</span>
          </div>
        );
      case 'present-with-permission':
        return (
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">With Permission</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">Unknown</span>
          </div>
        );
    }
  };

  const getPermissionsForRecord = (record) => {
    if (!record || !record.employee || !record.employee._id || !record.date) {
      return [];
    }
    
    return permissions.filter(permission => {
      if (!permission || !permission.employee || !permission.employee._id || !permission.date) {
        return false;
      }
      
      const recordDate = new Date(record.date).toDateString();
      const permissionDate = new Date(permission.date).toDateString();
      
      return (
        permission.employee._id === record.employee._id &&
        permissionDate === recordDate
      );
    });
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
    if (!dateString) return '--';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDuration = (hours) => {
    if (!hours || hours === 0) return '--';
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours}h ${minutes > 0 ? `${minutes}m` : ''}`.trim();
  };

  const calculateOverallStats = () => {
    const totalRecords = attendance.length;
    const presentCount = attendance.filter(a => a.status === 'present').length;
    const halfDayCount = attendance.filter(a => a.status === 'half-day').length;
    const permissionCount = attendance.filter(a => a.status === 'present-with-permission').length;
    const absentCount = attendance.filter(a => !a.checkIn).length;
    const workingCount = attendance.filter(a => a.checkIn && !a.checkOut).length;
    
    const totalWorkingHours = attendance.reduce((sum, record) => sum + (record.workingHours || 0), 0);
    const averageHours = totalRecords > 0 ? (totalWorkingHours / totalRecords).toFixed(1) : 0;
    
    const attendanceRate = totalRecords > 0 ? 
      ((presentCount + halfDayCount * 0.5 + permissionCount) / totalRecords * 100).toFixed(1) : 0;
    
    return {
      totalRecords,
      presentCount,
      halfDayCount,
      permissionCount,
      absentCount,
      workingCount,
      totalWorkingHours: totalWorkingHours.toFixed(1),
      averageHours,
      attendanceRate
    };
  };

  const filteredAttendance = attendance.filter(record => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'present') return record.status === 'present';
    if (statusFilter === 'half-day') return record.status === 'half-day';
    if (statusFilter === 'permission') return record.status === 'present-with-permission';
    if (statusFilter === 'absent') return !record.checkIn;
    if (statusFilter === 'working') return record.checkIn && !record.checkOut;
    return true;
  });

  const overallStats = calculateOverallStats();

  const exportToCSV = () => {
    const headers = ['Employee', 'Date', 'Check In', 'Check Out', 'Working Hours', 'Status', 'Department'];
    const csvData = filteredAttendance.map(record => [
      record.employee?.name || 'N/A',
      formatDate(record.date),
      formatTime(record.checkIn),
      formatTime(record.checkOut),
      record.workingHours > 0 ? `${record.workingHours}h` : '--',
      record.status || 'Unknown',
      record.employee?.department || 'N/A'
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${selectedMonth}-${selectedYear}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Mobile Navigation Component
  const MobileNavigation = () => (
    <div className="">
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-4">
        <button
          onClick={() => setMobileView('stats')}
          className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
            mobileView === 'stats'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Stats
        </button>
        <button
          onClick={() => setMobileView('summary')}
          className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
            mobileView === 'summary'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Summary
        </button>
        <button
          onClick={() => setMobileView('details')}
          className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
            mobileView === 'details'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Details
        </button>
      </div>
    </div>
  );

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance Report</h1>
          <p className="text-gray-600">Comprehensive attendance overview for all employees</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            onClick={exportToCSV}
            variant="outline"
            className="flex items-center space-x-2"
            size="sm"
          >
            <DownloadIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <MobileNavigation />

      {/* Filters - Always visible */}
      <Card>
        <Card.Header>
          <Card.Title className="flex items-center">
            <FilterListIcon className="w-5 h-5 mr-2 text-gray-600" />
            Filters
          </Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employee
              </label>
              <select
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              >
                <option value="all">All Employees</option>
                {employees.map(emp => (
                  <option key={emp._id} value={emp._id}>
                    {emp.name} - {emp.department}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              >
                <option value="all">All Status</option>
                <option value="present">Present</option>
                <option value="half-day">Half Day</option>
                <option value="permission">With Permission</option>
                <option value="absent">Absent</option>
                <option value="working">Working Now</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2000, i).toLocaleString('default', { month: 'short' })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              >
                {Array.from({ length: 5 }, (_, i) => {
                  const year = new Date().getFullYear() - 2 + i;
                  return <option key={year} value={year}>{year}</option>;
                })}
              </select>
            </div>
          </div>
          
          {/* Date Filter - Full width on mobile */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Specific Date
            </label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
            />
          </div>
        </Card.Content>
      </Card>

      {/* Summary Stats - Show based on mobile view */}
      {(mobileView === 'stats' || !mobileView) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-4">
          {[
            { value: overallStats.totalRecords, label: 'Total Records', color: 'primary', icon: EventIcon },
            { value: overallStats.presentCount, label: 'Present', color: 'green', icon: PersonIcon },
            { value: overallStats.halfDayCount, label: 'Half Days', color: 'orange', icon: AccessTimeIcon },
            { value: overallStats.permissionCount, label: 'With Permission', color: 'blue', icon: ScheduleIcon },
            { value: overallStats.absentCount, label: 'Absent', color: 'red', icon: PersonIcon },
            { value: overallStats.workingCount, label: 'Working Now', color: 'yellow', icon: AccessTimeIcon },
            { value: overallStats.totalWorkingHours, label: 'Total Hours', color: 'purple', icon: ScheduleIcon },
            { value: `${overallStats.attendanceRate}%`, label: 'Attendance Rate', color: 'indigo', icon: TrendingUpIcon },
          ].map((stat, index) => (
            <Card key={index} className="p-2 sm:p-4">
              <div className="text-center">
                <div className={`text-lg sm:text-xl font-bold text-${stat.color}-600 mb-1`}>
                  {stat.value}
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-tight">{stat.label}</p>
                <stat.icon className={`w-3 h-3 sm:w-4 sm:h-4 text-${stat.color}-600 mx-auto mt-1`} />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Employee Summary - Show based on mobile view */}
      {(mobileView === 'summary' || !mobileView) && (
        <Card className={`${mobileView ? 'block' : 'hidden lg:block'}`}>
          <Card.Header>
            <Card.Title className="flex items-center justify-between">
              <span>
                Employee Summary - {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
              </span>
              {summaryLoading && <LoadingSpinner size="sm" />}
            </Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Dept</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Present</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Half Days</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Permissions</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
                    <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider hidden xl:table-cell">Rate</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {summary.map((item) => {
                    if (!item || !item.employee) return null;
                    
                    const employeePermissions = permissions.filter(p => 
                      p && p.employee && p.employee._id === item._id
                    ).length;
                    const totalDays = item.totalPresent + item.totalHalfDay + employeePermissions;
                    const effectiveDays = item.totalPresent + (item.totalHalfDay * 0.5) + (employeePermissions * 0.75);
                    const attendanceRate = totalDays > 0 ? ((effectiveDays / totalDays) * 100).toFixed(1) : 0;
                    
                    return (
                      <tr key={item._id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-6 w-6 bg-primary-100 rounded-full flex items-center justify-center mr-2">
                              <span className="text-xs font-semibold text-primary-600">
                                {item.employee?.name?.charAt(0) || 'E'}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium text-gray-900 truncate">
                                {item.employee?.name || 'Unknown'}
                              </div>
                              <div className="text-xs text-gray-500 sm:hidden">
                                {item.employee?.department || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900 text-center hidden sm:table-cell">
                          {item.employee?.department || 'N/A'}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-sm text-center">
                          <span className="font-semibold text-green-600">{item.totalPresent || 0}</span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-sm text-center hidden md:table-cell">
                          <span className="font-semibold text-orange-600">{item.totalHalfDay || 0}</span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-sm text-center hidden lg:table-cell">
                          <span className="font-semibold text-blue-600">{employeePermissions}</span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-sm text-center">
                          <span className="font-semibold text-purple-600">{formatDuration(item.totalWorkingHours)}</span>
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-sm text-center hidden xl:table-cell">
                          <span className={`font-semibold ${
                            attendanceRate >= 90 ? 'text-green-600' :
                            attendanceRate >= 80 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {attendanceRate}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {summary.length === 0 && !summaryLoading && (
              <div className="text-center py-8">
                <PersonIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No attendance summary available</p>
              </div>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Detailed Report - Show based on mobile view */}
      {(mobileView === 'details' || !mobileView) && (
        <Card className={`${mobileView ? 'block' : 'hidden lg:block'}`}>
          <Card.Header>
            <Card.Title>
              Detailed Report ({filteredAttendance.length} records)
              <span className="ml-2 text-sm font-normal text-gray-500 hidden sm:inline">
                Showing {statusFilter === 'all' ? 'all' : statusFilter} records
              </span>
            </Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="overflow-x-auto">
              {/* Desktop Table */}
              <table className="min-w-full divide-y divide-gray-200 hidden lg:table">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Day</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Permissions</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAttendance.map((record) => {
                    if (!record || !record.employee) return null;
                    const recordPermissions = getPermissionsForRecord(record);
                    
                    return (
                      <tr key={record._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
                              <span className="text-xs font-semibold text-primary-600">
                                {record.employee?.name?.charAt(0) || 'E'}
                              </span>
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {record.employee?.name || 'Unknown'}
                              </div>
                              <div className="text-xs text-gray-500">
                                {record.employee?.department || 'N/A'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDate(record.date)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {record.date ? new Date(record.date).toLocaleDateString('en-US', { weekday: 'long' }) : '--'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatTime(record.checkIn)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatTime(record.checkOut)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">
                            {record.workingHours > 0 ? formatDuration(record.workingHours) : '--'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(record)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {recordPermissions.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {recordPermissions.slice(0, 2).map(permission => (
                                <span
                                  key={permission._id}
                                  className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                                >
                                  {permission.permissionType?.split('-')[0] || 'Perm'}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">--</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => setDetailModal({ isOpen: true, record })}
                            className="text-primary-600 hover:text-primary-900 flex items-center space-x-1"
                          >
                            <VisibilityIcon className="w-4 h-4" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mobile Cards */}
              <div className="space-y-4 lg:hidden">
                {filteredAttendance.map((record) => {
                  if (!record || !record.employee) return null;
                  const recordPermissions = getPermissionsForRecord(record);
                  
                  return (
                    <Card key={record._id} className="p-4">
                      <div className="space-y-3">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-semibold text-primary-600">
                                {record.employee?.name?.charAt(0) || 'E'}
                              </span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {record.employee?.name || 'Unknown'}
                              </div>
                              <div className="text-sm text-gray-500">
                                {record.employee?.department || 'N/A'}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => setDetailModal({ isOpen: true, record })}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <MoreVertIcon className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Date and Status */}
                        <div className="flex justify-between items-center">
                          <div className="text-sm text-gray-900">
                            {formatDate(record.date)}
                          </div>
                          {getStatusBadge(record)}
                        </div>

                        {/* Time Information */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="text-gray-500">Check In</div>
                            <div className="font-medium">{formatTime(record.checkIn)}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Check Out</div>
                            <div className="font-medium">{formatTime(record.checkOut)}</div>
                          </div>
                        </div>

                        {/* Hours and Permissions */}
                        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                          <div>
                            <div className="text-gray-500 text-sm">Working Hours</div>
                            <div className="font-semibold text-gray-900">
                              {record.workingHours > 0 ? formatDuration(record.workingHours) : '--'}
                            </div>
                          </div>
                          {recordPermissions.length > 0 && (
                            <div className="text-right">
                              <div className="text-gray-500 text-sm">Permissions</div>
                              <div className="flex space-x-1">
                                {recordPermissions.slice(0, 1).map(permission => (
                                  <span
                                    key={permission._id}
                                    className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                                  >
                                    {permission.permissionType?.split('-')[0] || 'Perm'}
                                  </span>
                                ))}
                                {recordPermissions.length > 1 && (
                                  <span className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
                                    +{recordPermissions.length - 1}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>

            {filteredAttendance.length === 0 && (
              <div className="text-center py-12">
                <ScheduleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No attendance records found</p>
                <p className="text-sm text-gray-400 mt-2">
                  Try adjusting your filters
                </p>
              </div>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Attendance Detail Modal */}
      <Modal
        isOpen={detailModal.isOpen}
        onClose={() => setDetailModal({ isOpen: false, record: null })}
        title="Attendance Details"
        size="lg"
      >
        {detailModal.record && (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0 h-12 w-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold text-primary-600">
                  {detailModal.record.employee?.name?.charAt(0) || 'E'}
                </span>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900">
                  {detailModal.record.employee?.name || 'Unknown Employee'}
                </h4>
                <p className="text-sm text-gray-500">
                  {detailModal.record.employee?.department || 'N/A'} • {detailModal.record.employee?.position || 'N/A'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Date</label>
                  <p className="text-gray-900 font-medium">{formatDate(detailModal.record.date)}</p>
                  <p className="text-sm text-gray-500">
                    {detailModal.record.date ? new Date(detailModal.record.date).toLocaleDateString('en-US', { weekday: 'long' }) : '--'}
                  </p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Check In</label>
                  <p className="text-gray-900 font-medium">{formatTime(detailModal.record.checkIn)}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Check Out</label>
                  <p className="text-gray-900 font-medium">{formatTime(detailModal.record.checkOut)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">{getStatusBadge(detailModal.record)}</div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Working Hours</label>
                  <p className="text-xl font-semibold text-blue-600">
                    {detailModal.record.workingHours > 0 ? formatDuration(detailModal.record.workingHours) : 'Not available'}
                  </p>
                </div>
              </div>
            </div>

            {/* Permissions Section */}
            {(() => {
              const recordPermissions = getPermissionsForRecord(detailModal.record);
              return recordPermissions.length > 0 ? (
                <div className="pt-4 border-t border-gray-200">
                  <h5 className="text-sm font-medium text-gray-700 mb-3">Approved Permissions</h5>
                  <div className="space-y-2">
                    {recordPermissions.map(permission => (
                      <div key={permission._id} className="bg-blue-50 p-3 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-sm font-medium text-blue-800 capitalize">
                              {permission.permissionType?.replace('-', ' ') || 'Permission'}
                            </span>
                            <p className="text-xs text-blue-600 mt-1">{permission.reason || 'No reason provided'}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-semibold text-blue-800">
                              {formatDuration(permission.duration)}
                            </span>
                            <p className="text-xs text-blue-600">
                              {formatTime(permission.startTime)} - {formatTime(permission.endTime)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null;
            })()}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AttendanceReport;
// import React, { useState, useEffect } from 'react';
// import Card from '../../components/ui/Card';
// import Button from '../../components/ui/Button';
// import LoadingSpinner from '../../components/ui/LoadingSpinner';
// import Modal from '../../components/ui/Modal';
// import { attendanceService, employeeService, permissionService } from '../../services/auth';

// // Material-UI Icons
// import FilterListIcon from '@mui/icons-material/FilterList';
// import DownloadIcon from '@mui/icons-material/Download';
// import VisibilityIcon from '@mui/icons-material/Visibility';
// import ScheduleIcon from '@mui/icons-material/Schedule';
// import EventIcon from '@mui/icons-material/Event';
// import PersonIcon from '@mui/icons-material/Person';
// import TrendingUpIcon from '@mui/icons-material/TrendingUp';
// import AccessTimeIcon from '@mui/icons-material/AccessTime';

// const AttendanceReport = () => {
//   const [attendance, setAttendance] = useState([]);
//   const [employees, setEmployees] = useState([]);
//   const [summary, setSummary] = useState([]);
//   const [permissions, setPermissions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [summaryLoading, setSummaryLoading] = useState(false);
//   const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
//   const [selectedEmployee, setSelectedEmployee] = useState('all');
//   const [dateFilter, setDateFilter] = useState('');
//   const [statusFilter, setStatusFilter] = useState('all');
//   const [detailModal, setDetailModal] = useState({ isOpen: false, record: null });

//   useEffect(() => {
//     loadInitialData();
//   }, []);

//   useEffect(() => {
//     if (employees.length > 0) {
//       loadAttendance();
//       loadSummary();
//       loadPermissions();
//     }
//   }, [selectedMonth, selectedYear, selectedEmployee, dateFilter, statusFilter]);

//   const loadInitialData = async () => {
//     try {
//       const [employeesData] = await Promise.all([
//         employeeService.getAll()
//       ]);
//       setEmployees(employeesData.filter(emp => emp.isActive));
//       await loadAttendance();
//       await loadSummary();
//       await loadPermissions();
//     } catch (error) {
//       console.error('Failed to load initial data:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const loadAttendance = async () => {
//     try {
//       const params = {
//         month: selectedMonth,
//         year: selectedYear,
//         ...(selectedEmployee !== 'all' && { employeeId: selectedEmployee }),
//         ...(dateFilter && { date: dateFilter })
//       };

//       const data = await attendanceService.getAllAttendance(params);
//       setAttendance(data || []);
//     } catch (error) {
//       console.error('Failed to load attendance:', error);
//       setAttendance([]);
//     }
//   };

//   const loadSummary = async () => {
//     setSummaryLoading(true);
//     try {
//       const data = await attendanceService.getAttendanceSummary(selectedMonth, selectedYear);
//       setSummary(data || []);
//     } catch (error) {
//       console.error('Failed to load summary:', error);
//       setSummary([]);
//     } finally {
//       setSummaryLoading(false);
//     }
//   };

//   const loadPermissions = async () => {
//     try {
//       const data = await permissionService.getAllPermissions('approved', selectedMonth, selectedYear);
//       setPermissions(data || []);
//     } catch (error) {
//       console.error('Failed to load permissions:', error);
//       setPermissions([]);
//     }
//   };

//   const getStatusBadge = (record) => {
//     if (!record.checkIn) {
//       return (
//         <div className="flex items-center space-x-1">
//           <div className="w-2 h-2 bg-red-500 rounded-full"></div>
//           <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">Absent</span>
//         </div>
//       );
//     }
    
//     if (!record.checkOut) {
//       return (
//         <div className="flex items-center space-x-1">
//           <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
//           <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">Working</span>
//         </div>
//       );
//     }
    
//     switch (record.status) {
//       case 'present':
//         return (
//           <div className="flex items-center space-x-1">
//             <div className="w-2 h-2 bg-green-500 rounded-full"></div>
//             <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Present</span>
//           </div>
//         );
//       case 'half-day':
//         return (
//           <div className="flex items-center space-x-1">
//             <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
//             <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded-full">Half Day</span>
//           </div>
//         );
//       case 'present-with-permission':
//         return (
//           <div className="flex items-center space-x-1">
//             <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
//             <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">With Permission</span>
//           </div>
//         );
//       default:
//         return (
//           <div className="flex items-center space-x-1">
//             <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
//             <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">Unknown</span>
//           </div>
//         );
//     }
//   };

//   const getPermissionsForRecord = (record) => {
//     // Add comprehensive null checks
//     if (!record || !record.employee || !record.employee._id || !record.date) {
//       return [];
//     }
    
//     return permissions.filter(permission => {
//       if (!permission || !permission.employee || !permission.employee._id || !permission.date) {
//         return false;
//       }
      
//       const recordDate = new Date(record.date).toDateString();
//       const permissionDate = new Date(permission.date).toDateString();
      
//       return (
//         permission.employee._id === record.employee._id &&
//         permissionDate === recordDate
//       );
//     });
//   };

//   const formatTime = (dateString) => {
//     if (!dateString) return '--:--';
//     return new Date(dateString).toLocaleTimeString('en-US', {
//       hour: '2-digit',
//       minute: '2-digit',
//       hour12: false
//     });
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return '--';
//     return new Date(dateString).toLocaleDateString('en-US', {
//       weekday: 'short',
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

//   const formatDuration = (hours) => {
//     if (!hours || hours === 0) return '--';
//     const wholeHours = Math.floor(hours);
//     const minutes = Math.round((hours - wholeHours) * 60);
//     return `${wholeHours}h ${minutes > 0 ? `${minutes}m` : ''}`.trim();
//   };

//   const calculateOverallStats = () => {
//     const totalRecords = attendance.length;
//     const presentCount = attendance.filter(a => a.status === 'present').length;
//     const halfDayCount = attendance.filter(a => a.status === 'half-day').length;
//     const permissionCount = attendance.filter(a => a.status === 'present-with-permission').length;
//     const absentCount = attendance.filter(a => !a.checkIn).length;
//     const workingCount = attendance.filter(a => a.checkIn && !a.checkOut).length;
    
//     const totalWorkingHours = attendance.reduce((sum, record) => sum + (record.workingHours || 0), 0);
//     const averageHours = totalRecords > 0 ? (totalWorkingHours / totalRecords).toFixed(1) : 0;
    
//     const attendanceRate = totalRecords > 0 ? 
//       ((presentCount + halfDayCount * 0.5 + permissionCount) / totalRecords * 100).toFixed(1) : 0;
    
//     return {
//       totalRecords,
//       presentCount,
//       halfDayCount,
//       permissionCount,
//       absentCount,
//       workingCount,
//       totalWorkingHours: totalWorkingHours.toFixed(1),
//       averageHours,
//       attendanceRate
//     };
//   };

//   const filteredAttendance = attendance.filter(record => {
//     if (statusFilter === 'all') return true;
//     if (statusFilter === 'present') return record.status === 'present';
//     if (statusFilter === 'half-day') return record.status === 'half-day';
//     if (statusFilter === 'permission') return record.status === 'present-with-permission';
//     if (statusFilter === 'absent') return !record.checkIn;
//     if (statusFilter === 'working') return record.checkIn && !record.checkOut;
//     return true;
//   });

//   const overallStats = calculateOverallStats();

//   const exportToCSV = () => {
//     const headers = ['Employee', 'Date', 'Check In', 'Check Out', 'Working Hours', 'Status', 'Department'];
//     const csvData = filteredAttendance.map(record => [
//       record.employee?.name || 'N/A',
//       formatDate(record.date),
//       formatTime(record.checkIn),
//       formatTime(record.checkOut),
//       record.workingHours > 0 ? `${record.workingHours}h` : '--',
//       record.status || 'Unknown',
//       record.employee?.department || 'N/A'
//     ]);

//     const csvContent = [
//       headers.join(','),
//       ...csvData.map(row => row.join(','))
//     ].join('\n');

//     const blob = new Blob([csvContent], { type: 'text/csv' });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `attendance-report-${selectedMonth}-${selectedYear}.csv`;
//     a.click();
//     window.URL.revokeObjectURL(url);
//   };

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center h-64">
//         <LoadingSpinner size="lg" />
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Attendance Report</h1>
//           <p className="text-gray-600">Comprehensive attendance overview for all employees</p>
//         </div>
        
//         <Button
//           onClick={exportToCSV}
//           variant="outline"
//           className="flex items-center space-x-2"
//         >
//           <DownloadIcon className="w-4 h-4" />
//           <span>Export CSV</span>
//         </Button>
//       </div>

//       {/* Filters */}
//       <Card>
//         <Card.Header>
//           <Card.Title className="flex items-center">
//             <FilterListIcon className="w-5 h-5 mr-2 text-gray-600" />
//             Filters
//           </Card.Title>
//         </Card.Header>
//         <Card.Content>
//           <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Employee
//               </label>
//               <select
//                 value={selectedEmployee}
//                 onChange={(e) => setSelectedEmployee(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
//               >
//                 <option value="all">All Employees</option>
//                 {employees.map(emp => (
//                   <option key={emp._id} value={emp._id}>
//                     {emp.name} - {emp.department}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Status
//               </label>
//               <select
//                 value={statusFilter}
//                 onChange={(e) => setStatusFilter(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
//               >
//                 <option value="all">All Status</option>
//                 <option value="present">Present</option>
//                 <option value="half-day">Half Day</option>
//                 <option value="permission">With Permission</option>
//                 <option value="absent">Absent</option>
//                 <option value="working">Working Now</option>
//               </select>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Month
//               </label>
//               <select
//                 value={selectedMonth}
//                 onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
//               >
//                 {Array.from({ length: 12 }, (_, i) => (
//                   <option key={i + 1} value={i + 1}>
//                     {new Date(2000, i).toLocaleString('default', { month: 'long' })}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Year
//               </label>
//               <select
//                 value={selectedYear}
//                 onChange={(e) => setSelectedYear(parseInt(e.target.value))}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
//               >
//                 {Array.from({ length: 5 }, (_, i) => {
//                   const year = new Date().getFullYear() - 2 + i;
//                   return <option key={year} value={year}>{year}</option>;
//                 })}
//               </select>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Specific Date
//               </label>
//               <input
//                 type="date"
//                 value={dateFilter}
//                 onChange={(e) => setDateFilter(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
//               />
//             </div>
//           </div>
//         </Card.Content>
//       </Card>

//       {/* Summary Stats */}
//       <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
//         <Card>
//           <div className="text-center p-4">
//             <div className="text-2xl font-bold text-primary-600 mb-1">
//               {overallStats.totalRecords}
//             </div>
//             <p className="text-sm text-gray-600">Total Records</p>
//             <EventIcon className="w-4 h-4 text-primary-600 mx-auto mt-1" />
//           </div>
//         </Card>
        
//         <Card>
//           <div className="text-center p-4">
//             <div className="text-2xl font-bold text-green-600 mb-1">
//               {overallStats.presentCount}
//             </div>
//             <p className="text-sm text-gray-600">Present</p>
//             <PersonIcon className="w-4 h-4 text-green-600 mx-auto mt-1" />
//           </div>
//         </Card>
        
//         <Card>
//           <div className="text-center p-4">
//             <div className="text-2xl font-bold text-orange-600 mb-1">
//               {overallStats.halfDayCount}
//             </div>
//             <p className="text-sm text-gray-600">Half Days</p>
//             <AccessTimeIcon className="w-4 h-4 text-orange-600 mx-auto mt-1" />
//           </div>
//         </Card>

//         <Card>
//           <div className="text-center p-4">
//             <div className="text-2xl font-bold text-blue-600 mb-1">
//               {overallStats.permissionCount}
//             </div>
//             <p className="text-sm text-gray-600">With Permission</p>
//             <ScheduleIcon className="w-4 h-4 text-blue-600 mx-auto mt-1" />
//           </div>
//         </Card>
        
//         <Card>
//           <div className="text-center p-4">
//             <div className="text-2xl font-bold text-red-600 mb-1">
//               {overallStats.absentCount}
//             </div>
//             <p className="text-sm text-gray-600">Absent</p>
//             <PersonIcon className="w-4 h-4 text-red-600 mx-auto mt-1" />
//           </div>
//         </Card>
        
//         <Card>
//           <div className="text-center p-4">
//             <div className="text-2xl font-bold text-yellow-600 mb-1">
//               {overallStats.workingCount}
//             </div>
//             <p className="text-sm text-gray-600">Working Now</p>
//             <AccessTimeIcon className="w-4 h-4 text-yellow-600 mx-auto mt-1" />
//           </div>
//         </Card>

//         <Card>
//           <div className="text-center p-4">
//             <div className="text-2xl font-bold text-purple-600 mb-1">
//               {overallStats.totalWorkingHours}
//             </div>
//             <p className="text-sm text-gray-600">Total Hours</p>
//             <ScheduleIcon className="w-4 h-4 text-purple-600 mx-auto mt-1" />
//           </div>
//         </Card>
        
//         <Card>
//           <div className="text-center p-4">
//             <div className="text-2xl font-bold text-indigo-600 mb-1">
//               {overallStats.attendanceRate}%
//             </div>
//             <p className="text-sm text-gray-600">Attendance Rate</p>
//             <TrendingUpIcon className="w-4 h-4 text-indigo-600 mx-auto mt-1" />
//           </div>
//         </Card>
//       </div>

//       {/* Employee Summary */}
//       <Card>
//         <Card.Header>
//           <Card.Title>
//             Employee Summary - {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
//             {summaryLoading && <LoadingSpinner size="sm" className="ml-2" />}
//           </Card.Title>
//         </Card.Header>
//         <Card.Content>
//           <div className="overflow-hidden border border-gray-200 rounded-lg">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Employee
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Department
//                   </th>
//                   <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Present
//                   </th>
//                   <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Half Days
//                   </th>
//                   <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Permissions
//                   </th>
//                   <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Total Hours
//                   </th>
//                   <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Avg Hours/Day
//                   </th>
//                   <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Attendance Rate
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {summary.map((item) => {
//                   // Add null check for item.employee
//                   if (!item || !item.employee) return null;
                  
//                   const employeePermissions = permissions.filter(p => 
//                     p && p.employee && p.employee._id === item._id
//                   ).length;
//                   const totalDays = item.totalPresent + item.totalHalfDay + employeePermissions;
//                   const effectiveDays = item.totalPresent + (item.totalHalfDay * 0.5) + (employeePermissions * 0.75);
//                   const attendanceRate = totalDays > 0 ? ((effectiveDays / totalDays) * 100).toFixed(1) : 0;
//                   const avgHoursPerDay = item.totalPresent > 0 ? (item.totalWorkingHours / item.totalPresent).toFixed(1) : 0;
                  
//                   return (
//                     <tr key={item._id} className="hover:bg-gray-50">
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         <div className="flex items-center">
//                           <div className="flex-shrink-0 h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
//                             <span className="text-xs font-semibold text-primary-600">
//                               {item.employee?.name?.charAt(0) || 'E'}
//                             </span>
//                           </div>
//                           <div className="ml-3">
//                             <div className="text-sm font-medium text-gray-900">
//                               {item.employee?.name || 'Unknown Employee'}
//                             </div>
//                             <div className="text-xs text-gray-500">
//                               {item.employee?.position || 'N/A'}
//                             </div>
//                           </div>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                         {item.employee?.department || 'N/A'}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
//                         <span className="font-semibold text-green-600">{item.totalPresent || 0}</span>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
//                         <span className="font-semibold text-orange-600">{item.totalHalfDay || 0}</span>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
//                         <span className="font-semibold text-blue-600">{employeePermissions}</span>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
//                         <span className="font-semibold text-purple-600">{formatDuration(item.totalWorkingHours)}</span>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
//                         <span className="font-semibold text-gray-600">{avgHoursPerDay}h</span>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
//                         <span className={`font-semibold ${
//                           attendanceRate >= 90 ? 'text-green-600' :
//                           attendanceRate >= 80 ? 'text-yellow-600' : 'text-red-600'
//                         }`}>
//                           {attendanceRate}%
//                         </span>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>

//             {summary.length === 0 && !summaryLoading && (
//               <div className="text-center py-12">
//                 <div className="text-gray-400 mb-4">
//                   <PersonIcon className="w-16 h-16 mx-auto" />
//                 </div>
//                 <p className="text-gray-500">No attendance summary available for selected period</p>
//               </div>
//             )}
//           </div>
//         </Card.Content>
//       </Card>

//       {/* Detailed Report */}
//       <Card>
//         <Card.Header>
//           <Card.Title>
//             Detailed Attendance Report ({filteredAttendance.length} records)
//             <span className="ml-2 text-sm font-normal text-gray-500">
//               Showing {statusFilter === 'all' ? 'all' : statusFilter} records
//             </span>
//           </Card.Title>
//         </Card.Header>
//         <Card.Content>
//           <div className="overflow-hidden border border-gray-200 rounded-lg">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Employee
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Date & Day
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Check In
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Check Out
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Working Hours
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Status
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Permissions
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {filteredAttendance.map((record) => {
//                   // Add null check for record.employee
//                   if (!record || !record.employee) return null;
                  
//                   const recordPermissions = getPermissionsForRecord(record);
                  
//                   return (
//                     <tr key={record._id} className="hover:bg-gray-50">
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         <div className="flex items-center">
//                           <div className="flex-shrink-0 h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center">
//                             <span className="text-xs font-semibold text-primary-600">
//                               {record.employee?.name?.charAt(0) || 'E'}
//                             </span>
//                           </div>
//                           <div className="ml-3">
//                             <div className="text-sm font-medium text-gray-900">
//                               {record.employee?.name || 'Unknown Employee'}
//                             </div>
//                             <div className="text-xs text-gray-500">
//                               {record.employee?.department || 'N/A'}
//                             </div>
//                           </div>
//                         </div>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         <div className="text-sm text-gray-900">
//                           {formatDate(record.date)}
//                         </div>
//                         <div className="text-xs text-gray-500">
//                           {record.date ? new Date(record.date).toLocaleDateString('en-US', { weekday: 'long' }) : '--'}
//                         </div>
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                         {formatTime(record.checkIn)}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                         {formatTime(record.checkOut)}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         <div className="text-sm font-semibold text-gray-900">
//                           {record.workingHours > 0 ? formatDuration(record.workingHours) : '--'}
//                         </div>
//                         {record.adjustedHours && record.adjustedHours !== record.workingHours && (
//                           <div className="text-xs text-blue-600">
//                             Adj: {formatDuration(record.adjustedHours)}
//                           </div>
//                         )}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         {getStatusBadge(record)}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap">
//                         {recordPermissions.length > 0 ? (
//                           <div className="flex flex-wrap gap-1">
//                             {recordPermissions.slice(0, 2).map(permission => (
//                               <span
//                                 key={permission._id}
//                                 className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
//                                 title={`${permission.permissionType}: ${permission.duration}h - ${permission.reason}`}
//                               >
//                                 {permission.permissionType?.split('-')[0] || 'Permission'}
//                               </span>
//                             ))}
//                             {recordPermissions.length > 2 && (
//                               <span className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
//                                 +{recordPermissions.length - 2}
//                               </span>
//                             )}
//                           </div>
//                         ) : (
//                           <span className="text-xs text-gray-400">--</span>
//                         )}
//                       </td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                         <button
//                           onClick={() => setDetailModal({ isOpen: true, record })}
//                           className="text-primary-600 hover:text-primary-900 flex items-center space-x-1"
//                         >
//                           <VisibilityIcon className="w-4 h-4" />
//                           <span>View</span>
//                         </button>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>

//             {filteredAttendance.length === 0 && (
//               <div className="text-center py-12">
//                 <div className="text-gray-400 mb-4">
//                   <ScheduleIcon className="w-16 h-16 mx-auto" />
//                 </div>
//                 <p className="text-gray-500">No attendance records found for selected filters</p>
//                 <p className="text-sm text-gray-400 mt-2">
//                   Try adjusting your filters or select a different period
//                 </p>
//               </div>
//             )}
//           </div>
//         </Card.Content>
//       </Card>

//       {/* Attendance Detail Modal */}
//       <Modal
//         isOpen={detailModal.isOpen}
//         onClose={() => setDetailModal({ isOpen: false, record: null })}
//         title="Attendance Details"
//         size="lg"
//       >
//         {detailModal.record && (
//           <div className="space-y-6">
//             <div className="flex items-center space-x-4">
//               <div className="flex-shrink-0 h-12 w-12 bg-primary-100 rounded-full flex items-center justify-center">
//                 <span className="text-sm font-semibold text-primary-600">
//                   {detailModal.record.employee?.name?.charAt(0) || 'E'}
//                 </span>
//               </div>
//               <div>
//                 <h4 className="text-lg font-semibold text-gray-900">
//                   {detailModal.record.employee?.name || 'Unknown Employee'}
//                 </h4>
//                 <p className="text-sm text-gray-500">
//                   {detailModal.record.employee?.department || 'N/A'} • {detailModal.record.employee?.position || 'N/A'}
//                 </p>
//               </div>
//             </div>

//             <div className="grid grid-cols-2 gap-6">
//               <div className="space-y-4">
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Date</label>
//                   <p className="text-gray-900 font-medium">{formatDate(detailModal.record.date)}</p>
//                   <p className="text-sm text-gray-500">
//                     {detailModal.record.date ? new Date(detailModal.record.date).toLocaleDateString('en-US', { weekday: 'long' }) : '--'}
//                   </p>
//                 </div>
                
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Check In</label>
//                   <p className="text-gray-900 font-medium">{formatTime(detailModal.record.checkIn)}</p>
//                 </div>
                
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Check Out</label>
//                   <p className="text-gray-900 font-medium">{formatTime(detailModal.record.checkOut)}</p>
//                 </div>
//               </div>

//               <div className="space-y-4">
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Status</label>
//                   <div className="mt-1">{getStatusBadge(detailModal.record)}</div>
//                 </div>
                
//                 <div>
//                   <label className="text-sm font-medium text-gray-500">Working Hours</label>
//                   <p className="text-xl font-semibold text-blue-600">
//                     {detailModal.record.workingHours > 0 ? formatDuration(detailModal.record.workingHours) : 'Not available'}
//                   </p>
//                   {detailModal.record.adjustedHours && detailModal.record.adjustedHours !== detailModal.record.workingHours && (
//                     <p className="text-sm text-blue-500">
//                       Adjusted: {formatDuration(detailModal.record.adjustedHours)}
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Permissions Section */}
//             {(() => {
//               const recordPermissions = getPermissionsForRecord(detailModal.record);
//               return recordPermissions.length > 0 ? (
//                 <div className="pt-4 border-t border-gray-200">
//                   <h5 className="text-sm font-medium text-gray-700 mb-3">Approved Permissions</h5>
//                   <div className="space-y-2">
//                     {recordPermissions.map(permission => (
//                       <div key={permission._id} className="bg-blue-50 p-3 rounded-lg">
//                         <div className="flex justify-between items-start">
//                           <div>
//                             <span className="text-sm font-medium text-blue-800 capitalize">
//                               {permission.permissionType?.replace('-', ' ') || 'Permission'}
//                             </span>
//                             <p className="text-xs text-blue-600 mt-1">{permission.reason || 'No reason provided'}</p>
//                           </div>
//                           <div className="text-right">
//                             <span className="text-sm font-semibold text-blue-800">
//                               {formatDuration(permission.duration)}
//                             </span>
//                             <p className="text-xs text-blue-600">
//                               {formatTime(permission.startTime)} - {formatTime(permission.endTime)}
//                             </p>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               ) : null;
//             })()}

//             {/* Time Breakdown */}
//             {detailModal.record.checkIn && detailModal.record.checkOut && (
//               <div className="pt-4 border-t border-gray-200">
//                 <h5 className="text-sm font-medium text-gray-700 mb-3">Time Breakdown</h5>
//                 <div className="bg-gray-50 p-4 rounded-lg">
//                   <div className="grid grid-cols-2 gap-4 text-sm">
//                     <div className="flex justify-between">
//                       <span className="text-gray-600">Start Time:</span>
//                       <span className="font-medium text-gray-900">{formatTime(detailModal.record.checkIn)}</span>
//                     </div>
//                     <div className="flex justify-between">
//                       <span className="text-gray-600">End Time:</span>
//                       <span className="font-medium text-gray-900">{formatTime(detailModal.record.checkOut)}</span>
//                     </div>
//                     <div className="flex justify-between col-span-2">
//                       <span className="text-gray-600">Total Duration:</span>
//                       <span className="font-medium text-blue-600">{formatDuration(detailModal.record.workingHours)}</span>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
//       </Modal>
//     </div>
//   );
// };

// export default AttendanceReport;.

