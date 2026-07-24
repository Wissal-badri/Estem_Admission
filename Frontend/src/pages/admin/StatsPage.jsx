import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, FileText, CheckCircle, TrendingUp, Bot, ArrowUpRight } from 'lucide-react';

const StatsPage = () => {
  const [overview, setOverview] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [overviewRes, programsRes] = await Promise.all([
          api.get('/stats/overview'),
          api.get('/stats/programs')
        ]);
        setOverview(overviewRes.data.data);
        setPrograms(programsRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !overview) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="spinner w-8 h-8" />
        </div>
      </AdminLayout>
    );
  }

  const kpis = [
    { title: 'Total Prospects', value: overview.totalProspects, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100' },
    { title: 'Candidatures', value: overview.totalApplications, icon: FileText, color: 'text-primary-500', bg: 'bg-primary-50', border: 'border-primary-100' },
    { title: 'Admis', value: overview.validatedApplications, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100' },
    { title: 'Taux de Conversion', value: `${overview.conversionRate}%`, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50', border: 'border-purple-100' },
    { title: 'Conversations IA', value: overview.totalConversations, icon: Bot, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-100' },
  ];

  const COLORS = ['#F97316', '#3B82F6', '#10B981', '#8B5CF6', '#F43F5E', '#06B6D4'];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="section-title text-slate-900 dark:text-slate-100">Tableau de Bord Statistiques</h1>
          <p className="section-subtitle text-slate-500 dark:text-slate-400">Aperçu des performances de recrutement ESTEM</p>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {kpis.map((kpi, i) => (
            <div key={i} className={`card dark:bg-slate-900 dark:border-slate-800 !p-5 ${kpi.border} border hover:shadow-lg transition-all group`}>
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl ${kpi.bg} dark:bg-slate-800 ${kpi.color} group-hover:scale-110 transition-transform`}>
                  <kpi.icon size={22} />
                </div>
                <span className="flex items-center text-xs font-semibold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/40">
                  +12% <ArrowUpRight size={12} className="ml-0.5" />
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">{kpi.title}</p>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100 font-display">{kpi.value}</h3>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <div className="card dark:bg-slate-900 dark:border-slate-800 lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display mb-6">Candidatures par Programme</h2>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={programs} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                  <XAxis dataKey="_id" tick={{ fontSize: 12, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <RechartsTooltip 
                    cursor={{ fill: 'rgba(248,250,252,0.05)' }}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #334155', background: '#0f172a', color: '#f8fafc' }}
                  />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={50}>
                    {programs.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Mini Stats Column */}
          <div className="space-y-6">
            <div className="card bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0 shadow-lg">
              <h2 className="text-lg font-bold font-display mb-2 text-white">Nouveaux Prospects</h2>
              <p className="text-slate-300 text-sm mb-6">Inscrits ce mois-ci</p>
              <div className="flex items-end gap-3">
                <span className="text-5xl font-bold font-display">{overview.newProspectsThisMonth}</span>
                <span className="text-emerald-400 text-sm font-medium mb-1.5 flex items-center">
                  <ArrowUpRight size={14} /> +8%
                </span>
              </div>
            </div>

            <div className="card dark:bg-slate-900 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 font-display mb-4">Aperçu des Statuts</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-600 dark:text-slate-300">En révision / Attente</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{overview.pendingApplications}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${(overview.pendingApplications / Math.max(1, overview.totalApplications)) * 100}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Admis</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{overview.validatedApplications}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(overview.validatedApplications / Math.max(1, overview.totalApplications)) * 100}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-600 dark:text-slate-300">Refusés</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">{overview.rejectedApplications}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div className="bg-red-400 h-2 rounded-full" style={{ width: `${(overview.rejectedApplications / Math.max(1, overview.totalApplications)) * 100}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default StatsPage;
