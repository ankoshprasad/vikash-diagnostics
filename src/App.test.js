import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Home from './portal/home/Home';
import Register from './auth/register/Register';
import PatientLogin from './auth/PatientLogin';
import Appointment from './portal/appointment/Appointment';
import PatientProtectedRoute from './util/PatientProtectedRoute';
import AdminDashboard from './portal/admin/AdminDashboard';
import AdminProtectedRoute from './util/AdminProtectedRoute';
import { setAdminSession } from './auth/adminStorage';
import AdminLogin from './auth/login/Login';

jest.mock('./service/patientApi', () => ({
  registerPatient: jest.fn(),
  loginPatient: jest.fn(),
  submitAppointment: jest.fn(),
  logoutPatient: jest.fn()
}));

import { registerPatient, loginPatient, submitAppointment } from './service/patientApi';

jest.mock('./service/adminApi', () => ({
  loginAdmin: jest.fn(),
  verifyAdminSession: jest.fn(),
  getAdminDashboard: jest.fn(),
  uploadTestReport: jest.fn(),
  retrySmsReport: jest.fn(),
  downloadTestReport: jest.fn(),
  logoutAdmin: jest.fn()
}));

import { loginAdmin, verifyAdminSession, getAdminDashboard, uploadTestReport } from './service/adminApi';

let adminDashboardData;

beforeEach(() => {
  jest.clearAllMocks();
  sessionStorage.clear();
  registerPatient.mockResolvedValue({ data: { message: 'Registration successful.' } });
  loginPatient.mockResolvedValue({
    data: {
      token: 'test-token',
      patient: { id: 1, name: 'Asha Patient', mobile: '9876543210' }
    }
  });
  submitAppointment.mockResolvedValue({
    data: {
      appointment: {
        reference: 'VD-0000001',
        tests: [{ id: 'vitamin-b12', name: 'Vitamin B12' }],
        date: '2026-12-04',
        time: '9:00 AM'
      }
    }
  });
  adminDashboardData = {
    admin: { id: 1, username: 'admin' },
    patients: [{
      id: 1,
      name: 'Asha Patient',
      mobile: '9876543210',
      dob: '1990-01-01',
      gender: 'Female',
      address: '12 Green Road',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
      created_at: '2026-12-03 10:00:00'
    }],
    appointments: [{
      id: 25,
      patientId: 1,
      patient: {
        id: 1,
        name: 'Asha Patient',
        mobile: '9876543210',
        address: '12 Green Road',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001'
      },
      tests: [{ id: 'vitamin-b12', name: 'Vitamin B12' }],
      date: '2026-12-04',
      time: '9:00 AM',
      notes: '',
      status: 'pending',
      reportAvailable: false,
      report_original_name: null,
      report_uploaded_at: null
    }]
  };
  verifyAdminSession.mockResolvedValue({ data: { admin: adminDashboardData.admin } });
  getAdminDashboard.mockImplementation(async () => ({ data: JSON.parse(JSON.stringify(adminDashboardData)) }));
  uploadTestReport.mockImplementation(async () => {
    adminDashboardData.appointments[0].status = 'report_ready';
    adminDashboardData.appointments[0].reportAvailable = true;
    adminDashboardData.appointments[0].report_original_name = 'b12-result.pdf';
    adminDashboardData.appointments[0].report_uploaded_at = '2026-12-03 11:00:00';
    return { data: { message: 'Test report uploaded.' } };
  });
});

test('shows diagnostic information and registration links on the home page', () => {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
  expect(screen.getByRole('heading', { name: /answers that help you feel your best/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /create account/i })).toHaveAttribute('href', '/register');
  expect(screen.getAllByRole('link', { name: /admin portal/i }).every(link => link.getAttribute('href') === '/auth/login')).toBe(true);
  expect(screen.getByRole('heading', { name: /start with what matters/i })).toBeInTheDocument();
});

