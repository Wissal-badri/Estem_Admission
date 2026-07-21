import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';
import { Search, Filter, Mail, Eye, ChevronLeft, ChevronRight, Users, GraduationCap, BookOpen } from 'lucide-react';

const ProspectsPage = () => {
  const [prospects, setProspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const [selectedProspect, setSelectedProspect] = useState(null);

  const fetchProspects = async (p = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/prospects?page=${p}&limit=15`);
      setProspects(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProspects(page); }, [page]);

  const filtered = prospects.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.user?.firstName?.toLowerCase().includes(q) ||
      p.user?.lastName?.toLowerCase().includes(q) ||
      p.user?.email?.toLowerCase().includes(q)
    );
  });

  const statusColors = {
    new:         'badge-primary',
    contacted:   'badge-in_review',
    in_progress: 'badge-pending',
    converted:   'badge-validated',
    lost:        'badge-rejected',
  };

  return (
    <AdminLayout>
      <div className="space-y-5 relative">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="section-title">Gestion des Prospects</h1>
            <p className="section-subtitle">{pagination.total || 0} prospects enregistrés</p>
          </div>
        </div>

        {/* Search */}
        <div className="card !p-4 flex items-center gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-300" />
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9"
            />
          </div>
          <button className="btn btn-ghost btn-sm gap-2">
            <Filter size={14} /> Filtres
          </button>
        </div>

        {/* Table */}
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-charcoal-50 bg-charcoal-50/50">
                  {['Prospect', 'Email', 'Téléphone', 'Statut', 'Inscrit le', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-charcoal-400 uppercase tracking-wider px-5 py-3.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-50">
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-4 bg-charcoal-100 rounded animate-pulse" style={{ width: `${60 + Math.random() * 30}%` }} />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-16 text-charcoal-400">
                      <Users size={40} className="mx-auto mb-3 opacity-30" />
                      <p className="font-medium">Aucun prospect trouvé</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p._id} className="hover:bg-charcoal-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {p.user?.firstName?.[0]}{p.user?.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-charcoal-800 text-sm">{p.user?.firstName} {p.user?.lastName}</p>
                            <p className="text-xs text-charcoal-400">{p.desiredProgram || 'Programme non choisi'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-charcoal-600">{p.user?.email}</td>
                      <td className="px-5 py-4 text-sm text-charcoal-500">{p.user?.phone || '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`badge ${statusColors[p.status] || 'badge-primary'}`}>{p.status}</span>
                      </td>
                      <td className="px-5 py-4 text-xs text-charcoal-400">
                        {new Date(p.user?.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setSelectedProspect(p)} className="p-1.5 rounded-lg text-charcoal-400 hover:text-primary-500 hover:bg-primary-50 transition-all" title="Voir le profil">
                            <Eye size={14} />
                          </button>
                          <a href={`mailto:${p.user?.email}`} className="p-1.5 rounded-lg text-charcoal-400 hover:text-blue-500 hover:bg-blue-50 transition-all" title="Envoyer un email">
                            <Mail size={14} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="px-5 py-4 border-t border-charcoal-50 flex items-center justify-between">
              <p className="text-xs text-charcoal-400">
                Page {pagination.page} sur {pagination.pages} ({pagination.total} résultats)
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn btn-ghost btn-sm"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                  disabled={page === pagination.pages}
                  className="btn btn-ghost btn-sm"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Prospect Profile */}
        {selectedProspect && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-charcoal-900/40 backdrop-blur-sm" onClick={() => setSelectedProspect(null)}></div>
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in-up">
              <div className="p-6 border-b border-charcoal-50 flex justify-between items-center bg-charcoal-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-primary-500/30">
                    {selectedProspect.user?.firstName?.[0]}{selectedProspect.user?.lastName?.[0]}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-charcoal-900 font-display">{selectedProspect.user?.firstName} {selectedProspect.user?.lastName}</h2>
                    <p className="text-sm text-charcoal-500">{selectedProspect.user?.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedProspect(null)} className="text-charcoal-400 hover:text-charcoal-600 p-2 bg-white rounded-xl shadow-sm border border-charcoal-100">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-charcoal-50 p-4 rounded-xl border border-charcoal-100/50">
                    <p className="text-xs text-charcoal-400 font-medium mb-1">Téléphone</p>
                    <p className="font-semibold text-charcoal-800">{selectedProspect.user?.phone || 'Non renseigné'}</p>
                  </div>
                  <div className="bg-charcoal-50 p-4 rounded-xl border border-charcoal-100/50">
                    <p className="text-xs text-charcoal-400 font-medium mb-1">Nationalité</p>
                    <p className="font-semibold text-charcoal-800">{selectedProspect.nationality || 'Non renseignée'}</p>
                  </div>
                  <div className="bg-charcoal-50 p-4 rounded-xl border border-charcoal-100/50">
                    <p className="text-xs text-charcoal-400 font-medium mb-1">Date de naissance</p>
                    <p className="font-semibold text-charcoal-800">{selectedProspect.dateOfBirth ? new Date(selectedProspect.dateOfBirth).toLocaleDateString('fr-FR') : 'Non renseignée'}</p>
                  </div>
                  <div className="bg-charcoal-50 p-4 rounded-xl border border-charcoal-100/50">
                    <p className="text-xs text-charcoal-400 font-medium mb-1">Statut</p>
                    <span className={`badge ${statusColors[selectedProspect.status] || 'badge-primary'}`}>{selectedProspect.status}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-bold text-charcoal-900 border-b border-charcoal-100 pb-2 flex items-center gap-2"><GraduationCap size={16} className="text-primary-500" /> Profil Académique</h3>
                  <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                    <div><span className="text-charcoal-400">Lycée :</span> <span className="font-medium">{selectedProspect.highSchoolName || '—'}</span></div>
                    <div><span className="text-charcoal-400">Bac :</span> <span className="font-medium">{selectedProspect.baccalaureateYear || '—'}</span></div>
                    <div><span className="text-charcoal-400">Filière :</span> <span className="font-medium">{selectedProspect.baccalaureateStream || '—'}</span></div>
                    <div><span className="text-charcoal-400">Mention :</span> <span className="font-medium">{selectedProspect.baccalaureateGrade || '—'}</span></div>
                    <div><span className="text-charcoal-400">Diplôme :</span> <span className="font-medium">{selectedProspect.currentDiploma || '—'}</span></div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-bold text-charcoal-900 border-b border-charcoal-100 pb-2 flex items-center gap-2"><BookOpen size={16} className="text-primary-500" /> Intérêt</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-4 text-sm">
                    <div><span className="text-charcoal-400">Programme :</span> <span className="font-medium text-primary-600">{selectedProspect.desiredProgram || '—'}</span></div>
                    <div><span className="text-charcoal-400">Rentrée :</span> <span className="font-medium">{selectedProspect.desiredStartDate || '—'}</span></div>
                    <div className="sm:col-span-2 mt-2">
                      <span className="text-charcoal-400 block mb-1">Motivation :</span> 
                      <p className="font-medium text-charcoal-700 bg-charcoal-50 p-3 rounded-xl whitespace-pre-line text-sm italic">
                        {selectedProspect.motivation || "Aucune motivation fournie."}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
              <div className="p-4 bg-charcoal-50 border-t border-charcoal-100 flex justify-end">
                <button onClick={() => setSelectedProspect(null)} className="btn btn-primary">Fermer</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ProspectsPage;
