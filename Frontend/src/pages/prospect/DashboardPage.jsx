import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MainLayout from '../../layouts/MainLayout';
import api from '../../services/api';
import {
  FileText, Clock, CheckCircle2, XCircle, Upload,
  MessageSquare, ArrowRight, TrendingUp, Bell, Sparkles, BookOpen
} from 'lucide-react';

/**
 * ProspectDashboardPage — The home screen after a prospect logs in.
 * Shows: application status card, quick actions, and a welcome section.
 */
const ProspectDashboardPage = () => {
  const { user } = useAuth();
  const [application, setApplication] = useState(null);
  const [loadingApp, setLoadingApp] = useState(true);

  useEffect(() => {
    api.get('/applications/my')
      .then((res) => setApplication(res.data.data))
      .catch(() => setApplication(null))
      .finally(() => setLoadingApp(false));
  }, []);

  const statusConfig = {
    pending:    { label: 'En attente',       color: 'badge-pending',  icon: Clock,         bg: 'bg-amber-50',    border: 'border-amber-100' },
    in_review:  { label: 'En cours d\'examen', color: 'badge-in_review', icon: TrendingUp,  bg: 'bg-blue-50',     border: 'border-blue-100' },
    validated:  { label: 'Validé ✓',         color: 'badge-validated', icon: CheckCircle2,  bg: 'bg-emerald-50',  border: 'border-emerald-100' },
    rejected:   { label: 'Refusé',           color: 'badge-rejected',  icon: XCircle,       bg: 'bg-red-50',      border: 'border-red-100' },
    incomplete: { label: 'Incomplet',        color: 'badge-incomplete', icon: Upload,        bg: 'bg-purple-50',   border: 'border-purple-100' },
  };

  const quickActions = [
    { to: '/application', icon: FileText, label: 'Ma Candidature', desc: 'Voir / soumettre mon dossier', color: 'from-primary-500 to-primary-600' },
    { to: '/documents',   icon: Upload,   label: 'Mes Documents',  desc: 'Uploader les pièces requises', color: 'from-charcoal-700 to-charcoal-800' },
    { to: '/chat',        icon: MessageSquare, label: 'Assistant IA', desc: 'Poser une question', color: 'from-blue-500 to-blue-600' },
    { to: '/profile',     icon: BookOpen, label: 'Mon Profil',     desc: 'Compléter mes informations', color: 'from-emerald-500 to-emerald-600' },
  ];

  return (
    <MainLayout>
      <div className="page-container py-8 space-y-8">

        {/* ── Hero Welcome ──────────────────────────────────────── */}
        <div className="relative rounded-2xl overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #26264A 100%)' }}>
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 80% 50%, rgba(240,90,30,0.18) 0%, transparent 55%)`
          }} />
          <div className="relative z-10 px-8 py-10 flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 text-white/70 text-xs font-semibold px-3 py-1.5 rounded-full mb-4 border border-white/10">
                <Sparkles size={11} />
                Portail Étudiant ESTEM
              </div>
              <h1 className="text-3xl font-bold text-white font-display mb-2">
                Bonjour, {user?.firstName} ! 👋
              </h1>
              <p className="text-white/60 text-sm max-w-md">
                Bienvenue sur votre espace d'admission. Suivez votre dossier, uploadez vos documents et communiquez avec notre équipe.
              </p>
            </div>
            <div className="hidden md:flex items-center justify-center w-28 h-28 rounded-2xl bg-white/8 border border-white/10">
              <div className="text-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center mx-auto mb-2">
                  <BookOpen size={22} className="text-white" />
                </div>
                <span className="text-white font-bold font-display text-sm">ESTEM</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Application Status Card ───────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title text-xl text-slate-900 dark:text-slate-100">État de ma candidature</h2>
            <Link to="/application" className="text-primary-500 hover:text-primary-600 dark:text-primary-400 text-sm font-semibold flex items-center gap-1 transition-colors">
              Voir les détails <ArrowRight size={14} />
            </Link>
          </div>

          {loadingApp ? (
            <div className="card dark:bg-slate-900 dark:border-slate-800 h-32 flex items-center justify-center">
              <div className="spinner" />
            </div>
          ) : application ? (
            (() => {
              const cfg = statusConfig[application.status] || statusConfig.pending;
              const StatusIcon = cfg.icon;
              return (
                <div className={`card ${cfg.bg} dark:bg-slate-900 border ${cfg.border} dark:border-slate-800`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${cfg.bg} dark:bg-slate-800 border ${cfg.border} dark:border-slate-700`}>
                        <StatusIcon size={22} className="text-slate-700 dark:text-slate-200" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`badge ${cfg.color}`}>{cfg.label}</span>
                          <span className="text-xs text-slate-400 dark:text-slate-500">Réf. {application.referenceNumber}</span>
                        </div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{application.desiredProgram}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Année académique : {application.academicYear}</p>
                      </div>
                    </div>
                    <Link to="/application" className="btn btn-sm btn-outline dark:border-primary-500 dark:text-primary-400 hidden sm:flex">
                      Consulter <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-primary-200 dark:border-primary-900/50 bg-gradient-to-r from-primary-50 to-white dark:from-primary-950/30 dark:to-slate-900 flex flex-col sm:flex-row items-center gap-8 p-8 transition-all hover:border-primary-400 hover:shadow-lg">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary-100/50 dark:bg-primary-900/20 rounded-full blur-3xl opacity-50 -mr-20 -mt-20"></div>
              
              <div className="relative w-20 h-20 rounded-2xl bg-white dark:bg-slate-800 shadow-xl shadow-primary-500/10 flex items-center justify-center flex-shrink-0 border border-primary-100 dark:border-slate-700 transform rotate-3 transition-transform hover:rotate-0">
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-400 rounded-full border-2 border-white dark:border-slate-800 animate-pulse"></div>
                <FileText size={36} className="text-primary-500 dark:text-primary-400" />
              </div>
              
              <div className="relative text-center sm:text-left flex-1">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2 font-display">Prêt à nous rejoindre ?</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                  Votre parcours vers l'excellence commence ici. Préparez vos documents et déposez votre dossier d'admission en quelques minutes.
                </p>
                <Link to="/application" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all hover:-translate-y-1 group">
                  <span className="text-[15px]">Commencer ma candidature</span>
                  <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center transition-transform group-hover:translate-x-1">
                    <ArrowRight size={14} className="text-white" />
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ── Quick Actions ─────────────────────────────────────── */}
        <div>
          <h2 className="section-title text-xl text-slate-900 dark:text-slate-100 mb-4">Accès rapide</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map(({ to, icon: Icon, label, desc, color }) => (
              <Link
                key={to}
                to={to}
                className="card dark:bg-slate-900 dark:border-slate-800 group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 shadow-md transition-transform group-hover:scale-110`}>
                  <Icon size={18} className="text-white" />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm mb-1">{label}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
                <div className="flex items-center gap-1 mt-3 text-primary-500 dark:text-primary-400 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  Accéder <ArrowRight size={11} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Info Banner ───────────────────────────────────────── */}
        <div className="rounded-xl bg-primary-50 dark:bg-primary-950/40 border border-primary-100 dark:border-primary-900/50 p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center flex-shrink-0">
            <Bell size={18} className="text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-0.5">Besoin d'aide ?</p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Notre assistant IA est disponible 24h/24 pour répondre à vos questions. Vous pouvez aussi nous contacter à{' '}
              <a href="mailto:admission@estem.ma" className="text-primary-500 dark:text-primary-400 font-medium hover:underline">admission@estem.ma</a>
            </p>
          </div>
          <Link to="/chat" className="btn btn-sm btn-primary ml-auto hidden sm:flex flex-shrink-0">
            <MessageSquare size={14} /> Discuter
          </Link>
        </div>
      </div>
    </MainLayout>
  );
};

export default ProspectDashboardPage;