test('mobile navigation toggle exposes all menu links and closes after navigation', () => {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );

  const toggle = screen.getByRole('button', { name: /open navigation menu/i });
  const navigation = screen.getByRole('navigation', { name: /main navigation/i });

  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  userEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(navigation).toHaveClass('is-open');
  expect(within(navigation).getByRole('link', { name: 'Our tests' })).toBeInTheDocument();
  expect(within(navigation).getByRole('link', { name: 'About us' })).toBeInTheDocument();
  expect(within(navigation).getByRole('link', { name: 'Log in' })).toBeInTheDocument();
  expect(within(navigation).getByRole('link', { name: 'Admin portal' })).toBeInTheDocument();
  expect(within(navigation).getByRole('link', { name: 'Create account' })).toBeInTheDocument();

  userEvent.click(within(navigation).getByRole('link', { name: 'Our tests' }));
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('shows accessible feedback when administrator credentials are rejected', async () => {
  loginAdmin.mockRejectedValue({ response: { status: 401 } });
  render(
    <MemoryRouter initialEntries={['/auth/login']}>
      <Routes>
        <Route path="/auth/login" element={<AdminLogin />} />
      </Routes>
    </MemoryRouter>
  );

  userEvent.type(screen.getByLabelText(/username/i), 'clinic-admin');
  userEvent.type(screen.getByLabelText(/password/i), 'incorrect-password');
  userEvent.click(screen.getByRole('button', { name: /sign in to dashboard/i }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Username or password is incorrect.');
  expect(loginAdmin).toHaveBeenCalledWith({
    username: 'clinic-admin',
    password: 'incorrect-password'
  });
});

test('registers a patient, logs in, and submits a blood test appointment', async () => {
  render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<PatientLogin />} />
        <Route path="/appointments" element={<PatientProtectedRoute><Appointment /></PatientProtectedRoute>} />
      </Routes>
    </MemoryRouter>
  );

  userEvent.type(screen.getByLabelText(/full name/i), 'Asha Patient');
  userEvent.type(screen.getByLabelText(/mobile number/i), '9876543210');
  fireEvent.change(screen.getByLabelText(/date of birth/i), { target: { value: '1990-01-01' } });
  fireEvent.change(screen.getByLabelText(/gender/i), { target: { value: 'Female' } });
  userEvent.type(screen.getByLabelText(/^address/i), '12 Green Road');
  userEvent.type(screen.getByLabelText(/^state/i), 'Maharashtra');
  userEvent.type(screen.getByLabelText(/^city/i), 'Pune');
  userEvent.type(screen.getByLabelText(/pin code/i), '411001');
  userEvent.type(screen.getByLabelText(/create password/i), 'patient123');
  userEvent.type(screen.getByLabelText(/confirm password/i), 'patient123');
  userEvent.click(screen.getByRole('button', { name: /create patient account/i }));

  expect(await screen.findByText(/your account is ready/i)).toBeInTheDocument();
  userEvent.type(screen.getByLabelText(/mobile number/i), '9876543210');
  userEvent.type(screen.getByLabelText(/^password/i), 'patient123');
  userEvent.click(screen.getByRole('button', { name: /log in and book/i }));

  expect(await screen.findByRole('heading', { name: /book an appointment/i })).toBeInTheDocument();
  userEvent.click(screen.getByRole('checkbox', { name: /vitamin b12/i }));
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  fireEvent.change(screen.getByLabelText(/appointment date/i), { target: { value: date.toISOString().slice(0, 10) } });
  fireEvent.change(screen.getByLabelText(/available time/i), { target: { value: '9:00 AM' } });
  userEvent.click(screen.getByRole('button', { name: /request appointment/i }));

  await waitFor(() => expect(screen.getByText(/appointment request received/i)).toBeInTheDocument());
  expect(registerPatient).toHaveBeenCalledWith(expect.objectContaining({
    name: 'Asha Patient',
    mobile: '9876543210',
    password: 'patient123'
  }));
  expect(loginPatient).toHaveBeenCalledWith({ mobile: '9876543210', password: 'patient123' });
  expect(submitAppointment).toHaveBeenCalledWith(expect.objectContaining({
    tests: ['vitamin-b12'],
    time: '9:00 AM'
  }), 'test-token');
  expect(screen.getByText(/vitamin b12/i)).toBeInTheDocument();
});

test('generates and uploads a PDF report using selected appointment test readings', async () => {
  setAdminSession({ token: 'admin-test-token', admin: adminDashboardData.admin });
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/auth/login" element={<div>Admin login required</div>} />
        <Route path="/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByRole('heading', { name: /admin dashboard/i })).toBeInTheDocument();
  userEvent.click(await screen.findByRole('button', { name: /asha patient/i }));
  userEvent.type(screen.getByLabelText(/result \/ reading/i), '310');
  userEvent.type(screen.getByLabelText(/^unit$/i), 'pg/mL');
  userEvent.type(screen.getByLabelText(/reference range/i), '200-900');
  fireEvent.change(screen.getByLabelText(/interpretation/i), { target: { value: 'Within reference range' } });
  userEvent.click(screen.getByRole('button', { name: /generate & upload pdf/i }));

  await waitFor(() => expect(uploadTestReport).toHaveBeenCalled());
  expect(await screen.findByText('b12-result.pdf')).toBeInTheDocument();
  expect(uploadTestReport).toHaveBeenCalledWith(25, expect.objectContaining({
    name: 'VD-0000025-report.pdf',
    type: 'application/pdf'
  }), 'admin-test-token');
  expect(await screen.findByText(/report generated and uploaded successfully/i)).toBeInTheDocument();
  expect(getAdminDashboard).toHaveBeenCalledTimes(2);
});

test('redirects unauthenticated visits to the admin login', async () => {
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/auth/login" element={<div>Admin login required</div>} />
        <Route path="/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
      </Routes>
    </MemoryRouter>
  );
  expect(await screen.findByText('Admin login required')).toBeInTheDocument();
  expect(verifyAdminSession).not.toHaveBeenCalled();
});
