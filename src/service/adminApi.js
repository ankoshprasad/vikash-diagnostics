import axios from 'axios';
import { API_BASE_URL } from './patientApi';

const api = axios.create({
	baseURL: API_BASE_URL,
	timeout: 30000
});

const withAdminToken = token => ({
	headers: { Authorization: `Bearer ${token}` }
});

export function loginAdmin(credentials) {
	return api.post('/authentication/items/admin-login', credentials);
}

export function verifyAdminSession(token) {
	return api.get('/authentication/items/admin-me', withAdminToken(token));
}

export function logoutAdmin(token) {
	return api.post('/authentication/items/admin-logout', null, withAdminToken(token));
}

export function getAdminDashboard(token) {
	return api.get('/treatment/items/admin-dashboard', withAdminToken(token));
}

export function uploadTestReport(appointmentId, file, token) {
	const formData = new FormData();
	formData.append('appointmentId', appointmentId);
	formData.append('report', file);
	return api.post('/treatment/items/admin-report-upload', formData, {
		headers: { Authorization: `Bearer ${token}` }
	});
}

export function retrySmsReport(appointmentId, token) {
	return api.post('/treatment/items/admin-sms-retry', { appointmentId }, withAdminToken(token));
}

export async function downloadTestReport(appointmentId, token) {
	const response = await api.get('/treatment/items/admin-report', {
		...withAdminToken(token),
		params: { id: appointmentId },
		responseType: 'blob'
	});
	const disposition = response.headers['content-disposition'] || '';
	const fileName = disposition.match(/filename="([^"]+)"/i)?.[1] || `test-report-${appointmentId}`;
	const url = URL.createObjectURL(response.data);
	const link = document.createElement('a');
	link.href = url;
	link.download = fileName;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
