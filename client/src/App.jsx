import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

// Components
import FarmerDashboard from './components/Dashboard/FarmerDashboard';
import CropSearch from './components/Crops/CropSearch';
import SchemesList from './components/Schemes/SchemesList';
import ApplicationForm from './components/Applications/ApplicationForm';
import ApplicationsManager from './components/Applications/ApplicationsManager';
import FarmerProfile from './components/Profile/FarmerProfile';
import FAIHelper from './components/AIHelper/FAIHelper';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';

/**
 * Main App Component
 * Root application component with routing
 */
function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-primary-600">🌾</span>
              <span className="text-xl font-semibold text-gray-900">Farmer Schemes Platform</span>
            </div>
            {user && (
              <div className="flex items-center gap-6">
                <a href="/" className="text-gray-700 hover:text-primary-600 font-medium">Dashboard</a>
                <a href="/crops" className="text-gray-700 hover:text-primary-600 font-medium">Crops</a>
                <a href="/schemes" className="text-gray-700 hover:text-primary-600 font-medium">Schemes</a>
                <a href="/applications" className="text-gray-700 hover:text-primary-600 font-medium">Applications</a>
                <div className="flex items-center gap-2 pl-6 border-l border-gray-200">
                  <a href="/profile" className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold hover:bg-primary-700 transition-colors">
                    {user.fullName?.charAt(0).toUpperCase()}
                  </a>
                  <a href="/profile" className="text-sm text-gray-700 hover:text-primary-600 font-medium">{user.fullName}</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          <Route path="/" element={user ? <FarmerDashboard /> : <Navigate to="/login" />} />
          <Route path="/crops" element={<CropSearch />} />
          <Route path="/schemes" element={<SchemesList />} />
          <Route path="/apply/:schemeId" element={user ? <ApplicationForm /> : <Navigate to="/login" />} />
          <Route path="/applications" element={user ? <ApplicationsManager /> : <Navigate to="/login" />} />
          <Route path="/profile" element={user ? <FarmerProfile /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {/* AI Helper Bot */}
      {user && <FAIHelper />}

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-600 text-sm">
            © 2026 Farmer Government Aided Schemes Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
