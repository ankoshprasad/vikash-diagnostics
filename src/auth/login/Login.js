import React from 'react';
import { useFormik } from 'formik';
import { loginAdmin } from '../../service/adminApi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { setAdminSession } from '../adminStorage';
import './login.css';

const Login = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const formik = useFormik({
		initialValues: { username: '', password: '' },
		validate: values => {
			const errors = {};
			if (!values.username.trim()) errors.username = 'Enter your username.';
			if (!values.password) errors.password = 'Enter your password.';
			return errors;
		},
		onSubmit: async values => {
			formik.setStatus('');
			try {
				const response = await loginAdmin({
					username: values.username.trim(),
					password: values.password
				});
				if (response.data.admin.username !== values.username.trim()) {
					formik.setStatus('Username or password is incorrect.');
					return;
				}
				localStorage.clear();
				localStorage.setItem('user-token', response.data.admin.id);
				setAdminSession({ token: response.data.token, admin: response.data.admin });
				navigate(location.state?.from || '/admin', { replace: true });
			} catch (error) {
				formik.setStatus(error.response?.status === 401
					? 'Username or password is incorrect.'
					: 'We could not sign you in. Please check the connection and try again.');
			}
		}
	});

	return (
		<div className="admin-login-page">
			<header className="admin-login-header">
				<Link className="admin-login-brand" to="/">
					<span className="admin-login-brand-mark" aria-hidden="true">V</span>
					<span>Vikash <strong>Diagnostics</strong><small>CARE IN EVERY RESULT</small></span>
				</Link>
				<Link className="admin-login-home-link" to="/">Back to clinic home <span aria-hidden="true">↗</span></Link>
			</header>

			<main className="admin-login-layout">
				<section className="admin-login-story" aria-labelledby="admin-login-story-title">
					<div className="admin-login-eyebrow"><span aria-hidden="true">✦</span> ADMINISTRATOR ACCESS</div>
					<h1 id="admin-login-story-title">Care operations,<br />with clarity.</h1>
					<p>A secure workspace to coordinate patient registrations, appointments, and diagnostic reports.</p>
					<div className="admin-login-preview" aria-hidden="true">
						<div className="admin-preview-top"><span className="admin-preview-dot" /><span>Clinic overview</span><span className="admin-preview-menu">•••</span></div>
						<div className="admin-preview-content">
							<div className="admin-preview-icon">✓</div>
							<div><strong>Patient care, in one place</strong><small>Appointments · Results · Records</small></div>
						</div>
						<div className="admin-preview-bars"><span /><span /><span /><span /><span /><span /><span /></div>
					</div>
					<div className="admin-login-trust"><span aria-hidden="true">✓</span> Private access for authorized clinic staff</div>
					<div className="admin-login-orbit admin-login-orbit-one" />
					<div className="admin-login-orbit admin-login-orbit-two" />
				</section>

				<section className="admin-login-card" aria-labelledby="admin-login-title">
					<div className="admin-login-lock" aria-hidden="true">
						<svg viewBox="0 0 24 24" fill="none">
							<path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10M6.5 10h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5v-7A1.5 1.5 0 0 1 6.5 10Z" />
							<path d="M12 14v2" />
						</svg>
					</div>
					<div className="admin-login-eyebrow">SECURE SIGN IN</div>
					<h2 id="admin-login-title">Welcome back</h2>
					<p className="admin-login-intro">Sign in with your administrator credentials to continue.</p>

					{location.state?.adminMessage && <div className="admin-login-notice" role="status">{location.state.adminMessage}</div>}
					{formik.status && <div className="admin-login-error" role="alert">{formik.status}</div>}

					<form className="admin-login-form" onSubmit={formik.handleSubmit} noValidate>
						<div className="admin-login-field">
							<label htmlFor="username">Username</label>
							<input
								id="username"
								name="username"
								type="text"
								autoComplete="username"
								autoCapitalize="none"
								spellCheck="false"
								placeholder="Your admin username"
								value={formik.values.username}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								aria-invalid={Boolean(formik.touched.username && formik.errors.username)}
								aria-describedby={formik.touched.username && formik.errors.username ? 'username-error' : undefined}
							/>
							{formik.touched.username && formik.errors.username && <small id="username-error" className="admin-login-field-error">{formik.errors.username}</small>}
						</div>
						<div className="admin-login-field">
							<label htmlFor="password">Password</label>
							<input
								id="password"
								name="password"
								type="password"
								autoComplete="current-password"
								placeholder="Enter your password"
								value={formik.values.password}
								onChange={formik.handleChange}
								onBlur={formik.handleBlur}
								aria-invalid={Boolean(formik.touched.password && formik.errors.password)}
								aria-describedby={formik.touched.password && formik.errors.password ? 'password-error' : undefined}
							/>
							{formik.touched.password && formik.errors.password && <small id="password-error" className="admin-login-field-error">{formik.errors.password}</small>}
						</div>
						<button className="admin-login-submit" type="submit" disabled={formik.isSubmitting}>
							{formik.isSubmitting ? 'Signing in…' : 'Sign in to dashboard'}
							{!formik.isSubmitting && <span aria-hidden="true">→</span>}
						</button>
					</form>

					<div className="admin-login-card-footer">
						<span className="admin-login-footer-check" aria-hidden="true">✓</span>
						Your session is protected and only available to authorized staff.
					</div>
				</section>
			</main>
			<footer className="admin-login-footer">
				<span>© {new Date().getFullYear()} Vikash Diagnostics</span>
				<span>Care in every result</span>
			</footer>
		</div>
	);
};

export default Login;
