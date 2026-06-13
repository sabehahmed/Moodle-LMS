import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Courses() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('moodle_access');

  useEffect(() => {
    axios.get('http://localhost:8000/api/academic/modules/', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setModules(res.data))
    .catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <button onClick={() => navigate('/dashboard')} className="text-sm text-gray-500 hover:text-gray-700">← Retour</button>
        <span className="text-lg font-semibold text-gray-900">📖 Mes Cours</span>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-gray-400">Chargement...</p>
        ) : modules.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
            <p className="text-gray-400 text-sm">Aucun module disponible pour l'instant.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {modules.map(mod => (
              <div key={mod.id} className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">{mod.name}</h3>
                  <p className="text-sm text-gray-500">{mod.code}</p>
                </div>
                <span className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-full">
                  {mod.credits} crédits
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}