import React from 'react';
import { useFormik } from 'formik';
import { jsPDF } from 'jspdf';

const today = () => {
	const now = new Date();
	now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
	return now.toISOString().slice(0, 10);
};

const cleanPdfText = value => Array.from(String(value || ''))
	.filter(character => character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127)
	.join('')
	.trim();

const createInitialValues = appointment => ({
	reportDate: today(),
	technician: '',
	remarks: '',
	results: appointment.tests.map(test => ({
		id: test.id,
		name: test.name,
		reading: '',
		unit: '',
		referenceRange: '',
		interpretation: ''
	}))
});

const validateReport = values => {
	const errors = {};
	if (!values.reportDate) errors.reportDate = 'Enter the report date.';
	else if (values.reportDate > today()) errors.reportDate = 'Report date cannot be in the future.';
	const resultErrors = values.results.map(result => ({
		reading: result.reading.trim() ? undefined : 'Enter a result.',
		interpretation: result.interpretation ? undefined : 'Select an interpretation.'
	}));
	if (resultErrors.some(result => result.reading || result.interpretation)) {
		errors.results = resultErrors;
	}
	return errors;
};

const buildReportPdf = (appointment, patient, values) => {
	const document = new jsPDF({ unit: 'mm', format: 'a4' });
	const pageWidth = document.internal.pageSize.getWidth();
	const pageHeight = document.internal.pageSize.getHeight();
	const left = 18;
	const contentWidth = pageWidth - left * 2;
	let y = 20;

	const ensureSpace = height => {
		if (y + height > pageHeight - 22) {
			document.addPage();
			y = 20;
		}
	};
	const addText = (text, options = {}) => {
		const lines = document.splitTextToSize(cleanPdfText(text), options.width || contentWidth);
		ensureSpace(lines.length * (options.lineHeight || 5) + 2);
		document.setFont('helvetica', options.bold ? 'bold' : 'normal');
		document.setFontSize(options.size || 10);
		if (options.color) document.setTextColor(...options.color);
		document.text(lines, options.x || left, y);
		y += lines.length * (options.lineHeight || 5) + (options.gap || 2);
		document.setTextColor(45, 59, 52);
	};
	const addSectionTitle = title => {
		ensureSpace(12);
		document.setFillColor(237, 245, 239);
		document.roundedRect(left, y - 4, contentWidth, 9, 1.5, 1.5, 'F');
		document.setFont('helvetica', 'bold');
		document.setFontSize(10);
		document.setTextColor(35, 91, 67);
		document.text(title, left + 3, y + 2);
		y += 13;
		document.setTextColor(45, 59, 52);
	};

	document.setFillColor(35, 123, 99);
	document.roundedRect(left, y - 7, 11, 11, 2, 2, 'F');
	document.setFont('helvetica', 'bold');
	document.setFontSize(12);
	document.setTextColor(255, 255, 255);
	document.text('V', left + 3.6, y + 0.5);
	document.setTextColor(23, 61, 53);
	document.setFontSize(17);
	document.text('Vikash Diagnostics', left + 16, y);
	y += 6;
	document.setFontSize(8);
	document.setTextColor(93, 125, 105);
	document.text('LABORATORY TEST REPORT', left + 16, y);
	y += 9;
	document.setDrawColor(220, 232, 222);
	document.line(left, y, pageWidth - left, y);
	y += 8;

	addText(`Report date: ${values.reportDate}    Appointment: VD-${String(appointment.id).padStart(7, '0')}`, { bold: true });
	addSectionTitle('PATIENT DETAILS');
	addText(`Name: ${patient.name}`);
	addText(`Mobile: ${patient.mobile}    Date of birth: ${patient.dob}    Gender: ${patient.gender || '—'}`);
	addText(`Address: ${[patient.address, patient.city, patient.state, patient.pincode].filter(Boolean).join(', ') || '—'}`);
	addText(`Appointment: ${appointment.date} at ${appointment.time}`, { gap: 5 });

	addSectionTitle('TEST RESULTS');
	values.results.forEach(result => {
		ensureSpace(30);
		document.setFont('helvetica', 'bold');
		document.setFontSize(11);
		document.setTextColor(35, 91, 67);
		const nameLines = document.splitTextToSize(cleanPdfText(result.name), contentWidth);
		document.text(nameLines, left, y);
		y += nameLines.length * 5 + 2;
		document.setTextColor(45, 59, 52);
		addText(`Result: ${result.reading} ${result.unit}`.trim());
		addText(`Reference range: ${result.referenceRange || 'Not provided'}`);
		addText(`Interpretation: ${result.interpretation}`, { gap: 3 });
		document.setDrawColor(232, 238, 233);
		document.line(left, y, pageWidth - left, y);
		y += 6;
	});

	if (values.remarks.trim()) {
		addSectionTitle('REMARKS');
		addText(values.remarks, { gap: 5 });
	}
	addText(`Prepared by: ${values.technician.trim() || 'Vikash Diagnostics'}`, { bold: true, gap: 4 });
	addText('Please consult your healthcare provider for interpretation in the context of your health and clinical history.', {
		size: 8,
		color: [105, 119, 110],
		lineHeight: 4
	});

	const pages = document.getNumberOfPages();
	for (let page = 1; page <= pages; page += 1) {
		document.setPage(page);
		document.setFont('helvetica', 'normal');
		document.setFontSize(8);
		document.setTextColor(125, 139, 130);
		document.text('Vikash Diagnostics · Confidential patient report', left, pageHeight - 10);
		document.text(`Page ${page} of ${pages}`, pageWidth - left, pageHeight - 10, { align: 'right' });
	}
	return document.output('blob');
};

