import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const API = 'http://localhost:8000/api';

const statusColors = {
  pending:    'bg-yellow-50 text-yellow-700 border-yellow-200',
  validated:  'bg-green-50 text-green-700 border-green-200',
  rejected:   'bg-red-50 text-red-700 border-red-200',
  correction: 'bg-orange-50 text-orange-700 border-orange-200',
};

const statusLabels = {
  pending:    '⏳ En attente',
  validated:  '✅ Validé',
  rejected:   '❌ Refusé',
  correction: '🔄 À corriger',
};

export default function Projects() {
  const { token, user }             = useAuth();
  const [projects, setProjects]     = useState([]);
  const [form, setForm]             = useState({ title: '', description: '', github_link: '' });
  const [file, setFile]             = useState(null);
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]       = useState('');
  const [error, setError]           = useState('');
  const [expanded, setExpanded]     = useState(null);
  const navigate                    = useNavigate();

  // Always use the moodle token — never touch SkillBridge's access_token
  const getHeaders = useCallback(() => ({
    Authorization: `Bearer ${token || localStorage.getItem('moodle_access')}`
  }), [token]);

  // ── fetch projects ─────────────────────────────────────────────────────────
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${API}/academic/projects/my_projects/`, {
        headers: getHeaders()
      });
      setProjects(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Session expirée. Veuillez vous reconnecter.');
      } else {
        setError('Impossible de charger les projets.');
      }
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  // ── submit project ─────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const data = new FormData();
      data.append('title', form.title);
      data.append('description', form.description);
      if (form.github_link) data.append('github_link', form.github_link);
      if (file) data.append('file', file);

      await axios.post(`${API}/academic/projects/`, data, {
        headers: {
          ...getHeaders(),
          'Content-Type': 'multipart/form-data',
        }
      });
      setSuccess('✅ Projet soumis avec succès ! En attente de validation.');
      setForm({ title: '', description: '', github_link: '' });
      setFile(null);
      fetchProjects();
    } catch {
      setError('❌ Erreur lors de la soumission. Vérifiez les champs.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── TEST BUTTON ────────────────────────────────────────────────────────────
  // Passes the moodle student token in URL → Evaluation.jsx uses it directly
  // The SkillBridge admin session in localStorage is NEVER touched
  const handleTest = (projectId) => {
    const moodleToken = token || localStorage.getItem('moodle_access');
    if (!moodleToken) {
      setError('Session expirée. Reconnectez-vous.');
      return;
    }
    const url = `http://localhost:5173/evaluation/${projectId}?moodle_token=${moodleToken}`;
    window.open(url, '_blank');
  };

  // Displayed username — from context or localStorage fallback
  const displayName = user?.username || localStorage.getItem('moodle_username') || '…';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-sm text-gray-500 hover:text-gray-700 transition"
        >
          ← Retour
        </button>
        <span className="text-lg font-semibold text-gray-900">📁 Mes Projets</span>

        {/* Show who is logged in — helps confirm correct user */}
        <span className="ml-2 text-xs bg-green-50 border border-green-200 text-green-700 px-2.5 py-1 rounded-full font-medium">
          👤 {displayName}
        </span>

        <button
          onClick={fetchProjects}
          className="ml-auto text-xs text-gray-400 hover:text-gray-600 transition flex items-center gap-1"
        >
          🔄 Actualiser
        </button>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">

        {/* Alerts */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
            <span>{error}</span>
            {error.includes('expirée') && (
              <button
                onClick={() => navigate('/login')}
                className="ml-3 bg-red-600 text-white px-3 py-1 rounded-lg text-xs hover:bg-red-700 transition"
              >
                Se reconnecter
              </button>
            )}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
            {success}
          </div>
        )}

        {/* Formulaire dépôt */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Déposer un nouveau projet</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text" placeholder="Titre du projet *" required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <textarea
              placeholder="Description du projet *" required rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <input
              type="url" placeholder="Lien GitHub (optionnel)"
              value={form.github_link}
              onChange={e => setForm({ ...form, github_link: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="border border-dashed border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-500">
              <input type="file" onChange={e => setFile(e.target.files[0])} />
            </div>
            <button
              type="submit" disabled={submitting}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              {submitting ? '⏳ Envoi en cours...' : 'Soumettre le projet'}
            </button>
          </form>
        </div>

        {/* Liste projets */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-4">
            Mes projets soumis
            {projects.length > 0 && (
              <span className="ml-2 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-normal">
                {projects.length}
              </span>
            )}
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-7 h-7 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-10 text-center">
              <p className="text-gray-400 text-sm">Aucun projet soumis pour l'instant.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map(p => (
                <div
                  key={p.id}
                  className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition"
                >
                  {/* Header */}
                  <div
                    className="p-5 cursor-pointer"
                    onClick={() => setExpanded(expanded === p.id ? null : p.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900">{p.title}</h3>
                        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{p.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-xs font-medium px-3 py-1 rounded-full border ${statusColors[p.status]}`}>
                          {statusLabels[p.status]}
                        </span>
                        <span className="text-gray-300 text-xs">{expanded === p.id ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {p.teacher_comment && (
                      <div className="mt-3 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
                        <p className="text-xs font-medium text-orange-700 mb-0.5">💬 Commentaire</p>
                        <p className="text-sm text-orange-600">{p.teacher_comment}</p>
                      </div>
                    )}

                    {p.status === 'validated' && expanded !== p.id && (
                      <p className="text-xs text-green-600 mt-2 font-medium">
                        🤖 Évaluation IA disponible — cliquez pour ouvrir
                      </p>
                    )}
                  </div>

                  {/* Expanded */}
                  {expanded === p.id && (
                    <div className="border-t border-gray-100 px-5 pb-5 pt-4 space-y-3">
                      {p.github_link && (
                        <a href={p.github_link} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline"
                          onClick={e => e.stopPropagation()}>
                          🔗 Voir sur GitHub
                        </a>
                      )}

                      <p className="text-xs text-gray-400">
                        Soumis le {new Date(p.created_at).toLocaleDateString('fr-FR', {
                          day: '2-digit', month: 'long', year: 'numeric'
                        })}
                      </p>

                      {p.status === 'validated' && (
                        <div className="pt-2">
                          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-3">
                            <p className="text-xs font-semibold text-blue-800 mb-0.5">🤖 Évaluation IA disponible</p>
                            <p className="text-xs text-blue-600">
                              L'évaluation s'ouvrira avec votre compte{' '}
                              <strong className="text-blue-800">{displayName}</strong>{' '}
                              dans un nouvel onglet.
                            </p>
                          </div>
                          <button
                            onClick={e => { e.stopPropagation(); handleTest(p.id); }}
                            className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium py-2.5 rounded-xl text-sm transition shadow-sm flex items-center justify-center gap-2"
                          >
                            🧪 Passer l'évaluation IA sur SkillBridge
                            <span className="text-blue-200 text-xs">↗ nouvel onglet</span>
                          </button>
                        </div>
                      )}

                      {p.status === 'correction' && (
                        <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3">
                          <p className="text-xs font-semibold text-orange-800">🔄 Corrections requises</p>
                          <p className="text-xs text-orange-600 mt-0.5">Effectuez les corrections et resoumettez.</p>
                        </div>
                      )}

                      {p.status === 'rejected' && (
                        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                          <p className="text-xs font-semibold text-red-800">❌ Projet refusé</p>
                          <p className="text-xs text-red-600 mt-0.5">Soumettez un nouveau projet avec les modifications.</p>
                        </div>
                      )}
                    </div>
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