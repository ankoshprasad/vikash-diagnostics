import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAdminSession, getAdminSession } from '../../auth/adminStorage';
import { downloadTestReport, getAdminDashboard, logoutAdmin, retrySmsReport, uploadTestReport } from '../../service/adminApi';
import ReportGeneratorForm from './ReportGeneratorForm';
import './admin.css';

const emptyAppointments = [];

const dateLabel = value => value ? new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', {
	day: 'numeric',
	month: 'short',
	year: 'numeric'
}) : '—';

const dateTimeLabel = value => value ? value.replace('T', ' ').slice(0, 16) : '—';

const PatientTable = ({ patients }) => (
	<div className="admin-table-wrap">
		<table className="admin-table">
			<thead><tr><th>Patient</th><th>Date of birth</th><th>Gender</th><th>Address</th><th>Registered</th></tr></thead>
			<tbody>
				{patients.map(patient => (
					<tr key={patient.id}>
						<td><strong>{patient.name}</strong><small>{patient.mobile}</small></td>
						<td>{dateLabel(patient.dob)}</td><td>{patient.gender}</td>
						<td>{[patient.address, patient.city, patient.state, patient.pincode].filter(Boolean).join(', ')}</td>
						<td>{dateTimeLabel(patient.created_at)}</td>
					</tr>
				))}
				{patients.length === 0 && <tr><td className="admin-empty" colSpan="5">No patient registrations yet.</td></tr>}
			</tbody>
		</table>
	</div>
);

const AppointmentDetails = ({ appointment, onGenerateReport, onDownload, onRetrySms, downloading, retrying }) => (
	<section className="admin-detail-card" aria-labelledby="selected-appointment-title">
		<div className="admin-detail-heading">
			<div>
				<div className="admin-eyebrow">APPOINTMENT DETAILS</div>
				<h3 id="selected-appointment-title">{appointment.patient?.name || 'Patient details unavailable'}</h3>
				<p>{appointment.patient?.mobile || ''} {appointment.patient?.email ? `· ${appointment.patient.email}` : ''}</p>
			</div>
			<span className={`admin-status admin-status-${appointment.status}`}>{appointment.status === 'report_ready' ? 'Report uploaded' : 'Awaiting report'}</span>
		</div>
		<div className="admin-detail-grid">
			<div><small>Appointment</small><strong>{dateLabel(appointment.date)} · {appointment.time}</strong></div>
			<div><small>Tests</small><strong>{appointment.tests.map(test => test.name).join(', ') || '—'}</strong></div>
			<div><small>Address</small><strong>{appointment.patient ? [appointment.patient.address, appointment.patient.city, appointment.patient.state, appointment.patient.pincode].filter(Boolean).join(', ') : '—'}</strong></div>
			<div><small>Patient note</small><strong>{appointment.notes || 'No note provided'}</strong></div>
		</div>
		<div className="admin-report-area">
			{appointment.reportAvailable ? (
				<div className="admin-existing-report">
					<span><strong>{appointment.report_original_name}</strong><small>Uploaded {dateTimeLabel(appointment.report_uploaded_at)}</small></span>
					<button className="admin-button admin-button-light" type="button" onClick={onDownload} disabled={downloading}>{downloading ? 'Preparing…' : 'Download report'}</button>
				</div>
			) : <p className="admin-no-report">No report has been generated for this appointment yet.</p>}
			{appointment.reportAvailable && (
				<div className="admin-sms-status" role="status">
					<strong>SMS delivery: </strong>
					{appointment.sms_status === 'sent'
						? `Sent ${dateTimeLabel(appointment.sms_sent_at)}${appointment.report_link_expires_at ? ` · link expires ${dateTimeLabel(appointment.report_link_expires_at)}` : ''}`
						: appointment.sms_status === 'not_consented'
							? 'Not sent — patient has not opted in'
							: appointment.sms_status === 'not_configured'
								? 'Not sent — MSG91 or public HTTPS API URL is not configured'
								: appointment.sms_status === 'failed'
									? `Delivery failed${appointment.sms_error ? `: ${appointment.sms_error}` : ''}`
									: appointment.sms_status === 'unsupported_file'
										? 'Not sent — only PDF reports can be delivered'
										: appointment.sms_status}
				</div>
			)}
			{appointment.reportAvailable && appointment.patient?.smsOptIn && (
				<button className="admin-button admin-button-light" type="button" onClick={onRetrySms} disabled={retrying}>
					{retrying ? 'Sending…' : appointment.sms_status === 'sent' ? 'Resend SMS link' : 'Send/retry SMS link'}
				</button>
			)}
			{appointment.patient
				? <ReportGeneratorForm key={appointment.id} appointment={appointment} onGenerated={onGenerateReport} />
				: <p className="admin-no-report">Patient information is unavailable; a report cannot be generated.</p>}
		</div>
	</section>
);

