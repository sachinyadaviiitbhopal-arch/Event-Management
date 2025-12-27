import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('SEEKER');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await signup(email, password, role);
            // Redirect to verify otp with email and otp state
            // Redirect to verify otp with email state
            navigate('/verify-otp', { state: { email } });
        } catch (err) {
            console.error("Signup error:", err); // Debug log
            let errorMsg = 'Signup failed';

            // Handle network errors (like CORS)
            if (!err.response) {
                errorMsg = 'Network error. Please check if the backend server is running.';
            } else if (err.response?.data) {
                if (Array.isArray(err.response.data)) {
                    errorMsg = err.response.data[0];
                } else if (err.response.data.email) {
                    errorMsg = err.response.data.email[0];
                } else if (err.response.data.detail) {
                    errorMsg = err.response.data.detail;
                } else if (typeof err.response.data === 'string') {
                    errorMsg = err.response.data;
                }
            }
            setError(errorMsg);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-center text-gray-900">Create an account</h2>
                {error && <div className="p-3 text-sm text-red-600 bg-red-100 rounded">{error}</div>}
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
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 mt-1 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">I am a</label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full px-3 py-2 mt-1 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="SEEKER">Seeker (I want to attend events)</option>
                            <option value="FACILITATOR">Facilitator (I organize events)</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        className="w-full px-4 py-2 font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                        Sign Up
                    </button>
                    <div className="text-sm text-center">
                        <Link to="/login" className="text-blue-600 hover:underline">Already have an account? Sign in</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Signup;
