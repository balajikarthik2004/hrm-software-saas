import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import { employeeService } from '../../services/auth';

// Import Material-UI icons
import KeyIcon from '@mui/icons-material/Key';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';

// Import the EmployeePassword component
import EmployeePassword from './EmployeePasswordManagement';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ 
    isOpen: false, 
    employee: null 
  });
  const [passwordModal, setPasswordModal] = useState({ 
    isOpen: false, 
    employee: null 
  });
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const data = await employeeService.getAll();
      setEmployees(data);
    } catch (err) {
      console.error('Error fetching employees:', err);
      const msg = err.response?.data?.message || 'Failed to load employees.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (employee) => {
    setDeleteModal({ 
      isOpen: true, 
      employee 
    });
    setError('');
    setSuccessMessage('');
  };

  const closeDeleteModal = () => {
    setDeleteModal({ 
      isOpen: false, 
      employee: null 
    });
  };

  const openPasswordModal = (employee) => {
    console.log('Opening password modal for:', employee.name);
    setPasswordModal({ 
      isOpen: true, 
      employee 
    });
    setError('');
    setSuccessMessage('');
  };

  const closePasswordModal = () => {
    console.log('Closing password modal');
    setPasswordModal({ 
      isOpen: false, 
      employee: null 
    });
  };

  const handleDelete = async () => {
    if (!deleteModal.employee?._id) return;

    setDeleting(true);
    setError('');

    try {
      const employeeId = deleteModal.employee._id;
      await employeeService.delete(employeeId);

      // Update local state
      setEmployees(prev => prev.filter(emp => emp._id !== employeeId));
      
      // Close modal and show success
      closeDeleteModal();
      setSuccessMessage(`Employee "${deleteModal.employee.name}" has been successfully deleted.`);
      
      // Auto hide success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      console.error('Delete failed:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to delete employee.';
      setError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const handlePasswordSuccess = (message) => {
    console.log('Password operation successful:', message);
    setSuccessMessage(message);
    closePasswordModal();
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const getStatusBadge = (isActive) => (
    <span className={`px-2.5 py-1.5 text-xs font-medium rounded-full ${
      isActive 
        ? 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900 dark:text-green-200 dark:border-green-700' 
        : 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900 dark:text-red-200 dark:border-red-700'
    }`}>
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );

  const getDepartmentColor = (department) => {
    const colors = {
      'Engineering': 'bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-900 dark:text-blue-200 dark:border-blue-700',
      'Human Resources': 'bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-900 dark:text-purple-200 dark:border-purple-700',
      'Marketing': 'bg-pink-100 text-pink-800 border border-pink-200 dark:bg-pink-900 dark:text-pink-200 dark:border-pink-700',
      'Sales': 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900 dark:text-green-200 dark:border-green-700',
      'Finance': 'bg-yellow-100 text-yellow-800 border border-yellow-200 dark:bg-yellow-900 dark:text-yellow-200 dark:border-yellow-700',
      'Operations': 'bg-indigo-100 text-indigo-800 border border-indigo-200 dark:bg-indigo-900 dark:text-indigo-200 dark:border-indigo-700',
      'Customer Support': 'bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-900 dark:text-orange-200 dark:border-orange-700',
      'Design': 'bg-cyan-100 text-cyan-800 border border-cyan-200 dark:bg-cyan-900 dark:text-cyan-200 dark:border-cyan-700',
      'Product': 'bg-lime-100 text-lime-800 border border-lime-200 dark:bg-lime-900 dark:text-lime-200 dark:border-lime-700'
    };
    return colors[department] || 'bg-gray-100 text-gray-800 border border-gray-200';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-600">Loading employee data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Employee Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your team members • {employees.length} {employees.length === 1 ? 'employee' : 'employees'} total
          </p>
        </div>
        <Button 
          onClick={() => navigate('/employees/add')}
          className="whitespace-nowrap"
        >
          <AddIcon className="w-4 h-4 mr-2" />
          Add Employee
        </Button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
          <svg className="w-5 h-5 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <p className="text-green-700 text-sm font-medium">{successMessage}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
          <svg className="w-5 h-5 text-red-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <p className="text-red-700 text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Employees Table */}
      <Card>
        <Card.Header className="border-b border-gray-200 dark:border-gray-700 pb-4">
          <div className="flex items-center justify-between">
            <Card.Title className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              All Employees
            </Card.Title>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full border border-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700">
                {employees.length} {employees.length === 1 ? 'record' : 'records'}
              </span>
            </div>
          </div>
        </Card.Header>
        <Card.Content className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Position
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-900 dark:divide-gray-700">
                {employees.map((employee) => (
                  <tr 
                    key={employee._id} 
                    className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center shadow-sm">
                          <span className="text-sm font-semibold text-white">
                            {employee.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-primary-600 dark:group-hover:text-primary-300">
                            {employee.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                            {employee.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDepartmentColor(employee.department)}`}>
                        {employee.department}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {employee.position}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(employee.isActive)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {/* View Button */}
                        <button
                          onClick={() => navigate(`/employees/${employee._id}`)}
                          className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors duration-200 cursor-pointer dark:text-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                          title="View employee details cursor-pointer"
                        >
                          <VisibilityIcon className="w-3 h-3 mr-1" />
                          View
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => navigate(`/employees/edit/${employee._id}`)}
                          className="inline-flex items-center px-3 py-1.5 border border-yellow-300 shadow-sm text-xs font-medium rounded-md text-yellow-700 bg-yellow-50 hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition-colors duration-200 cursor-pointer dark:text-yellow-300 dark:bg-transparent dark:hover:bg-yellow-700"
                          title="Edit employee information"
                        >
                          <EditIcon className="w-3 h-3 mr-1" />
                          Edit
                        </button>

                        {/* Password Management Button */}
                        <button
                          onClick={() => openPasswordModal(employee)}
                          disabled={!employee.isActive}
                          className={`inline-flex items-center px-3 py-1.5 border shadow-sm text-xs font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 cursor-pointer ${
                            employee.isActive 
                              ? 'border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 focus:ring-blue-500 dark:text-blue-200 dark:bg-transparent dark:hover:bg-blue-800' 
                              : 'border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed dark:border-gray-600 dark:bg-gray-800 dark:text-gray-500'
                          }`}
                          title={employee.isActive ? "Manage password" : "Employee is inactive"}
                        >
                          <KeyIcon className="w-3 h-3 mr-1" />
                          Password
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => openDeleteModal(employee)}
                          disabled={!employee.isActive}
                          className={`inline-flex items-center px-3 py-1.5 border shadow-sm text-xs font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 cursor-pointer ${
                            employee.isActive 
                              ? 'border-red-300 text-red-700 bg-red-50 hover:bg-red-100 focus:ring-red-500 dark:text-red-200 dark:bg-transparent dark:hover:bg-red-800' 
                              : 'border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed dark:border-gray-600 dark:bg-gray-800 dark:text-gray-500'
                          }`}
                          title={employee.isActive ? "Delete employee" : "Employee is already inactive"}
                        >
                          <DeleteIcon className="w-3 h-3 mr-1 " />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {employees.length === 0 && (
              <div className="text-center py-16">
                  <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                    <PersonIcon className="w-12 h-12 text-gray-400 dark:text-gray-300" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No employees found</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  Get started by adding your first team member to the system.
                </p>
                <Button 
                  onClick={() => navigate('/employees/add')}
                  size="lg"
                >
                  <AddIcon className="w-4 h-4 mr-2" />
                  Add First Employee
                </Button>
              </div>
            )}
          </div>
        </Card.Content>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        title="Confirm Employee Deletion"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Delete Employee</h3>
              <p className="text-sm text-gray-500">
                This action cannot be undone.
              </p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-700">
              Are you sure you want to delete <strong className="font-semibold">{deleteModal.employee?.name}</strong>?
            </p>
            <p className="text-xs text-red-600 mt-1">
              The employee will be marked as inactive and their account will be deactivated.
              This action is reversible by an administrator.
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-2">
            <Button
              variant="secondary"
              onClick={closeDeleteModal}
              disabled={deleting}
              className="min-w-20"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleting}
              className="min-w-32"
            >
              {deleting ? 'Deleting...' : 'Delete Employee'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Password Management Modal - Using the same Modal component */}
      <Modal
        isOpen={passwordModal.isOpen}
        onClose={closePasswordModal}
        title={`Manage Password - ${passwordModal.employee?.name || 'Employee'}`}
        size="lg"
      >
        {passwordModal.employee && (
          <EmployeePassword 
            employee={passwordModal.employee}
            onClose={closePasswordModal}
            onSuccess={handlePasswordSuccess}
          />
        )}
      </Modal>
    </div>
  );
};

export default EmployeeList;