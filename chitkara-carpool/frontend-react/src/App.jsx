import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import FindRidePage from './pages/FindRidePage';
import PostRidePage from './pages/PostRidePage';
import RideDetailsPage from './pages/RideDetailsPage';
import MyRidesPage from './pages/MyRidesPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import PaymentPage from './pages/PaymentPage';
import LogoutPage from './pages/LogoutPage';

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('currentUser'));
    } catch {
      return null;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('carpool:unauthorized', onUnauthorized);
    return () => window.removeEventListener('carpool:unauthorized', onUnauthorized);
  }, []);

  const toggleTheme = () => setDark((prev) => !prev);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage onLogin={setUser} dark={dark} toggleTheme={toggleTheme} />
          )
        }
      />
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage onLogin={setUser} dark={dark} toggleTheme={toggleTheme} />
          )
        }
      />
      <Route
        path="/signup"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage signup onLogin={setUser} dark={dark} toggleTheme={toggleTheme} />
          )
        }
      />
      <Route
        path="/logout"
        element={
          user ? (
            <LogoutPage user={user} onConfirmLogout={logout} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/*"
        element={
          user ? (
            <Layout user={user} logout={logout} dark={dark} toggleTheme={toggleTheme}>
              <Routes>
                <Route path="/dashboard" element={<DashboardPage user={user} />} />
                <Route path="/find" element={<FindRidePage />} />
                <Route path="/post" element={<PostRidePage user={user} />} />
                <Route path="/ride/:id" element={<RideDetailsPage />} />
                <Route path="/my-rides" element={<MyRidesPage />} />
                <Route path="/profile" element={<ProfilePage user={user} onUserUpdate={setUser} />} />
                <Route
                  path="/settings"
                  element={
                    <SettingsPage
                      user={user}
                      onUserUpdate={setUser}
                      dark={dark}
                      toggleTheme={toggleTheme}
                    />
                  }
                />
                <Route path="/payment" element={<PaymentPage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Layout>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
    </Routes>
  );
}

export default App;
