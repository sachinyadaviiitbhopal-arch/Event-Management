import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const MyEvents = () => {
    const { logout } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        language: '',
        location: '',
        starts_at: '',
        ends_at: '',
        capacity: ''
    });

    const fetchEvents = async () => {
        try {
            const response = await api.get('events/my_events/');
            setEvents(response.data);
        } catch (error) {
            console.error('Fetch events error:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('events/', formData);
            setShowForm(false);
            setFormData({
                title: '',
                description: '',
                language: '',
                location: '',
                starts_at: '',
                ends_at: '',
                capacity: ''
            });
            fetchEvents();
        } catch (err) {
            console.error('Create event error:', err);
            alert('Failed to create event');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;

        setDeletingId(id);

        try {
            await api.delete(`events/${id}/`);
            // Success - remove from UI
            setEvents(prevEvents => prevEvents.filter(event => event.id !== id));
        } catch (error) {
            console.error('Delete error:', error);
            alert(error.response?.data?.detail || 'Delete failed. Please try again.');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="min-h-screen p-6 bg-gray-100">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-gray-800">My Events (Facilitator)</h1>
                <div className="space-x-4">
                    <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700">
                        {showForm ? 'Cancel' : 'Create Event'}
                    </button>
                    <button onClick={logout} className="px-4 py-2 text-gray-700 bg-white border rounded hover:bg-gray-50">Logout</button>
                </div>
            </div>

            {showForm && (
                <div className="p-6 mb-6 bg-white rounded shadow-md">
                    <h2 className="mb-4 text-xl font-semibold">Create New Event</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <input name="title" placeholder="Title" value={formData.title} onChange={handleChange} required className="p-2 border rounded" />
                        <input name="location" placeholder="Location" value={formData.location} onChange={handleChange} required className="p-2 border rounded" />
                        <input name="language" placeholder="Language" value={formData.language} onChange={handleChange} required className="p-2 border rounded" />
                        <input name="capacity" type="number" placeholder="Capacity" value={formData.capacity} onChange={handleChange} className="p-2 border rounded" />
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600">Starts At (UTC)</label>
                            <input name="starts_at" type="datetime-local" value={formData.starts_at} onChange={handleChange} required className="p-2 border rounded" />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600">Ends At (UTC)</label>
                            <input name="ends_at" type="datetime-local" value={formData.ends_at} onChange={handleChange} required className="p-2 border rounded" />
                        </div>
                        <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} required className="p-2 border rounded md:col-span-2" />
                        <button type="submit" className="px-4 py-2 text-white bg-green-600 rounded hover:bg-green-700 md:col-span-2">Save Event</button>
                    </form>
                </div>
            )}

            {loading ? <p>Loading...</p> : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {events.map(event => (
                        <div key={event.id} className="p-4 bg-white rounded shadow">
                            <h3 className="text-xl font-bold">{event.title}</h3>
                            <p className="text-gray-600">{event.location} • {event.language}</p>
                            <p className="mt-2 text-sm text-gray-500">{new Date(event.starts_at).toLocaleString()} - {new Date(event.ends_at).toLocaleString()}</p>
                            <p className="mt-2 text-sm">Seats: {event.available_seats !== null ? event.available_seats : 'Unlimited'}</p>
                            <div className="mt-4 space-x-2">
                                <button
                                    onClick={() => handleDelete(event.id)}
                                    disabled={deletingId === event.id}
                                    className={`px-3 py-1 rounded ${deletingId === event.id ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'text-white bg-red-600 hover:bg-red-700'}`}
                                >
                                    {deletingId === event.id ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyEvents;
