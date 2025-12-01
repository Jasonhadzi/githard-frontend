import React from 'react';
import { useNavigate } from 'react-router-dom';

function NavigationBar() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  const handleDeweyAnalytics = () => {
    navigate('/dewey');
  };

  const handleDashboard = () => {
    if (userId) {
      navigate(`/dashboard/${userId}`);
    }
  };

  const styles = {
    navBar: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: '#fff',
      borderBottom: '2px solid #4da6ff',
      padding: '10px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 1000,
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    leftSection: {
      display: 'flex',
      gap: '10px',
      alignItems: 'center'
    },
    rightSection: {
      display: 'flex',
      gap: '10px',
      alignItems: 'center'
    },
    button: {
      padding: '8px 16px',
      backgroundColor: '#28a745',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'background-color 0.3s ease'
    },
    buttonHover: {
      backgroundColor: '#218838'
    },
    dashboardButton: {
      padding: '8px 16px',
      backgroundColor: '#4da6ff',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'background-color 0.3s ease'
    },
    title: {
      margin: 0,
      fontSize: '18px',
      color: '#333',
      fontWeight: 'bold'
    }
  };

  return (
    <nav style={styles.navBar}>
      <div style={styles.leftSection}>
        <h2 style={styles.title}>Githard</h2>
        {userId && (
          <button 
            style={styles.dashboardButton}
            onClick={handleDashboard}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#3d8bfd'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#4da6ff'}
          >
            Dashboard
          </button>
        )}
      </div>
      <div style={styles.rightSection}>
        <button 
          style={styles.button}
          onClick={handleDeweyAnalytics}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#218838'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#28a745'}
        >
          Dewey Analytics
        </button>
      </div>
    </nav>
  );
}

export default NavigationBar;

