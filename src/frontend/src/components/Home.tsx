import React from 'react';
import { useNavigate } from 'react-router-dom';

export const Home: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/auth', { replace: true });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f6f8fa',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 28,
      fontWeight: 600,
      color: '#222'
    }}>
      Welcome Home!
      <button
        onClick={handleLogout}
        style={{
          marginTop: 32,
          padding: '12px 32px',
          fontSize: 16,
          borderRadius: 6,
          border: 'none',
          background: 'linear-gradient(90deg, #ef4444 0%, #f59e42 100%)',
          color: '#fff',
          fontWeight: 600,
          cursor: 'pointer',
          boxShadow: '0 2px 12px rgba(0,0,0,0.07)'
        }}
      >
        Log Out
      </button>
    </div>
  );
};