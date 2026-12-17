import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReadingsPage from './pages/ReadingsPage';
import ReportsPage from './pages/ReportsPage';
import MyDoctorPage from './pages/MyDoctorPage';
import PatientsPage from './pages/PatientsPage';
import { getSession, saveSession, clearSession } from './utils/session';

export default function App() {
  const [user, setUser] = useState(getSession()?.user ?? null);

  function handleLogin(session) {
    saveSession(session);
    setUser(session.user);
  }

  function handleLogout() {
    clearSession();
    setUser(null);
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="/register" element={<RegisterPage onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <main className="container">
        {user.role === 'doctor' ? (
          <Routes>
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="*" element={<Navigate to="/patients" replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/readings" element={<ReadingsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/my-doctor" element={<MyDoctorPage />} />
            <Route path="*" element={<Navigate to="/readings" replace />} />
          </Routes>
        )}
      </main>
    </>
  );
}
