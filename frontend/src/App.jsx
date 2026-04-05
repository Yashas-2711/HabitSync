import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Navbar from './components/Navbar';

const LoadingScreen = () => (
    <div className="loading-screen">
        <div className="spinner spinner-primary spinner-lg" />
        <p style={{ color: 'var(--text-2)', fontSize: 14 }}>Loading HabitSync…</p>
    </div>
);

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <LoadingScreen />;
    return user ? children : <Navigate to="/login" replace />;
};

function App() {
    const { user, loading } = useAuth();
    if (loading) return <LoadingScreen />;

    return (
        <BrowserRouter>
            {user && <Navbar />}
            <div className="page-wrap">
                <Routes>
                    <Route path="/login"     element={!user ? <Login />    : <Navigate to="/" replace />} />
                    <Route path="/register"  element={!user ? <Register /> : <Navigate to="/" replace />} />
                    <Route path="/"          element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
                    <Route path="*"          element={<Navigate to="/" replace />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;