const ReportGeneratorForm = ({ appointment, onGenerated }) => {
	const formik = useFormik({
		initialValues: createInitialValues(appointment),
		validate: validateReport,
		onSubmit: async values => {
			try {
				const blob = buildReportPdf(appointment, appointment.patient, values);
				if (blob.size > 10 * 1024 * 1024) {
					throw new Error('The generated report exceeds the 10 MB upload limit.');
				}
				const reference = String(appointment.id).padStart(7, '0');
				const file = new File([blob], `VD-${reference}-report.pdf`, { type: 'application/pdf' });
				await onGenerated(file);
				formik.setStatus('Report generated and uploaded successfully.');
			} catch (error) {
				formik.setStatus(error.response?.data?.message || error.message || 'The report could not be generated. Please try again.');
			}
		}
	});

	return (
		<form className="admin-report-form" onSubmit={formik.handleSubmit} noValidate>
			<div className="admin-report-form-heading">
				<div><div className="admin-eyebrow">LAB REPORT</div><h4>Create patient report</h4></div>
				<span>For {appointment.patient.name}</span>
			</div>
			<div className="admin-report-meta-grid">
				<label className="admin-report-field">
					<span>Report date</span>
					<input name="reportDate" type="date" max={today()} value={formik.values.reportDate} onChange={formik.handleChange} onBlur={formik.handleBlur} />
					{formik.touched.reportDate && formik.errors.reportDate && <small className="admin-form-error">{formik.errors.reportDate}</small>}
				</label>
				<label className="admin-report-field">
					<span>Prepared by <em>(optional)</em></span>
					<input name="technician" type="text" maxLength="120" placeholder="Technician or pathologist" value={formik.values.technician} onChange={formik.handleChange} />
				</label>
			</div>
			<div className="admin-report-results">
				{formik.values.results.map((result, index) => {
					const resultError = formik.errors.results?.[index];
					const resultTouched = formik.touched.results?.[index];
					return (
						<fieldset className="admin-result-fieldset" key={`${result.id}-${index}`}>
							<legend>{result.name}</legend>
							<div className="admin-result-grid">
								<label className="admin-report-field">
									<span>Result / reading *</span>
									<input name={`results[${index}].reading`} maxLength="80" placeholder="Enter measured value" value={result.reading} onChange={formik.handleChange} onBlur={formik.handleBlur} />
									{resultTouched?.reading && resultError?.reading && <small className="admin-form-error">{resultError.reading}</small>}
								</label>
								<label className="admin-report-field">
									<span>Unit</span>
									<input name={`results[${index}].unit`} maxLength="40" placeholder="For example, pg/mL" value={result.unit} onChange={formik.handleChange} />
								</label>
								<label className="admin-report-field">
									<span>Reference range</span>
									<input name={`results[${index}].referenceRange`} maxLength="100" placeholder="Lab reference interval" value={result.referenceRange} onChange={formik.handleChange} />
								</label>
								<label className="admin-report-field">
									<span>Interpretation *</span>
									<select name={`results[${index}].interpretation`} value={result.interpretation} onChange={formik.handleChange} onBlur={formik.handleBlur}>
										<option value="">Select interpretation</option>
										<option value="Within reference range">Within reference range</option>
										<option value="Low">Low</option>
										<option value="High">High</option>
										<option value="Critical">Critical</option>
										<option value="Not evaluated">Not evaluated</option>
									</select>
									{resultTouched?.interpretation && resultError?.interpretation && <small className="admin-form-error">{resultError.interpretation}</small>}
								</label>
							</div>
						</fieldset>
					);
				})}
			</div>
			<label className="admin-report-field admin-report-remarks">
				<span>Additional remarks <em>(optional)</em></span>
				<textarea name="remarks" rows="3" maxLength="1000" placeholder="Add any report notes" value={formik.values.remarks} onChange={formik.handleChange} />
			</label>
			{formik.status && <div className={formik.status.includes('successfully') ? 'admin-report-success' : 'admin-form-error'} role={formik.status.includes('successfully') ? 'status' : 'alert'}>{formik.status}</div>}
			<div className="admin-report-submit">
				<small>Generate and upload a private PDF report for this patient.</small>
				<button className="admin-button admin-button-primary" type="submit" disabled={formik.isSubmitting}>
					{formik.isSubmitting ? 'Generating and uploading…' : 'Generate & upload PDF'}
				</button>
			</div>
		</form>
	);
};

export default ReportGeneratorForm;
