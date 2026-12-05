import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Login from './auth/login/Login';
import Auth from './auth/Auth';
import Home from './portal/home/Home';
import Register from './auth/register/Register';
import PatientLogin from './auth/PatientLogin';
import Appointment from './portal/appointment/Appointment';
import PatientProtectedRoute from './util/PatientProtectedRoute';
import AdminProtectedRoute from './util/AdminProtectedRoute';
import AdminDashboard from './portal/admin/AdminDashboard';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
	<React.StrictMode>
		<BrowserRouter basename={'/'}>
			<Routes>
				<Route path='/auth' element={<Auth />}>
					<Route path='login' element={<Login />} />
				</Route>
				<Route path="/" element={<Home />} />
				<Route path="/register" element={<Register />} />
				<Route path="/login" element={<PatientLogin />} />
				<Route path="/appointments" element={<PatientProtectedRoute><Appointment /></PatientProtectedRoute>} />
				<Route path="/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
				<Route path="/familyexpenses" element={<Navigate to="/" replace />} />
				<Route path="/treatment" element={<Navigate to="/" replace />} />
			</Routes>
		</BrowserRouter>
	</React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
