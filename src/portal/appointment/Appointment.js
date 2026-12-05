import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import '../../auth/patient-forms.css';
import { submitAppointment, logoutPatient, updatePatientSmsConsent } from '../../service/patientApi';
import { clearPatientSession, getPatientSession, setPatientSession } from '../../auth/patientStorage';

const availableTests = [
	{ id: 'vitamin-b12', name: 'Vitamin B12', price: '₹650' },
	{ id: 'vitamin-d', name: 'Vitamin D', price: '₹550' },
	{ id: 'blood-sugar', name: 'Blood sugar', price: '₹250' },
	{ id: 'complete-blood-count', name: 'Complete blood count', price: '₹450' }
];

const getToday = () => {
	const date = new Date();
	date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
	return date.toISOString().slice(0, 10);
};

const Appointment = () => {
	const navigate = useNavigate();
	const session = getPatientSession();
	const [patient, setPatient] = useState(session.patient);
	const [booking, setBooking] = useState(null);
	const [consentSaving, setConsentSaving] = useState(false);
	const [consentError, setConsentError] = useState('');
	const formik = useFormik({
		initialValues: {
			tests: [],
			date: '',
			time: '',
			notes: '',
			smsOptIn: patient.smsOptIn === true || Number(patient.smsOptIn) === 1
		},
		validate: values => {
			const errors = {};
			if (!values.tests.length) errors.tests = 'Choose at least one test.';
			if (!values.date) errors.date = 'Choose an appointment date.';
			else if (values.date < getToday()) errors.date = 'Appointment date cannot be in the past.';
			if (!values.time) errors.time = 'Choose an available time.';
			return errors;
		},
		onSubmit: async values => {
			try {
				const { smsOptIn, ...appointmentValues } = values;
				const response = await submitAppointment(appointmentValues, session.token);
				setBooking(response.data.appointment);
				formik.resetForm({
					values: { tests: [], date: '', time: '', notes: '', smsOptIn: values.smsOptIn }
				});
			} catch (error) {
				if (error.response?.status === 401) {
					clearPatientSession();
					navigate('/login', { replace: true, state: { logoutMessage: 'Your session expired. Please sign in again.' } });
					return;
				}
				formik.setStatus(error.response?.data?.message || 'We could not submit your appointment. Please try again.');
			}
		}
	});
	const updateConsent = async event => {
		const consent = event.currentTarget.checked;
		const previousConsent = patient.smsOptIn === true || Number(patient.smsOptIn) === 1;
		formik.setFieldValue('smsOptIn', consent);
		setConsentSaving(true);
		setConsentError('');
		try {
			await updatePatientSmsConsent(consent, session.token);
			const updatedPatient = { ...patient, smsOptIn: consent };
			setPatientSession({ ...session, patient: updatedPatient });
			setPatient(updatedPatient);
		} catch (error) {
			formik.setFieldValue('smsOptIn', previousConsent);
			if (error.response?.status === 401) {
				clearPatientSession();
				navigate('/login', { replace: true, state: { logoutMessage: 'Your session expired. Please sign in again.' } });
				return;
			}
			setConsentError(error.response?.data?.message || 'We could not update your SMS preference. Please try again.');
		} finally {
			setConsentSaving(false);
		}
	};
	const toggleTest = testId => {
		const selected = formik.values.tests;
		formik.setFieldValue('tests', selected.includes(testId) ? selected.filter(id => id !== testId) : [...selected, testId]);
	};
	const logout = async () => {
		try {
			await logoutPatient(session.token);
		} catch (error) {
			clearPatientSession();
			navigate('/login', { replace: true, state: { logoutMessage: 'This device was signed out, but the server could not end the session. It will expire automatically.' } });
			return;
		}
		clearPatientSession();
		navigate('/');
	};

	return (
		<div className="patient-page appointment-page">
			<header className="patient-header">
				<Link className="brand" to="/"><span className="brand-mark">V</span><span>Vikash <strong>Diagnostics</strong><small>CARE IN EVERY RESULT</small></span></Link>
				<div className="appointment-user"><span>Hi, {patient.name.split(' ')[0]}</span><button type="button" className="logout-link" onClick={logout}>Log out</button></div>
			</header>
			<main className="booking-layout">
				<div className="booking-heading"><div className="eyebrow">PATIENT PORTAL / APPOINTMENTS</div><h1>Book an appointment</h1><p>Choose your tests and a time that works for you. We’ll take care of the rest.</p></div>
				{booking && <div className="booking-success" role="status"><span className="success-check">✓</span><div><strong>Appointment request received</strong><p>Reference {booking.reference} · {booking.date} at {booking.time}. We look forward to seeing you.</p></div><button type="button" onClick={() => setBooking(null)} aria-label="Dismiss confirmation">×</button></div>}
				{formik.status && <div className="patient-alert" role="alert">{formik.status}</div>}
				<form className="booking-card" onSubmit={formik.handleSubmit} noValidate>
					<section className="booking-section">
						<div className="booking-section-title"><span className="section-number">01</span><div><h2>Choose your tests</h2><p>Select one or more blood tests.</p></div></div>
						<div className="booking-test-list">
							{availableTests.map(test => (
								<label className={`booking-test-option ${formik.values.tests.includes(test.id) ? 'selected' : ''}`} key={test.id}>
									<input type="checkbox" checked={formik.values.tests.includes(test.id)} onChange={() => toggleTest(test.id)} />
									<span className="test-checkmark" aria-hidden="true">{formik.values.tests.includes(test.id) ? '✓' : ''}</span>
									<span className="booking-test-name">{test.name}</span><span className="booking-test-price">{test.price}</span>
								</label>
							))}
						</div>
						{formik.errors.tests && <span className="patient-error">{formik.errors.tests}</span>}
					</section>
					<section className="booking-section">
						<div className="booking-section-title"><span className="section-number">02</span><div><h2>Pick a date and time</h2><p>Choose a convenient appointment slot.</p></div></div>
						<div className="patient-fields-grid booking-fields">
							<div className="patient-field"><label htmlFor="date">Appointment date</label><input id="date" name="date" type="date" min={getToday()} className={`form-control ${formik.touched.date && formik.errors.date ? 'is-invalid' : ''}`} value={formik.values.date} onChange={formik.handleChange} onBlur={formik.handleBlur} />{formik.touched.date && formik.errors.date && <span className="patient-error">{formik.errors.date}</span>}</div>
							<div className="patient-field"><label htmlFor="time">Available time</label><select id="time" name="time" className={`form-select ${formik.touched.time && formik.errors.time ? 'is-invalid' : ''}`} value={formik.values.time} onChange={formik.handleChange} onBlur={formik.handleBlur}><option value="">Select a time slot</option><option>7:00 AM</option><option>8:00 AM</option><option>9:00 AM</option><option>10:00 AM</option><option>11:00 AM</option><option>12:00 PM</option><option>2:00 PM</option><option>3:00 PM</option><option>4:00 PM</option></select>{formik.touched.time && formik.errors.time && <span className="patient-error">{formik.errors.time}</span>}</div>
						</div>
						<div className="patient-field booking-notes"><label htmlFor="notes">Anything we should know? <span>(optional)</span></label><textarea id="notes" name="notes" rows="2" className="form-control" placeholder="Add a note for our team" value={formik.values.notes} onChange={formik.handleChange} /></div>
						<label className="sms-consent-option appointment-consent">
							<input
								name="smsOptIn"
								type="checkbox"
								checked={formik.values.smsOptIn}
								onChange={updateConsent}
								disabled={consentSaving}
							/>
							<span>
								<strong>Text me a secure link when my test report is ready</strong>
								<small>The link gives access to your private PDF report for 24 hours. You can change this preference any time.</small>
							</span>
						</label>
						{consentError && <span className="patient-error" role="alert">{consentError}</span>}
						{consentSaving && <span className="patient-help-text" role="status">Saving your SMS preference…</span>}
					</section>
					<div className="booking-submit-row"><span>Our team will confirm your appointment details.</span><button type="submit" className="button button-primary" disabled={formik.isSubmitting}>{formik.isSubmitting ? 'Sending request…' : <>Request appointment <span aria-hidden="true">→</span></>}</button></div>
				</form>
			</main>
			<footer className="patient-page-footer"><Link to="/">← Back to Vikash Diagnostics</Link><span>© {new Date().getFullYear()} Vikash Diagnostics</span></footer>
		</div>
	);
};

export default Appointment;
