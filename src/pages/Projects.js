import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const statusColors = {
  pending:    'bg-yellow-50 text-yellow-700',
  validated:  'bg-green-50 text-green-700',
  rejected:   'bg-red-50 text-red-700',
  correction: 'bg-orange-50 text-orange-700',
};

const statusLabels = {
  pending:    '⏳ En attente',
  validated:  '✅ Validé',
  rejected:   '❌ Refusé',
  correction: '🔄 À corriger',
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', github_link: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const token = localStorage.getItem('moodle_access');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchProjects = () => {
    axios.get('http://localhost:8000/api/academic/projects/my_projects/', { headers })
      .then(res => setProjects(res.data))
      .catch(console.error);
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const data = new FormData();
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('github_link', form.github_link);
    if (file) data.append('file', file);

    try {
      await axios.post('http://localhost:8000/api/academic/projects/', data, {
        headers: { ...headers, 'Content-Type': 'multipart/form-data' }
      });
      setSuccess('✅ Projet soumis ! En attente de validation.');
      setForm({ title: '', description: '', github_link: '' });
      setFile(null);
      fetchProjects();
    } catch {
      setError('❌ Erreur lors de la soumission.');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = (projectId) => {
    // Redirige vers CampusLink evaluation avec le token
    const token = localStorage.getItem('moodle_access');
    window.location.href = `http://localhost:5173/evaluation/${projectId}?token=${token}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <button onClick={() => navigate('/dashboard')} className="text-sm text-gray-500 hover:text-gray-700">← Retour</button>
        <span className="text-lg font-semibold text-gray-900">📁 Mes Projets</span>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">

        {/* Formulaire dépôt */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Déposer un nouveau projet</h2>

          {success && <p className="text-green-600 text-sm mb-3">{success}</p>}
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Titre du projet *"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <textarea
              placeholder="Description du projet *"
              required
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <input
              type="url"
              placeholder="Lien GitHub (optionnel)"
              value={form.github_link}
              onChange={e => setForm({ ...form, github_link: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="border border-dashed border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-500">
              <input type="file" onChange={e => setFile(e.target.files[0])} />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              {loading ? 'Envoi en cours...' : 'Soumettre le projet'}
            </button>
          </form>
        </div>

        {/* Liste projets */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-4">Mes projets soumis</h2>
          {projects.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
              <p className="text-gray-400 text-sm">Aucun projet soumis pour l'instant.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map(p => (
                <div key={p.id} className="bg-white border border-gray-200 rounded-2xl p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-medium text-gray-900">{p.title}</h3>
                      <p className="text-sm text-gray-500 mt-0.5">{p.description}</p>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full ml-4 whitespace-nowrap ${statusColors[p.status]}`}>
                      {statusLabels[p.status]}
                    </span>
                  </div>

                  {p.teacher_comment && (
                    <p className="text-sm text-orange-600 bg-orange-50 rounded-lg px-3 py-2 mt-2">
                      💬 {p.teacher_comment}
                    </p>
                  )}

                  {p.github_link && (
                    <a href={p.github_link} target="_blank" rel="noreferrer"
                      className="text-xs text-blue-500 hover:underline mt-2 inline-block">
                      🔗 Voir sur GitHub
                    </a>
                  )}

                  {/* Bouton TEST — seulement si validé */}
                  {p.status === 'validated' && (
                    <button
                      onClick={() => handleTest(p.id)}
                      className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-xl text-sm transition"
                    >
                      🧪 Tester le projet sur CampusLink
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}