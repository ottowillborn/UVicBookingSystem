import React from 'react';
import { useNavigate } from 'react-router-dom';

export const AdminHome: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    navigate('/auth', { replace: true });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f6f8fa',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20, // spacing between buttons
        fontSize: 28,
        fontWeight: 600,
        color: '#222',
      }}
    >
      Welcome Home Admin User!

      <button
        onClick={() => navigate('/room-booking-home')}
        style={buttonStyle('#3b82f6', '#06b6d4')}
      >
        View Bookings Schedule
      </button>

      <button
        onClick={() => navigate('/admin/all-bookings')} 
        style={buttonStyle('#3b82f6', '#06b6d4')}
      >
        View All Bookings
      </button>

      <button
        onClick={() => navigate('/admin/audit-trail')} 
        style={buttonStyle('#3b82f6', '#06b6d4')}
      >
        Audit Trail
      </button>

      <button onClick={handleLogout} style={buttonStyle('#ef4444', '#f59e42')}>
        Log Out
      </button>
    </div>
  );
};

// helper to generate consistent gradient button styles
const buttonStyle = (color1: string, color2: string): React.CSSProperties => ({
  padding: '12px 32px',
  fontSize: 16,
  borderRadius: 6,
  border: 'none',
  background: `linear-gradient(90deg, ${color1} 0%, ${color2} 100%)`,
  color: '#fff',
  fontWeight: 600,
  cursor: 'pointer',
  boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
});
