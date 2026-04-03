import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = () => {
    const newPassword = prompt('Enter new password:');
    if (newPassword) {
      // This would require a backend endpoint to change password
      alert('Password change feature coming soon. For now, please contact support.');
    }
  };

  const handleDeleteAccount = () => {
    const confirmed = window.confirm('Are you sure you want to delete your account? This action cannot be undone.');
    if (confirmed) {
      alert('Account deletion feature coming soon. Please contact support.');
    }
  };

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>Profile</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => navigate('/')}>Dashboard</button>
          <ThemeToggle />
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        <div style={{ border: '1px solid #d1d5db', borderRadius: 8, padding: 24, marginBottom: 20 }}>
          <h2>Account Information</h2>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: 4 }}>Email</label>
            <p style={{ padding: 8, backgroundColor: '#f3f4f6', borderRadius: 4 }}>{user?.email}</p>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: 4 }}>Full Name</label>
            <p style={{ padding: 8, backgroundColor: '#f3f4f6', borderRadius: 4 }}>{user?.full_name || 'Not provided'}</p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 24 }}>
            <button onClick={handleChangePassword} style={{ backgroundColor: '#3b82f6', color: 'white', padding: 10, borderRadius: 4, border: 'none', cursor: 'pointer' }}>
              Change Password
            </button>
            <button onClick={handleDeleteAccount} style={{ backgroundColor: '#ef4444', color: 'white', padding: 10, borderRadius: 4, border: 'none', cursor: 'pointer' }}>
              Delete Account
            </button>
          </div>
        </div>

        <div style={{ border: '1px solid #d1d5db', borderRadius: 8, padding: 24, backgroundColor: '#fef2f2' }}>
          <h3 style={{ color: '#991b1b' }}>Danger Zone</h3>
          <p style={{ color: '#7c2d12', marginBottom: 12 }}>Once you delete your account, there is no going back. Please be certain.</p>
          <button onClick={handleLogout} style={{ backgroundColor: '#fca5a5', color: '#7c2d12', padding: 10, borderRadius: 4, border: 'none', cursor: 'pointer', width: '100%' }}>
            Just Logout
          </button>
        </div>
      </div>
    </div>
  );
}
