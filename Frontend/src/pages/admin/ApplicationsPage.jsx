import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Search, Filter, FileText, Eye, ChevronLeft, ChevronRight, CheckCircle, XCircle } from 'lucide-react';
import { ApplicationDetailsModal } from '../../components/admin/ApplicationDetailsModal';

const ApplicationsPage = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');

  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = async (p = 1) => {
    setLoading(true);
    try {
      let url = `/applications?page=${p}&limit=15`;
      if (search) url += `&search=${search}`;
      if (filterStatus) url += `&status=${filterStatus}`;
      if (filterType) url += `&type=${filterType}`;
      
      const res = await api.get(url);
      setApplications(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(page); }, [page, search, filterStatus, filterType]);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/applications/${id}/status`, { status });
      fetchApplications(page); // Refresh list
    } catch (error) {
      console.error(error);
      alert('Erreur lors de la mise à jour du statut.');
    }
  };

  const filtered = applications.filter((app) => {
    const q = search.toLowerCase();
    return (
      (app.referenceNumber || '').toLowerCase().includes(q) ||
      (app.applicant?.firstName || '').toLowerCase().includes(q) ||
      (app.applicant?.lastName || '').toLowerCase().includes(q) ||
      (app.desiredProgram || '').toLowerCase().includes(q)
    );
  });

  const statusColors = {
    pending: 'badge-pending',
    consulted: 'badge-in_review',
    in_review: 'badge-in_review',
    validated: 'badge-validated',
    rejected: 'badge-rejected',
    incomplete: 'badge-error',
    email_sent: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  };

  const statusLabels = {
    pending: 'En attente',
    consulted: 'Dossier consulté',
    in_review: 'En révision',
    validated: 'Admis',
    rejected: 'Refusé',
    incomplete: 'Incomplet',
    email_sent: 'E-mail envoyé',
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="section-title text-slate-900 dark:text-slate-100">Gestion des Candidatures</h1>
            <p className="section-subtitle text-slate-500 dark:text-slate-400">{pagination.total || 0} dossiers soumis</p>
          </div>
        </div>

        <div className="card dark:bg-slate-900 dark:border-slate-800 !p-4 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[250px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Rechercher par référence..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>
          
          <select 
            className="input max-w-[200px] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100" 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Tous les types</option>
            <option value="bachelier" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Bachelier</option>
            <option value="parallele" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Admission Parallèle</option>
          </select>

          <select 
            className="input max-w-[200px] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100" 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Tous les statuts</option>
            <option value="pending" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">En attente</option>
            <option value="consulted" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Dossier consulté</option>
            <option value="email_sent" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">E-mail envoyé</option>
            <option value="in_review" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">En révision</option>
            <option value="incomplete" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Incomplet</option>
            <option value="validated" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Validé / Admis</option>
            <option value="rejected" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Refusé</option>
          </select>
        </div>

        <div className="card dark:bg-slate-900 dark:border-slate-800 !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                  {['Référence', 'Candidat', 'Programme', 'Statut', 'Date', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-5 py-3.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" style={{ width: `${60 + Math.random() * 30}%` }} />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-16 text-slate-400 dark:text-slate-500">
                      <FileText size={40} className="mx-auto mb-3 opacity-30" />
                      <p className="font-medium">Aucune candidature trouvée</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-5 py-4 text-sm font-semibold text-slate-900 dark:text-slate-100">{app.referenceNumber}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {app.applicant?.firstName?.[0]}{app.applicant?.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{app.applicant?.firstName} {app.applicant?.lastName}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{app.applicant?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{app.desiredProgram}</td>
                      <td className="px-5 py-4">
                        <span className={`badge ${statusColors[app.status] || 'badge-primary'}`}>{statusLabels[app.status] || app.status}</span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-400 dark:text-slate-500">
                        {new Date(app.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setSelectedApp(app)} className="p-1.5 rounded-lg text-slate-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/50 transition-all" title="Voir le dossier">
                            <Eye size={14} />
                          </button>
                          <button onClick={() => handleUpdateStatus(app._id, 'validated')} className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-all" title="Admettre">
                            <CheckCircle size={14} />
                          </button>
                          <button onClick={() => handleUpdateStatus(app._id, 'rejected')} className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50 transition-all" title="Refuser">
                            <XCircle size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {pagination.pages > 1 && (
            <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">Page {pagination.page} sur {pagination.pages}</p>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-ghost btn-sm dark:border-slate-700 dark:text-slate-300"><ChevronLeft size={14} /></button>
                <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="btn btn-ghost btn-sm dark:border-slate-700 dark:text-slate-300"><ChevronRight size={14} /></button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Application Details */}
        <ApplicationDetailsModal 
          isOpen={!!selectedApp} 
          onClose={() => setSelectedApp(null)} 
          applicationId={selectedApp?._id}
          onStatusUpdate={() => fetchApplications(page)}
          userRole={user?.role}
        />
      </div>
    </AdminLayout>
  );
};

export default ApplicationsPage;
