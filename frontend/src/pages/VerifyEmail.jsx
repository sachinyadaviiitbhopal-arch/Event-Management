import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';

const VerifyEmail = () => {
    const { verifyOtp } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Get email from router state or user input if lost
    const [email, setEmail] = useState(location.state?.email || '');
    const [otp, setOtp] = useState(location.state?.otp || '');
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await verifyOtp(email, otp);
            setMsg('Verification successful! You can now login.');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.error || 'Verification failed');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-center text-gray-900">Verify OTP</h2>
                <div className="text-sm text-center text-gray-500">
                    Enter the OTP sent to your email (Check backend console)
                </div>
                {error && <div className="p-3 text-sm text-red-600 bg-red-100 rounded">{error}</div>}
                {msg && <div className="p-3 text-sm text-green-600 bg-green-100 rounded">{msg}</div>}
                <form className="space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 mt-1 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">OTP Code</label>
                        <input
                            type="text"
                            required
                            maxLength="6"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            className="w-full px-3 py-2 mt-1 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full px-4 py-2 font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Verify
                    </button>
                    <div className="text-sm text-center">
                        <Link to="/login" className="text-blue-600 hover:underline">Back to Login</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VerifyEmail;
