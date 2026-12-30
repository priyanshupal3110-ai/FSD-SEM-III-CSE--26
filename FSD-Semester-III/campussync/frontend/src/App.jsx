import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

// Har protected request ke saath token bhejo
const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // Auth states
  const [isLogin, setIsLogin] = useState(true);
  const [authForm, setAuthForm] = useState({
    name: '',
    rollNo: '',
    email: '',
    password: '',
  });

  // Event states
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState('');
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    date: '',
    venue: '',
    category: 'Tech',
    maxSeats: 100,
  });

  // Participants modal state (Admin)
  const [participants, setParticipants] = useState([]);
  const [selectedEventTitle, setSelectedEventTitle] = useState('');
  const [showParticipants, setShowParticipants] = useState(false);

  // Fetch events
  const fetchEvents = async (selectedCat = category) => {
    try {
      const url = selectedCat
        ? `${API_URL}/events?category=${selectedCat}`
        : `${API_URL}/events`;
      const res = await axios.get(url);
      setEvents(res.data);
    } catch (err) {
      console.error('Error fetching events:', err);
    }
  };

  useEffect(() => {
    if (user) fetchEvents();
  }, [user, category]);

  // Handle Login / Register
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        const res = await axios.post(`${API_URL}/auth/login`, {
          email: authForm.email,
          password: authForm.password,
        });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
      } else {
        await axios.post(`${API_URL}/auth/register`, authForm);
        alert('Registration successful! Ab login karo.');
        setIsLogin(true);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Something went wrong');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Token expire ho gaya ho toh logout karo
  const handleApiError = (err, fallback) => {
    if (err.response?.status === 401) handleLogout();
    alert(err.response?.data?.error || fallback);
  };

  // Admin: Create Event
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/events`, eventForm, authHeader());
      alert('Event created!');
      setEventForm({
        title: '',
        description: '',
        date: '',
        venue: '',
        category: 'Tech',
        maxSeats: 100,
      });
      fetchEvents();
    } catch (err) {
      handleApiError(err, 'Failed to create event');
    }
  };

  // Student: Join Event
  const handleJoinEvent = async (eventId) => {
    try {
      await axios.post(`${API_URL}/events/${eventId}/join`, {}, authHeader());
      alert('Event mein registration ho gaya!');
    } catch (err) {
      handleApiError(err, 'Registration failed');
    }
  };

  // Admin: View Participants
  const handleViewParticipants = async (eventId, title) => {
    try {
      const res = await axios.get(`${API_URL}/events/${eventId}/participants`, authHeader());
      setParticipants(res.data);
      setSelectedEventTitle(title);
      setShowParticipants(true);
    } catch (err) {
      handleApiError(err, 'Error loading participants');
    }
  };

  // --- LOGIN / REGISTER SCREEN ---
  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>CampusSync</h1>
          <p className="subtitle">College Event & Club Portal</p>
          <h2>{isLogin ? 'Login' : 'Create Account'}</h2>

          <form onSubmit={handleAuthSubmit}>
            {!isLogin && (
              <>
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Roll Number"
                  required
                  value={authForm.rollNo}
                  onChange={(e) => setAuthForm({ ...authForm, rollNo: e.target.value })}
                />
              </>
            )}

            <input
              type="email"
              placeholder="College Email"
              required
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              required
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            />

            <button type="submit" className="btn-primary">
              {isLogin ? 'Login' : 'Register'}
            </button>
          </form>

          <p className="toggle-text">
            {isLogin ? "Account nahi hai? " : "Pehle se account hai? "}
            <span onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? 'Register karo' : 'Login karo'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // Student ko sirf upcoming events, admin ko saare
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const visibleEvents =
    user.role === 'admin' ? events : events.filter((ev) => ev.date.slice(0, 10) >= today);

  // --- MAIN DASHBOARD ---
  return (
    <div className="app-container">
      <header className="navbar">
        <h2>CampusSync</h2>
        <div className="nav-right">
          <span className="user-badge">
            {user.name} ({user.role.toUpperCase()})
          </span>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">
        {/* Admin Panel: Add Event */}
        {user.role === 'admin' && (
          <section className="admin-box">
            <h3>+ Create New College Event</h3>
            <form onSubmit={handleCreateEvent} className="event-form">
              <input
                type="text"
                placeholder="Event Title"
                required
                value={eventForm.title}
                onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              />
              <input
                type="text"
                placeholder="Venue (e.g., Auditorium)"
                required
                value={eventForm.venue}
                onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
              />
              <input
                type="date"
                required
                value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
              />
              <select
                value={eventForm.category}
                onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
              >
                <option value="Tech">Tech</option>
                <option value="Cultural">Cultural</option>
                <option value="Sports">Sports</option>
                <option value="Workshop">Workshop</option>
              </select>
              <input
                type="number"
                placeholder="Max Seats"
                value={eventForm.maxSeats}
                onChange={(e) => setEventForm({ ...eventForm, maxSeats: e.target.value })}
              />
              <textarea
                placeholder="Event Description"
                required
                value={eventForm.description}
                onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
              />
              <button type="submit" className="btn-primary">
                Add Event
              </button>
            </form>
          </section>
        )}

        {/* Filter Bar */}
        <div className="filter-bar">
          <h3>{user.role === 'admin' ? 'All Events' : 'Upcoming Events'}</h3>
          <div className="filter-buttons">
            {['', 'Tech', 'Cultural', 'Sports', 'Workshop'].map((cat) => (
              <button
                key={cat || 'All'}
                className={category === cat ? 'filter-btn active' : 'filter-btn'}
                onClick={() => setCategory(cat)}
              >
                {cat || 'All'}
              </button>
            ))}
          </div>
        </div>

        {/* Events Grid */}
        <div className="events-grid">
          {visibleEvents.length === 0 ? (
            <p>Koi event nahi mila.</p>
          ) : (
            visibleEvents.map((ev) => (
              <div key={ev._id} className="event-card">
                <span className="tag">{ev.category}</span>
                <h4>{ev.title}</h4>
                <p className="desc">{ev.description}</p>
                <div className="meta">
                  <span>📅 {new Date(ev.date).toLocaleDateString()}</span>
                  <span>📍 {ev.venue}</span>
                  <span>🪑 Seats: {ev.maxSeats}</span>
                </div>

                {user.role === 'student' ? (
                  <button
                    onClick={() => handleJoinEvent(ev._id)}
                    className="btn-primary"
                  >
                    Register Now
                  </button>
                ) : (
                  <button
                    onClick={() => handleViewParticipants(ev._id, ev.title)}
                    className="btn-secondary"
                  >
                    View Participants
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </main>

      {/* Participants Modal (Admin) */}
      {showParticipants && (
        <div className="modal-overlay" onClick={() => setShowParticipants(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Participants — {selectedEventTitle}</h3>
            {participants.length === 0 ? (
              <p>Abhi kisi student ne register nahi kiya hai.</p>
            ) : (
              <ul>
                {participants.map((p) => (
                  <li key={p._id}>
                    <strong>{p.studentId?.name}</strong> ({p.studentId?.rollNo}) — {p.studentId?.email}
                  </li>
                ))}
              </ul>
            )}
            <button onClick={() => setShowParticipants(false)} className="btn-logout">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
