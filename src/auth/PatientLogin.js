import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import './patient-forms.css';
import { loginPatient } from '../service/patientApi';
import { setPatientSession } from './patientStorage';

const PatientLogin = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const formik = useFormik({
		initialValues: { mobile: '', password: '' },
		validate: values => {
			const errors = {};
			if (!/^[6-9]\d{9}$/.test(values.mobile)) errors.mobile = 'Enter your 10-digit registered mobile number.';
			if (!values.password) errors.password = 'Please enter your password.';
			return errors;
		},
		onSubmit: async values => {
			try {
				const response = await loginPatient(values);
				const patient = {
					...response.data.patient,
					smsOptIn: Number(response.data.patient.smsOptIn) === 1
				};
				setPatientSession({ token: response.data.token, patient });
				navigate(location.state?.from || '/appointments', { replace: true });
			} catch (error) {
				formik.setStatus(error.response?.data?.message || 'We could not reach the sign-in service. Please try again.');
			}
		}
	});
	const errorClass = name => formik.touched[name] && formik.errors[name] ? 'is-invalid' : '';

	return (
		<div className="patient-page patient-login-page">
			<header className="patient-header">
				<Link className="brand" to="/"><span className="brand-mark">V</span><span>Vikash <strong>Diagnostics</strong><small>CARE IN EVERY RESULT</small></span></Link>
				<div className="patient-header-link"><Link to="/">← Back to home</Link></div>
			</header>
			<main className="login-layout">
				<div className="login-welcome"><div className="eyebrow">WELCOME BACK</div><h1>Your next step starts here.</h1><p>Log in to book a blood test appointment with Vikash Diagnostics.</p><div className="login-decoration" aria-hidden="true"><span>✳</span><span>♡</span><span>+</span></div></div>
				<section className="patient-form-card login-card">
					<div className="eyebrow">PATIENT PORTAL</div><h2>Log in to your account</h2><p className="form-intro">Use the mobile number and password you registered with.</p>
					{location.state?.registered && <div className="patient-success" role="status">Your account is ready. Log in to book an appointment.</div>}
					{location.state?.logoutMessage && <div className="patient-alert" role="alert">{location.state.logoutMessage}</div>}
					{formik.status && <div className="patient-alert" role="alert">{formik.status}</div>}
					<form onSubmit={formik.handleSubmit} noValidate>
						<div className="patient-field"><label htmlFor="mobile">Mobile number</label><input id="mobile" name="mobile" type="tel" className={`form-control ${errorClass('mobile')}`} placeholder="10-digit mobile number" autoComplete="tel" inputMode="numeric" value={formik.values.mobile} onChange={formik.handleChange} onBlur={formik.handleBlur} />{formik.touched.mobile && formik.errors.mobile && <span className="patient-error">{formik.errors.mobile}</span>}</div>
						<div className="patient-field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" className={`form-control ${errorClass('password')}`} placeholder="Your password" autoComplete="current-password" value={formik.values.password} onChange={formik.handleChange} onBlur={formik.handleBlur} />{formik.touched.password && formik.errors.password && <span className="patient-error">{formik.errors.password}</span>}</div>
						<button className="button button-primary patient-submit" type="submit" disabled={formik.isSubmitting}>{formik.isSubmitting ? 'Signing in…' : <>Log in and book <span aria-hidden="true">→</span></>}</button>
					</form>
					<div className="form-footnote">New to Vikash Diagnostics? <Link to="/register">Create an account</Link></div>
					<p className="demo-notice">Your sign-in is protected by a secure session token.</p>
				</section>
			</main>
			<footer className="patient-page-footer"><Link to="/">← Back to Vikash Diagnostics</Link><span>© {new Date().getFullYear()} Vikash Diagnostics</span></footer>
		</div>
	);
};

export default PatientLogin;
