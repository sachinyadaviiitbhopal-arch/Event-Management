import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import Dashboard from './pages/Dashboard';
import MyEvents from './pages/MyEvents';
import SeekerEvents from './pages/SeekerEvents';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { role, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!role) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/" />;
  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { role } = useAuth();
  if (role) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-100 text-gray-900 font-sans">
          <Routes>
            <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
            <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />
            <Route path="/verify-otp" element={<PublicOnlyRoute><VerifyEmail /></PublicOnlyRoute>} />

            <Route path="/" element={<ProtectedRoute allowedRoles={['SEEKER', 'FACILITATOR']}><Dashboard /></ProtectedRoute>} />

            <Route path="/my-events" element={<ProtectedRoute allowedRoles={['FACILITATOR']}><MyEvents /></ProtectedRoute>} />
            <Route path="/events" element={<ProtectedRoute allowedRoles={['SEEKER']}><SeekerEvents /></ProtectedRoute>} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
