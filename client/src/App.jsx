import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ReportView from './components/ReportView';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReadingsPage from './pages/ReadingsPage';
import MyDoctorPage from './pages/MyDoctorPage';
import PatientsPage from './pages/PatientsPage';

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));

  function handleLogin({ token, user }) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  }

  function handleLogout() {
    localStorage.clear();
    setUser(null);
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/register" element={<RegisterPage onLogin={handleLogin} />} />
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <main>
        {user.role === 'doctor' ? (
          <PatientsPage />
        ) : (
          <Routes>
            <Route path="/readings" element={<ReadingsPage />} />
            <Route path="/reports" element={<ReportView basePath="/reports" />} />
            <Route path="/my-doctor" element={<MyDoctorPage />} />
            <Route path="*" element={<Navigate to="/readings" />} />
          </Routes>
        )}
      </main>
    </>
  );
}
