import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const SeekerEvents = () => {
    const { logout } = useAuth();
    const [events, setEvents] = useState([]);
    const [enrollments, setEnrollments] = useState([]);
    const [view, setView] = useState('browse'); // 'browse' or 'my'
    const [loading, setLoading] = useState(true);
    const [enrollingId, setEnrollingId] = useState(null);
    const [cancelingId, setCancelingId] = useState(null);

    // Filters
    const [filters, setFilters] = useState({
        location: '',
        language: '',
        search: ''
    });

    const fetchEvents = async () => {
        setLoading(true);
        try {
            let query = '?';
            if (filters.location) query += `location__icontains=${filters.location}&`;
            if (filters.language) query += `language__icontains=${filters.language}&`;
            if (filters.search) query += `search=${filters.search}&`;

            const response = await api.get(`events/${query}`);
            setEvents(response.data);
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchEnrollments = async () => {
        setLoading(true);
        try {
            const response = await api.get('my-enrollments/');
            setEnrollments(response.data);
        } catch (error) {
            console.error('Error fetching enrollments:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (view === 'browse') {
            fetchEvents();
        } else if (view === 'my') {
            fetchEnrollments();
        }
    }, [view]); // Only re-fetch when view changes

    // Separate effect for filters that only applies to browse view
    useEffect(() => {
        if (view === 'browse') {
            fetchEvents();
        }
    }, [filters]);

    const handleEnroll = async (eventId) => {
        setEnrollingId(eventId);
        try {
            await api.post('my-enrollments/', { event: eventId });
            alert('Enrolled successfully!');
            fetchEvents(); // Update availability
        } catch (error) {
            console.error('Enrollment error:', error);
            alert(error.response?.data?.error || 'Enrollment failed');
        } finally {
            setEnrollingId(null);
        }
    };

    const handleCancel = async (enrollmentId) => {
        if (!window.confirm('Cancel enrollment?')) return;

        setCancelingId(enrollmentId);

        try {
            await api.post(`my-enrollments/${enrollmentId}/cancel/`);
            // Success - remove from UI or update status
            setEnrollments(prevEnrollments =>
                prevEnrollments.map(enroll =>
                    enroll.id === enrollmentId
                        ? { ...enroll, status: 'CANCELED' }
                        : enroll
                )
            );
        } catch (error) {
            console.error('Cancel error:', error);
            alert('Cancellation failed');
        } finally {
            setCancelingId(null);
        }
    };

    return (
        <div className="min-h-screen p-6 bg-gray-100">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Seeker Dashboard</h1>
                <div className="space-x-4">
                    <button onClick={() => setView('browse')} className={`px-4 py-2 rounded ${view === 'browse' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>Browse Events</button>
                    <button onClick={() => setView('my')} className={`px-4 py-2 rounded ${view === 'my' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>My Enrollments</button>
                    <button onClick={logout} className="px-4 py-2 text-gray-700 bg-white border rounded hover:bg-gray-50">Logout</button>
                </div>
            </div>

            {view === 'browse' && (
                <div className="mb-6 space-y-4">
                    <div className="flex flex-wrap gap-4 p-4 bg-white rounded shadow">
                        <input placeholder="Search Title/Desc" value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} className="p-2 border rounded" />
                        <input placeholder="Location" value={filters.location} onChange={e => setFilters({ ...filters, location: e.target.value })} className="p-2 border rounded" />
                        <input placeholder="Language" value={filters.language} onChange={e => setFilters({ ...filters, language: e.target.value })} className="p-2 border rounded" />
                        <button onClick={fetchEvents} className="px-4 py-2 text-white bg-gray-800 rounded">Apply Filters</button>
                    </div>

                    {loading ? <p>Loading...</p> : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {events.map(event => (
                                <div key={event.id} className="p-4 bg-white rounded shadow">
                                    <h3 className="text-xl font-bold">{event.title}</h3>
                                    <p className="text-sm text-gray-600">{event.location} • {event.language}</p>
                                    <p className="mt-2 text-sm text-gray-600">{event.description.substring(0, 100)}...</p>
                                    <p className="mt-2 text-sm font-semibold">Seats: {event.available_seats ?? 'Unlimited'}</p>
                                    <button
                                        onClick={() => handleEnroll(event.id)}
                                        disabled={enrollingId === event.id}
                                        className={`w-full py-2 mt-4 rounded ${enrollingId === event.id ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'text-white bg-blue-600 hover:bg-blue-700'}`}
                                    >
                                        {enrollingId === event.id ? 'Enrolling...' : 'Enroll'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {view === 'my' && (
                <div className="space-y-4">
                    {loading ? <p>Loading...</p> : (
                        enrollments.length === 0 ? <p>No enrollments found.</p> : (
                            enrollments.map(enroll => (
                                <div key={enroll.id} className="flex items-center justify-between p-4 bg-white rounded shadow">
                                    <div>
                                        <h3 className="text-xl font-bold">{enroll.event_title}</h3>
                                        <p className="text-sm text-gray-600">Status: <span className={`font-semibold ${enroll.status === 'ENROLLED' ? 'text-green-600' : 'text-red-600'}`}>{enroll.status}</span></p>
                                        <p className="text-xs text-gray-500">Enrolled at: {new Date(enroll.created_at).toLocaleString()}</p>
                                    </div>
                                    {enroll.status === 'ENROLLED' && (
                                        <button
                                            onClick={() => handleCancel(enroll.id)}
                                            disabled={cancelingId === enroll.id}
                                            className={`px-4 py-2 rounded border ${cancelingId === enroll.id ? 'bg-gray-100 text-gray-400 border-gray-300 cursor-not-allowed' : 'text-red-600 border-red-600 hover:bg-red-50'}`}
                                        >
                                            {cancelingId === enroll.id ? 'Canceling...' : 'Cancel'}
                                        </button>
                                    )}
                                </div>
                            ))
                        )
                    )}
                </div>
            )}
        </div>
    );
};

export default SeekerEvents;
