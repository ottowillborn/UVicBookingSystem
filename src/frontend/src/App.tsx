import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthForms } from './components/AuthForms';
import { Home } from './components/Home';
import RoomBookingHome from './components/room-booking-home';

function App() {
  const isSignedIn = !!localStorage.getItem('token');
  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<AuthForms />} />
        <Route
          path="/"
          element={isSignedIn ? <Home /> : <Navigate to="/auth" replace />}
        />
        <Route path="/room-booking-home" element={<RoomBookingHome />} />
      </Routes>
    </Router>
  );
}

export default App;
