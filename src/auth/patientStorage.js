export const PATIENT_SESSION_KEY = 'vikash-patient-session';

export function setPatientSession(session) {
	sessionStorage.setItem(PATIENT_SESSION_KEY, JSON.stringify(session));
}

export function getPatientSession() {
	const session = sessionStorage.getItem(PATIENT_SESSION_KEY);
	return session ? JSON.parse(session) : null;
}

export function clearPatientSession() {
	sessionStorage.removeItem(PATIENT_SESSION_KEY);
}
