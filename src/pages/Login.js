import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [destination, setDestination] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (dest) => {
    setError('');
    setLoading(true);
    setDestination(dest);
    try {
      await login(username, password);
      if (dest === 'moodle') {
        navigate('/dashboard');
      } else {
        window.location.href = 'http://localhost:5173/dashboard';
      }
    } catch {
      setError("Nom d'utilisateur ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-lg">🎓</div>
          <span className="text-xl font-semibold text-gray-900">skill<span className="text-blue-600">Bridge</span></span>
        </div>

        {/* Badges */}
        <div className="flex gap-2 justify-center mb-6">
          <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">Plateforme sécurisée</span>
          <span className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-full">Étudiants tunisiens</span>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Champs */}
        <div className="space-y-4 mb-6">
          <input
            type="text"
            placeholder="Nom d'utilisateur"
            value={username}
            onChange={e => setUsername(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* 2 boutons */}
        <div className="space-y-3">
          <button
            onClick={() => handleLogin('moodle')}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-xl text-sm transition disabled:opacity-50"
          >
            {loading && destination === 'moodle' ? 'Connexion...' : '📚 Espace Académique (Moodle)'}
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400">ou</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          <button
            onClick={() => handleLogin('skillBridge')}
            disabled={loading}
            className="w-full border border-gray-200 hover:bg-gray-50 text-gray-800 font-medium py-2.5 rounded-xl text-sm transition disabled:opacity-50"
          >
            {loading && destination === 'skillBridge' ? 'Connexion...' : '🎓 skillBridge (Badges & Évaluations)'}
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Pas encore de compte ?{' '}
          <a href="http://localhost:5173/register" className="text-blue-600 hover:underline">S'inscrire</a>
        </p>
      </div>
    </div>
  );
}