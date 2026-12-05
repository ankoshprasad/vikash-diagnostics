import axios from 'axios';

export const API_BASE_URL = (process.env.REACT_APP_API_BASE_URL || 'http://localhost').replace(/\/+$/, '');

const api = axios.create({
	baseURL: API_BASE_URL,
	timeout: 10000,
	headers: { 'Content-Type': 'application/json' }
});

export function registerPatient(values) {
	return api.post('/authentication/items/register', values);
}

export function loginPatient(values) {
	return api.post('/authentication/items/login', values);
}

export function logoutPatient(token) {
	return api.post('/authentication/items/logout', null, {
		headers: { Authorization: `Bearer ${token}` }
	});
}

export function updatePatientSmsConsent(smsOptIn, token) {
	return api.post('/authentication/items/sms-consent', { smsOptIn }, {
		headers: { Authorization: `Bearer ${token}` }
	});
}

export function submitAppointment(values, token) {
	return api.post('/treatment/items/appointments', values, {
		headers: { Authorization: `Bearer ${token}` }
	});
}
