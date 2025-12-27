import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const Dashboard = () => {
    const { role } = useAuth();

    if (role === 'FACILITATOR') {
        return <Navigate to="/my-events" />;
    } else if (role === 'SEEKER') {
        return <Navigate to="/events" />;
    }

    return <div>Unknown Role</div>;
};

export default Dashboard;
