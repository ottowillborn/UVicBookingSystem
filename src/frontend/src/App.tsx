import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthForms } from './components/AuthForms';
import { StaffHome } from './components/Staff-Home';
import { RegistrarHome } from './components/Registrar-Home';
import { AdminHome } from './components/Admin-Home';
import RoomBookingHome from './components/Room-Booking';
import BookingHistory from './components/BookingHistory';
import { decodeClaims } from './lib/auth';
import AdminBookingView from './components/AdminBookingView';
import AuditTrailView from './components/AuditTrailView';
import APIAccessPage from './components/APIAccess';

function RoleLanding() {
  const token = localStorage.getItem('access_token');
  if (!token) return <Navigate to="/auth" replace />;

  const claims = decodeClaims(token);
  const role = claims?.permission;

  if (role === 'staff') return <Navigate to="/bookings/staff" replace />;
  if (role === 'registrar') return <Navigate to="/bookings/registrar" replace />;
  return <Navigate to="/admin" replace />;
}

function App() {
  const isSignedIn = !!localStorage.getItem('access_token');
  return (
    <Router>
      <Routes>
        <Route path="/" element={<RoleLanding />} />
        <Route path="/auth" element={<AuthForms />} />
        <Route path="/admin" element={<AdminHome />} />
         <Route path="/admin/all-bookings" element={<AdminBookingView />} /> 
         <Route path="/admin/audit-trail" element={<AuditTrailView />} />
        <Route path="/bookings/registrar" element={<RegistrarHome />} />
        <Route path="/bookings/staff" element={<StaffHome />} />
        <Route path="/room-booking-home" element={<RoomBookingHome />} />
        <Route path="/booking-history" element={<BookingHistory />} />
        <Route path="/api-access" element={<APIAccessPage />} />
      </Routes>
    </Router>
  );
}

export default App;
