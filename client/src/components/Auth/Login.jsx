import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginFarmer } from '../../services/authService';

/**
 * Login Component
 * Handles user authentication
 */
function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    console.log('[Login] Form submitted');
    setError('');
    setLoading(true);

    try {
      console.log('[Login] Attempting login with email:', email);
      const result = await loginFarmer(email, password);
      console.log('[Login] Login successful:', result);
      setLoading(false);
      navigate('/');
    } catch (err) {
      const errorMsg = err.message || 'Failed to login';
      setError(errorMsg);
      console.error('[Login] Login error:', err);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full">
        <div className="flex justify-center mb-8">
          <span className="text-4xl font-bold text-primary-600">🌾</span>
        </div>
        
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
          Farmer Schemes Platform
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Login to access government schemes
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white font-medium py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-center text-gray-600 text-sm">
            Don&apos;t have an account?{' '}
            <button
              onClick={() => navigate('/register')}
              className="text-primary-600 font-medium hover:text-primary-700"
            >
              Register here
            </button>
          </p>
        </div>

        <div className="mt-4">
          <p className="text-center text-gray-600 text-xs">
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className="text-primary-600 hover:text-primary-700"
            >
              Forgot password?
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