const AdminDashboard = () => {
	const navigate = useNavigate();
	const session = getAdminSession();
	const [dashboard, setDashboard] = useState(null);
	const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);
	const [downloading, setDownloading] = useState(false);
	const [retryingSms, setRetryingSms] = useState(false);
	const [attempt, setAttempt] = useState(0);
	const appointments = dashboard?.appointments || emptyAppointments;
	const selectedAppointment = useMemo(
		() => appointments.find(appointment => appointment.id === selectedAppointmentId) || null,
		[appointments, selectedAppointmentId]
	);

	const loadDashboard = useCallback(async () => {
		setLoading(true);
		setError('');
		try {
			const response = await getAdminDashboard(session.token);
			setDashboard(response.data);
			setSelectedAppointmentId(current => response.data.appointments.some(item => item.id === current)
				? current
				: null);
		} catch (requestError) {
			if (requestError.response?.status === 401) {
				clearAdminSession();
				navigate('/auth/login', { replace: true, state: { adminMessage: 'Your admin session expired. Please sign in again.' } });
				return;
			}
			setError(requestError.response?.data?.message || 'Could not load admin records. Check the API connection and retry.');
		} finally {
			setLoading(false);
		}
	}, [navigate, session.token]);

	useEffect(() => {
		loadDashboard();
	}, [loadDashboard, attempt]);

	const handleLogout = async () => {
		try {
			await logoutAdmin(session.token);
		} catch {
			clearAdminSession();
			localStorage.removeItem('user-token');
			navigate('/auth/login', { replace: true, state: { adminMessage: 'This device was signed out, but the server could not end the session. It will expire automatically.' } });
			return;
		}
		clearAdminSession();
		localStorage.removeItem('user-token');
		navigate('/');
	};

	const handleReportUpload = async file => {
		await uploadTestReport(selectedAppointment.id, file, session.token);
		await loadDashboard();
	};

	const handleReportDownload = async () => {
		setDownloading(true);
		setError('');
		try {
			await downloadTestReport(selectedAppointment.id, session.token);
		} catch (downloadError) {
			setError(downloadError.response?.data?.message || 'Could not download the report. Please retry.');
		} finally {
			setDownloading(false);
		}
	};

	const handleSmsRetry = async () => {
		setRetryingSms(true);
		setError('');
		try {
			await retrySmsReport(selectedAppointment.id, session.token);
			await loadDashboard();
		} catch (retryError) {
			setError(retryError.response?.data?.message || 'Could not retry SMS delivery.');
		} finally {
			setRetryingSms(false);
		}
	};

	const patients = dashboard?.patients || [];
	const reportCount = appointments.filter(appointment => appointment.reportAvailable).length;

	return (
		<div className="admin-page">
			<header className="admin-header">
				<Link className="admin-brand" to="/"><span className="brand-mark">V</span><span>Vikash <strong>Diagnostics</strong><small>ADMIN PORTAL</small></span></Link>
				<div className="admin-header-actions"><span>Signed in as <strong>{dashboard?.admin?.username || session.admin.username}</strong></span><button type="button" className="admin-button admin-button-light" onClick={handleLogout}>Log out</button></div>
			</header>
			<main className="admin-main">
				<div className="admin-page-heading">
					<div><div className="admin-eyebrow">CLINIC OVERVIEW</div><h1>Admin dashboard</h1><p>Review patient registrations, manage appointments, and share test reports.</p></div>
					<button className="admin-button admin-button-light" type="button" onClick={() => setAttempt(value => value + 1)} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh data'}</button>
				</div>
				{error && <div className="admin-alert" role="alert"><span>{error}</span><button type="button" onClick={() => setAttempt(value => value + 1)}>Retry</button></div>}
				<div className="admin-stat-grid">
					<article className="admin-stat-card"><span className="admin-stat-icon">♙</span><div><small>REGISTERED PATIENTS</small><strong>{loading && !dashboard ? '—' : patients.length}</strong></div></article>
					<article className="admin-stat-card"><span className="admin-stat-icon admin-stat-icon-warm">▣</span><div><small>APPOINTMENTS</small><strong>{loading && !dashboard ? '—' : appointments.length}</strong></div></article>
					<article className="admin-stat-card"><span className="admin-stat-icon admin-stat-icon-blue">✓</span><div><small>REPORTS UPLOADED</small><strong>{loading && !dashboard ? '—' : reportCount}</strong></div></article>
				</div>

				<section className="admin-section">
					<div className="admin-section-heading"><div><div className="admin-eyebrow">PATIENT DIRECTORY</div><h2>Registrations <span>{patients.length}</span></h2></div></div>
					{loading && !dashboard ? <div className="admin-loading" role="status">Loading registrations…</div> : <PatientTable patients={patients} />}
				</section>

				<section className="admin-section">
					<div className="admin-section-heading"><div><div className="admin-eyebrow">BOOKING MANAGEMENT</div><h2>Appointments <span>{appointments.length}</span></h2></div><p>Select a patient to view details and manage their report.</p></div>
					{loading && !dashboard ? <div className="admin-loading" role="status">Loading appointments…</div> : (
						<div className="admin-table-wrap">
							<table className="admin-table admin-appointment-table">
								<thead><tr><th>Patient</th><th>Tests</th><th>Date &amp; time</th><th>Status</th><th>Report</th></tr></thead>
								<tbody>
									{appointments.map(appointment => (
										<tr className={selectedAppointmentId === appointment.id ? 'admin-row-selected' : ''} key={appointment.id}>
											<td><button className="admin-patient-link" type="button" onClick={() => setSelectedAppointmentId(appointment.id)}>{appointment.patient?.name || 'Patient details unavailable'}<small>{appointment.patient?.mobile || ''}</small></button></td>
											<td>{appointment.tests.map(test => test.name).join(', ') || '—'}</td>
											<td>{dateLabel(appointment.date)}<small>{appointment.time}</small></td>
											<td><span className={`admin-status admin-status-${appointment.status}`}>{appointment.status === 'report_ready' ? 'Report uploaded' : 'Awaiting report'}</span></td>
											<td>{appointment.reportAvailable ? 'Available' : 'Pending'}</td>
										</tr>
									))}
									{appointments.length === 0 && <tr><td className="admin-empty" colSpan="5">No appointments have been booked yet.</td></tr>}
								</tbody>
							</table>
						</div>
					)}
					{selectedAppointment && <AppointmentDetails appointment={selectedAppointment} onGenerateReport={handleReportUpload} onDownload={handleReportDownload} onRetrySms={handleSmsRetry} downloading={downloading} retrying={retryingSms} />}
				</section>
			</main>
			<footer className="admin-footer"><Link to="/">← Back to Vikash Diagnostics</Link><span>Patient information is only available to authenticated admins.</span></footer>
		</div>
	);
};

export default AdminDashboard;
