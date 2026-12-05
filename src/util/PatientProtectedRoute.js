import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getPatientSession } from '../auth/patientStorage';

const PatientProtectedRoute = ({ children }) => {
	const location = useLocation();
	return getPatientSession()
		? children
		: <Navigate to="/login" replace state={{ from: location.pathname }} />;
};

export default PatientProtectedRoute;
