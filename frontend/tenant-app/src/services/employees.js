import api from './api';

export const employeeService = {
  getEmployees: (params = {}) => api.get('/employees', { params }),
  getEmployee: (id) => api.get(`/employees/${id}`),
  createEmployee: (data) => api.post('/employees', data),
  updateEmployee: (id, data) => api.put(`/employees/${id}`, data),
  deleteEmployee: (id) => api.delete(`/employees/${id}`),

   // NEW: Get employees with user relationships for assignment
  getEmployeesForAssignment: () => api.get('/employees', { 
    params: { 
      fields: '_id,name,email,position,department,user',
      isActive: true 
    } 
  }),
};