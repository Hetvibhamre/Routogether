import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.js';
import { ThemeProvider } from './context/ThemeContext.js';
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';

// Pages
import { LandingPage } from './pages/LandingPage.js';
import { DiscoverPage } from './pages/DiscoverPage.js';
import { CreateGroupPage } from './pages/CreateGroupPage.js';
import { GroupDetailsPage } from './pages/GroupDetailsPage.js';
import { CompareFaresPage } from './pages/CompareFaresPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { AdminPage } from './pages/AdminPage.js';
import { AuthPage } from './pages/AuthPage.js';
import { BookingDetailsPage } from './pages/BookingDetailsPage.js';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen flex flex-col bg-brand-cloud dark:bg-slate-950 text-brand-charcoal dark:text-slate-100 font-sans selection:bg-brand-saffron/20 selection:text-brand-midnight transition-colors duration-200">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/discover" element={<DiscoverPage />} />
                <Route path="/create-group" element={<CreateGroupPage />} />
                <Route path="/groups/:id" element={<GroupDetailsPage />} />
                <Route path="/compare" element={<CompareFaresPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/bookings/:id" element={<BookingDetailsPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
