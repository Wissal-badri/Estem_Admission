import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Users, FileText, CheckCircle2, MessageSquare, BarChart2,
  ArrowUpRight, Activity, Plus, Trash2, Copy, Check, Key, ShieldAlert, X, Eye, EyeOff
} from 'lucide-react';
import {
  LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import toast from 'react-hot-toast';

/**
 * AdminDashboardPage — The main admin and commercial home screen.
 * Displays KPI cards, detailed curves chart, and user management (admin only).
 */
const AdminDashboardPage = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [loading, setLoading] = useState(true);

  // User Management State (admin only)
  const [users, setUsers] = useState([]);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  
  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  // Form State
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formRole, setFormRole] = useState('commercial');
  const [formPassword, setFormPassword] = useState('');
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchStats = async () => {
    try {
      const [ov, mo] = await Promise.all([
        api.get('/stats/overview'),
        api.get('/stats/monthly'),
      ]);
      setOverview(ov.data.data);
      setMonthly(mo.data.data);
    } catch (err) {
      console.error('Error fetching statistics:', err);
    }
  };

  const fetchUsers = async () => {
    if (user?.role !== 'admin') return;
    setFetchingUsers(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setFetchingUsers(false);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchUsers()]);
      setLoading(false);
    };
    initData();
  }, [user]);

  const MONTHS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];

  // Shape monthly data for recharts
  const monthlyChartData = (() => {
    if (!monthly) return [];
    const map = {};
    
    const getEntry = (year, month) => {
      const key = `${year}-${month}`;
      if (!map[key]) {
        map[key] = {
          name: `${MONTHS[month - 1]} ${year.toString().slice(-2)}`,
          inscrits: 0,
          inProgress: 0,
          validated: 0
        };
      }
      return map[key];
    };

    monthly.enrolled?.forEach(({ _id, count }) => {
      getEntry(_id.year, _id.month).inscrits = count;
    });
    
    monthly.inProgress?.forEach(({ _id, count }) => {
      getEntry(_id.year, _id.month).inProgress = count;
    });
    
    monthly.validated?.forEach(({ _id, count }) => {
      getEntry(_id.year, _id.month).validated = count;
    });
    
    return Object.values(map);
  })();

  const kpis = overview ? [
    { label: 'Total Prospects', value: overview.totalProspects, icon: Users, color: 'orange', change: `+${overview.newProspectsThisMonth} ce mois` },
    { label: 'Candidatures', value: overview.totalApplications, icon: FileText, color: 'blue', change: `${overview.pendingApplications} en attente` },
    { label: 'Validées', value: overview.validatedApplications, icon: CheckCircle2, color: 'green', change: `${overview.conversionRate}% de conversion` },
    { label: 'Conversations IA', value: overview.totalConversations, icon: MessageSquare, color: 'purple', change: 'sessions actives' },
  ] : [];

  const colorMap = {
    orange: { icon: 'text-orange-500', bg: 'bg-orange-50', badge: 'text-orange-600' },
    blue:   { icon: 'text-blue-500',   bg: 'bg-blue-50',   badge: 'text-blue-600' },
    green:  { icon: 'text-emerald-500', bg: 'bg-emerald-50', badge: 'text-emerald-600' },
    purple: { icon: 'text-violet-500', bg: 'bg-violet-50', badge: 'text-violet-600' },
  };

  const handleGeneratePassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#';
    let pass = '';
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormPassword(pass);
    toast.success('Mot de passe temporaire généré !');
  };

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    if (!formFirstName || !formLastName || !formEmail || !formPassword) {
      toast.error('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    try {
      await api.post('/users', {
        firstName: formFirstName,
        lastName: formLastName,
        email: formEmail,
        phone: formPhone,
        role: formRole,
        password: formPassword,
      });

      // Save credentials for display modal
      setCreatedCredentials({ email: formEmail, password: formPassword });
      
      // Close creation form, open confirm modal
      setIsCreateModalOpen(false);
      setIsConfirmModalOpen(true);
      
      // Refresh users list
      fetchUsers();
      
      // Reset form
      setFormFirstName('');
      setFormLastName('');
      setFormEmail('');
      setFormPhone('');
      setFormRole('commercial');
      setFormPassword('');
    } catch (err) {
      toast.error(err.message || 'Impossible de créer le compte.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return;
    try {
      await api.delete(`/users/${userId}`);
      toast.success('Compte supprimé avec succès.');
      setUsers(users.filter((u) => u._id !== userId));
    } catch (err) {
      toast.error(err.message || 'Impossible de supprimer cet utilisateur.');
    }
  };

  const handleCopyCredentials = () => {
    if (!createdCredentials) return;
    navigator.clipboard.writeText(`Email: ${createdCredentials.email}\nMot de passe: ${createdCredentials.password}`);
    setCopied(true);
    toast.success('Identifiants copiés dans le presse-papiers !');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="spinner w-8 h-8" />
            <p className="text-slate-500 text-sm">Chargement des statistiques...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="section-title">Tableau de bord</h1>
            <p className="section-subtitle">Vue d'ensemble et gestion de la plateforme d'admission ESTEM</p>
          </div>
          {user?.role === 'admin' && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn btn-primary"
            >
              <Plus size={16} /> Ajouter un commercial / admin
            </button>
          )}
        </div>

        {/* ── KPI Cards ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {kpis.map(({ label, value, icon: Icon, color, change }) => {
            const cls = colorMap[color];
            return (
              <div key={label} className="stat-card">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl ${cls.bg} flex items-center justify-center`}>
                    <Icon size={18} className={cls.icon} />
                  </div>
                  <ArrowUpRight size={14} className="text-slate-400" />
                </div>
                <p className="text-3xl font-bold text-slate-950 font-display mb-1">{value?.toLocaleString() ?? '—'}</p>
                <p className="text-sm text-slate-500 font-medium mb-2">{label}</p>
                <div className={`text-xs font-semibold ${cls.badge} bg-opacity-10`}>
                  {change}
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-slate-950 font-display">Courbes d'évolution des candidatures</h3>
              <p className="text-xs text-slate-500 mt-0.5">Données de suivi mensuelles (12 derniers mois)</p>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Activity size={13} className="text-primary-500 animate-pulse" /> En temps réel
            </div>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F8" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9898C0' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9898C0' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12, backgroundColor: 'var(--card-bg)', color: 'var(--text-primary)' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                
                {/* 3 requested curves */}
                <Line type="monotone" dataKey="inProgress" stroke="#F05A1E" strokeWidth={2.5} dot={{ r: 3, fill: '#F05A1E' }} name="Prospects en cours" />
                <Line type="monotone" dataKey="inscrits" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3, fill: '#10B981' }} name="Étudiants inscrits" />
                <Line type="monotone" dataKey="validated" stroke="#3B82F6" strokeWidth={2.5} dot={{ r: 3, fill: '#3B82F6' }} name="Dossiers validés" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── User List (Admins & Commercials, Admin only) ───────────── */}
        {user?.role === 'admin' && (
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-semibold text-slate-950 font-display">Gestion des Utilisateurs</h3>
                <p className="text-xs text-slate-500 mt-0.5">Liste des comptes collaborateurs et administrateurs</p>
              </div>
            </div>
            {fetchingUsers ? (
              <div className="flex items-center justify-center py-10">
                <div className="spinner w-6 h-6" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                      <th className="pb-3 pr-4">Nom complet</th>
                      <th className="pb-3 pr-4">Email</th>
                      <th className="pb-3 pr-4">Téléphone</th>
                      <th className="pb-3 pr-4">Rôle</th>
                      <th className="pb-3 pr-4">Statut MDP</th>
                      <th className="pb-3 pr-4">Date de création</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {users.map((u) => (
                      <tr key={u._id} className="text-slate-800">
                        <td className="py-3.5 pr-4 font-semibold">{u.firstName} {u.lastName}</td>
                        <td className="py-3.5 pr-4 truncate max-w-[180px]" title={u.email}>{u.email}</td>
                        <td className="py-3.5 pr-4">{u.phone || '—'}</td>
                        <td className="py-3.5 pr-4">
                          <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-in_review'}`}>
                            {u.role === 'admin' ? 'Admin' : u.role === 'commercial' ? 'Commercial' : 'Prospect'}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          {u.mustChangePassword ? (
                            <span className="text-xs text-amber-500 font-semibold flex items-center gap-1">
                              ⚠️ Temporaire
                            </span>
                          ) : (
                            <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                              ✅ Défini
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-500">
                          {new Date(u.createdAt).toLocaleDateString('fr-FR', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => handleDeleteUser(u._id)}
                            disabled={u.email === 'admin@estem.ma' || u._id === user._id}
                            className="p-1.5 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                            title="Supprimer le compte"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && (
                  <p className="text-center text-slate-500 py-8">Aucun collaborateur trouvé.</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Modal 1: Create User (Admin Only) ─────────────────────────── */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-charcoal-900/40 backdrop-blur-sm" onClick={() => setIsCreateModalOpen(false)}></div>
          <div className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-xl overflow-hidden animate-fade-in-up border border-white/20">
            {/* Modal Header */}
            <div className="px-8 py-6 border-b border-charcoal-50 flex items-center justify-between bg-gradient-to-b from-charcoal-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary-50 text-primary-600">
                  <Plus size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-display text-charcoal-900">Créer un collaborateur</h3>
                  <p className="text-xs text-charcoal-400 font-medium">Ajouter un nouveau membre à l'équipe</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 rounded-xl text-charcoal-400 hover:text-charcoal-700 hover:bg-charcoal-50 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateUserSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Prénom <span className="text-primary-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formFirstName}
                    onChange={(e) => setFormFirstName(e.target.value)}
                    placeholder="Ex: Omar"
                    className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Nom <span className="text-primary-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formLastName}
                    onChange={(e) => setFormLastName(e.target.value)}
                    placeholder="Ex: Alaoui"
                    className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-charcoal-700">Adresse email <span className="text-primary-500">*</span></label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="nom.prenom@estem.ma"
                  className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Téléphone</label>
                  <input
                    type="tel"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+212 6..."
                    className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Rôle <span className="text-primary-500">*</span></label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none font-medium"
                  >
                    <option value="commercial">Commercial</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-charcoal-700">Mot de passe temporaire <span className="text-primary-500">*</span></label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <input
                      type={showFormPassword ? 'text' : 'password'}
                      required
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      placeholder="Saisissez ou générez un mot de passe"
                      className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 pl-4 pr-11 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-mono text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowFormPassword(!showFormPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-primary-500 transition-colors p-1"
                    >
                      {showFormPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="flex items-center gap-2 px-4 py-3 bg-charcoal-50 text-charcoal-700 hover:bg-charcoal-100 rounded-xl font-semibold transition-colors border border-charcoal-200"
                    title="Générer automatiquement"
                  >
                    <Key size={16} /> Générer
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 mt-6 border-t border-charcoal-50">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl text-charcoal-600 font-semibold hover:bg-charcoal-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-lg shadow-primary-500/30 border-0 px-8 py-2.5 rounded-xl font-bold transition-all hover:-translate-y-0.5"
                >
                  Créer le compte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal 2: Confirm Account Credentials & Copy ──────────────── */}
      {isConfirmModalOpen && createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden p-6 animate-fade-in-up">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
            </div>

            <h3 className="text-xl font-bold font-display text-center text-slate-950 mb-2">
              Compte créé avec succès !
            </h3>
            <p className="text-xs text-slate-500 text-center mb-5 leading-relaxed">
              Veuillez transmettre ces identifiants de connexion au collaborateur. Lors de sa première connexion, il sera forcé de changer ce mot de passe.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 mb-5">
              <div>
                <span className="text-xs text-slate-500 block font-medium">Adresse email</span>
                <span className="text-sm font-semibold text-slate-900">{createdCredentials.email}</span>
              </div>
              <div className="border-t border-slate-200 pt-2.5">
                <span className="text-xs text-slate-500 block font-medium">Mot de passe temporaire</span>
                <span className="text-sm font-mono font-semibold text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded">
                  {createdCredentials.password}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleCopyCredentials}
                className="btn btn-ghost flex-1 flex items-center justify-center gap-2"
              >
                {copied ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                {copied ? 'Copié !' : 'Copier les accès'}
              </button>
              <button
                onClick={() => setIsConfirmModalOpen(false)}
                className="btn btn-primary flex-1"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboardPage;
