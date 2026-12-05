export const ADMIN_SESSION_KEY = 'vikash-admin-session';

export function setAdminSession(session) {
	sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
}

export function getAdminSession() {
	const value = sessionStorage.getItem(ADMIN_SESSION_KEY);
	if (!value) return null;
	try {
		return JSON.parse(value);
	} catch {
		clearAdminSession();
		return null;
	}
}

export function clearAdminSession() {
	sessionStorage.removeItem(ADMIN_SESSION_KEY);
}
