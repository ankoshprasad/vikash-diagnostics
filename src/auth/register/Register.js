import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import '../patient-forms.css';
import { registerPatient } from '../../service/patientApi';

const initialValues = {
	name: '',
	mobile: '',
	dob: '',
	gender: '',
	address: '',
	state: '',
	city: '',
	pincode: '',
	smsOptIn: false,
	password: '',
	confirmPassword: ''
};

const getToday = () => {
	const date = new Date();
	date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
	return date.toISOString().slice(0, 10);
};

const validateRegistration = values => {
	const errors = {};
	if (!values.name.trim()) errors.name = 'Please enter your full name.';
	if (!/^[6-9]\d{9}$/.test(values.mobile)) errors.mobile = 'Enter a valid 10-digit mobile number.';
	if (!values.dob) errors.dob = 'Please enter your date of birth.';
	else if (values.dob > getToday()) errors.dob = 'Date of birth cannot be in the future.';
	if (!values.gender) errors.gender = 'Please select your gender.';
	if (!values.address.trim()) errors.address = 'Please enter your address.';
	if (!values.state.trim()) errors.state = 'Please enter your state.';
	if (!values.city.trim()) errors.city = 'Please enter your city.';
	if (!/^\d{6}$/.test(values.pincode)) errors.pincode = 'Enter a valid 6-digit PIN code.';
	if (values.password.length < 8 || values.password.length > 72) errors.password = 'Use a password between 8 and 72 characters.';
	if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.';
	return errors;
};

const Register = () => {
	const navigate = useNavigate();
	const formik = useFormik({
		initialValues,
		validate: validateRegistration,
		onSubmit: async values => {
			try {
				const { confirmPassword, ...patient } = values;
				await registerPatient(patient);
				navigate('/login', { state: { registered: true } });
			} catch (error) {
				const message = error.response?.data?.message || 'We could not complete registration. Please try again.';
				if (error.response?.status === 409) {
					formik.setFieldError('mobile', message);
				} else {
					formik.setStatus(message);
				}
			}
		}
	});

	const field = (name, label, type = 'text', options = {}) => (
		<div className={`patient-field ${options.className || ''}`} key={name}>
			<label htmlFor={name}>{label}{options.required === false ? ' (optional)' : <span className="required-mark"> *</span>}</label>
			{options.options ? (
				<select id={name} name={name} className={`form-select ${formik.touched[name] && formik.errors[name] ? 'is-invalid' : ''}`} value={formik.values[name]} onChange={formik.handleChange} onBlur={formik.handleBlur} autoComplete={options.autoComplete}>
					<option value="">Select {label.toLowerCase()}</option>
					{options.options.map(option => <option value={option} key={option}>{option}</option>)}
				</select>
			) : name === 'address' ? (
				<textarea id={name} name={name} rows="2" className={`form-control ${formik.touched[name] && formik.errors[name] ? 'is-invalid' : ''}`} placeholder={options.placeholder} value={formik.values[name]} onChange={formik.handleChange} onBlur={formik.handleBlur} autoComplete={options.autoComplete} />
			) : (
				<input id={name} name={name} type={type} className={`form-control ${formik.touched[name] && formik.errors[name] ? 'is-invalid' : ''}`} placeholder={options.placeholder} value={formik.values[name]} onChange={formik.handleChange} onBlur={formik.handleBlur} autoComplete={options.autoComplete} inputMode={options.inputMode} max={options.max} />
			)}
			{formik.touched[name] && formik.errors[name] && <span className="patient-error">{formik.errors[name]}</span>}
		</div>
	);

	return (
		<div className="patient-page">
			<header className="patient-header">
				<Link className="brand" to="/"><span className="brand-mark">V</span><span>Vikash <strong>Diagnostics</strong><small>CARE IN EVERY RESULT</small></span></Link>
				<div className="patient-header-link">Already registered? <Link to="/login">Log in</Link></div>
			</header>
			<main className="patient-form-layout">
				<aside className="patient-aside">
					<div className="eyebrow">YOUR HEALTH JOURNEY, MADE SIMPLE</div>
					<h1>A little care goes a long way.</h1>
					<p>Create your patient account to book blood tests and plan a visit that works for you.</p>
					<div className="aside-points"><span>✓ &nbsp;Easy appointment booking</span><span>✓ &nbsp;Your details in one place</span><span>✓ &nbsp;A team ready to help</span></div>
					<div className="aside-orbit" aria-hidden="true">✳</div>
				</aside>
				<section className="patient-form-card">
					<div className="form-card-heading"><div><div className="eyebrow">PATIENT REGISTRATION</div><h2>Create your account</h2></div><span className="step-label">STEP 01 / 02</span></div>
					<p className="form-intro">Tell us a little about yourself. Fields marked with <strong>*</strong> are required.</p>
					<form onSubmit={formik.handleSubmit} noValidate>
						<div className="patient-fields-grid">
							{field('name', 'Full name', 'text', { placeholder: 'As shown on your ID', autoComplete: 'name' })}
							{field('mobile', 'Mobile number', 'tel', { placeholder: '10-digit mobile number', autoComplete: 'tel', inputMode: 'numeric' })}
							{field('dob', 'Date of birth', 'date', { autoComplete: 'bday', max: getToday() })}
							{field('gender', 'Gender', 'text', { options: ['Female', 'Male', 'Non-binary', 'Prefer not to say'] })}
							{field('address', 'Address', 'text', { placeholder: 'House number, street, area', autoComplete: 'street-address', className: 'field-full' })}
							{field('state', 'State', 'text', { placeholder: 'Your state', autoComplete: 'address-level1' })}
							{field('city', 'City', 'text', { placeholder: 'Your city', autoComplete: 'address-level2' })}
							{field('pincode', 'PIN code', 'text', { placeholder: '6-digit PIN code', autoComplete: 'postal-code', inputMode: 'numeric' })}
							{field('password', 'Create password', 'password', { placeholder: 'At least 8 characters', autoComplete: 'new-password' })}
							{field('confirmPassword', 'Confirm password', 'password', { placeholder: 'Enter your password again', autoComplete: 'new-password' })}
						</div>
						<label className="sms-consent-option">
							<input
								name="smsOptIn"
								type="checkbox"
								checked={formik.values.smsOptIn}
								onChange={formik.handleChange}
							/>
							<span>
								<strong>Receive an SMS when my test report is ready (optional)</strong>
								<small>I agree to receive a text message with a secure report link at this registered number. The link expires after 24 hours. I can withdraw this consent at any time.</small>
							</span>
						</label>
						{formik.status && <div className="patient-alert" role="alert">{formik.status}</div>}
						<p className="demo-notice">Your account is saved to the patient database. Passwords are never stored as plain text.</p>
						<button className="button button-primary patient-submit" type="submit" disabled={formik.isSubmitting}>{formik.isSubmitting ? 'Creating account…' : <>Create patient account <span aria-hidden="true">→</span></>}</button>
					</form>
					<div className="form-footnote">Already have an account? <Link to="/login">Log in here</Link></div>
				</section>
			</main>
			<footer className="patient-page-footer"><Link to="/">← Back to Vikash Diagnostics</Link><span>© {new Date().getFullYear()} Vikash Diagnostics</span></footer>
		</div>
	);
};

export default Register;
