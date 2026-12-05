import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { getAdminSession, setAdminSession, clearAdminSession } from '../auth/adminStorage';
import { verifyAdminSession } from '../service/adminApi';
import '../portal/admin/admin.css';

const AdminProtectedRoute = ({ children }) => {
	const location = useLocation();
	const session = getAdminSession();
	const [authorized, setAuthorized] = useState(false);
	const [error, setError] = useState('');
	const [attempt, setAttempt] = useState(0);

	useEffect(() => {
		if (!session?.token) return undefined;
		let active = true;
		setError('');
		verifyAdminSession(session.token).then(response => {
			if (active) {
				setAdminSession({ token: session.token, admin: response.data.admin });
				setAuthorized(true);
			}
		}).catch(requestError => {
			if (!active) return;
			if (requestError.response?.status === 401) {
				clearAdminSession();
				setAuthorized(false);
			} else {
				setError(requestError.response?.data?.message || 'Could not verify the admin session. Check the API connection and retry.');
			}
		});
		return () => { active = false; };
	}, [session?.token, attempt]);

	if (!session?.token) {
		return <Navigate to="/auth/login" replace state={{ from: location.pathname }} />;
	}
	if (error) {
		return (
			<div className="admin-guard-error">
				<div className="admin-eyebrow">ADMIN ACCESS</div>
				<h1>Could not verify your session</h1>
				<p role="alert">{error}</p>
				<button className="admin-button admin-button-primary" type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button>
				<Link to="/auth/login">Return to admin login</Link>
			</div>
		);
	}
	if (!authorized) {
		if (!getAdminSession()) {
			return <Navigate to="/auth/login" replace state={{ from: location.pathname, adminMessage: 'Your admin session expired. Please sign in again.' }} />;
		}
		return <div className="admin-guard-loading" role="status">Verifying admin access…</div>;
	}
	return children;
};

export default AdminProtectedRoute;
