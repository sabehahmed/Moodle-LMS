import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <span className="text-lg font-semibold text-gray-900">📚 Espace Académique</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">👤 {user?.username}</span>
          <button onClick={() => { logout(); navigate('/login'); }}
            className="text-sm text-red-500 hover:underline">
            Déconnexion
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Bonjour, {user?.first_name || user?.username} 👋</h1>
        <p className="text-gray-500 text-sm mb-8">Bienvenue dans votre espace académique.</p>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            onClick={() => navigate('/courses')}
            className="bg-white border border-gray-200 rounded-2xl p-6 cursor-pointer hover:shadow-md transition"
          >
            <div className="text-3xl mb-3">📖</div>
            <h2 className="font-medium text-gray-900 mb-1">Mes Cours</h2>
            <p className="text-sm text-gray-500">Accéder aux modules et supports</p>
          </div>

          <div
            onClick={() => navigate('/projects')}
            className="bg-white border border-gray-200 rounded-2xl p-6 cursor-pointer hover:shadow-md transition"
          >
            <div className="text-3xl mb-3">📁</div>
            <h2 className="font-medium text-gray-900 mb-1">Déposer un Projet</h2>
            <p className="text-sm text-gray-500">Soumettre et tester vos projets</p>
          </div>

          <div
            onClick={() => window.location.href = 'http://localhost:5173/dashboard'}
            className="bg-white border border-blue-200 rounded-2xl p-6 cursor-pointer hover:shadow-md transition"
          >
            <div className="text-3xl mb-3">🏆</div>
            <h2 className="font-medium text-blue-700 mb-1">Mes Badges</h2>
            <p className="text-sm text-gray-500">Voir vos badges sur CampusLink</p>
          </div>
        </div>
      </div>
    </div>
  );
}
