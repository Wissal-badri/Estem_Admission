import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, ArrowRight, Shield, GraduationCap, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import logoEstem from '../../assets/logoEstem.png';

const LoginPage = ({ isAdminPage = false }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const result = await login(data);

      // Auto-fill profile from chatbot memory if present
      const draft = sessionStorage.getItem('estem_draft_candidate');
      if (draft && result.user.role !== 'admin') {
        try {
          const parsed = JSON.parse(draft);
          const prospectUpdate = {
            currentDiploma: parsed.diplome,
            desiredProgram: parsed.filiere,
            desiredStartDate: parsed.annee_integration
          };
          if (parsed.source_estem) {
            const src = parsed.source_estem.toLowerCase();
            if (src.includes('insta') || src.includes('face') || src.includes('twitter') || src.includes('link') || src.includes('tik') || src.includes('social') || src.includes('résea')) {
              prospectUpdate.howDidYouHear = 'social_media';
            } else if (src.includes('ami') || src.includes('famill') || src.includes('proche') || src.includes('parent')) {
              prospectUpdate.howDidYouHear = 'friend';
            } else if (src.includes('goog') || src.includes('recherch') || src.includes('web') || src.includes('site')) {
              prospectUpdate.howDidYouHear = 'google';
            } else if (src.includes('salon') || src.includes('forum') || src.includes('événe') || src.includes('visite')) {
              prospectUpdate.howDidYouHear = 'event';
            }
          }
          await api.put('/prospects/me', prospectUpdate);
          sessionStorage.removeItem('estem_draft_candidate');
        } catch (draftErr) {
          console.error('Error applying draft candidate details:', draftErr);
        }
      }

      toast.success(`Bienvenue, ${result.user.firstName} !`);
      navigate(['admin', 'commercial'].includes(result.user.role) ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.message || 'Email ou mot de passe incorrect.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* ── Left decorative panel ── */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden flex-col"
        style={{
          background: isAdminPage 
            ? 'linear-gradient(155deg, #eff6ff 0%, #dbeafe 45%, #c7d2fe 100%)' 
            : 'linear-gradient(155deg, #eff6ff 0%, #dbeafe 45%, #c7d2fe 100%)'
        }}>
        {/* Animated accents */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-40px] left-[-40px] w-[320px] h-[320px] rounded-full opacity-35 bg-[#6366F1]"
            style={{ filter: 'blur(90px)' }}
          />
          <div className="absolute bottom-[-40px] right-[-60px] w-[260px] h-[260px] rounded-full opacity-30 bg-[#fb923c]"
            style={{ filter: 'blur(80px)' }}
          />
        </div>

        <div className="relative z-10 flex flex-col justify-between h-full p-10">
          {/* Top: Logo */}
          <div>
            <img src={logoEstem} alt="ESTEM" className="h-12 w-auto" />
          </div>

          {/* Middle: Hero text */}
          <div>
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full text-xs font-semibold text-slate-700 border border-slate-200 bg-white/90 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {isAdminPage ? 'Portail Administratif' : 'Plateforme d\'admission intelligente'}
            </div>

            <h1 className="text-4xl font-black text-slate-950 leading-tight mb-4" style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.02em' }}>
              {isAdminPage ? (
                <>
                  Gestion &<br />
                  <span className="bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
                    Administration.
                  </span>
                </>
              ) : (
                <>
                  Votre avenir<br />
                  <span className="bg-gradient-to-r from-orange-500 to-orange-400 bg-clip-text text-transparent">
                    commence ici.
                  </span>
                </>
              )}
            </h1>

            <p className="text-slate-700 text-base leading-relaxed max-w-xs mb-4">
              {isAdminPage 
                ? 'Accédez aux outils de gestion des dossiers, des statistiques et du pilotage de campagne depuis un espace sécurisé.'
                : 'Gérez votre candidature, suivez votre dossier et discutez avec notre assistant IA depuis un seul espace.'}
            </p>
            {isAdminPage ? (
              <div className="space-y-3">
                {[
                  'Tableau de bord intuitif',
                  'Gestion des utilisateurs et rôles',
                  'Suivi des conversations IA en temps réel',
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 text-sm text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                    {item}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-600 text-sm max-w-xs">
                Votre avenir prend une dimension internationale.
              </p>
            )}

            {/* Feature list */}
            {isAdminPage ? (
              [
                { icon: '🛡️', label: 'Sécurité et gestion des rôles' },
                { icon: '📁', label: 'Validation des dossiers et pièces' },
                { icon: '📈', label: 'Statistiques & KPI d\'admission' },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3 mb-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0 bg-indigo-100 text-indigo-700">
                    {f.icon}
                  </div>
                  <span className="text-slate-700 text-sm font-medium">{f.label}</span>
                </div>
              ))
            ) : (
              [
                { icon: '🤖', label: 'Assistant IA E.V.A.' },
                { icon: '📁', label: 'Upload sécurisé de documents' },
                { icon: '📊', label: 'Suivi en temps réel' },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3 mb-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0 bg-orange-100 text-orange-700">
                    {f.icon}
                  </div>
                  <span className="text-slate-700 text-sm font-medium">{f.label}</span>
                </div>
              ))
            )}
          </div>

          {/* Bottom: footer */}
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} ESTEM — École Supérieure de Technologie et de Management
          </p>
        </div>
      </div>

      {/* ── Right panel: Form ── */}
      <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden"
        style={{ background: '#f8f9ff' }}>
        {/* Subtle background texture */}
        <div className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            backgroundImage: isAdminPage
              ? 'radial-gradient(circle at 70% 20%, rgba(99,102,241,0.04), transparent 40%), radial-gradient(circle at 20% 80%, rgba(240,90,30,0.03), transparent 40%)'
              : 'radial-gradient(circle at 70% 20%, rgba(240,90,30,0.05), transparent 40%), radial-gradient(circle at 20% 80%, rgba(99,102,241,0.03), transparent 40%)'
          }} />

        <div className="w-full max-w-[420px] relative z-10">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <img src={logoEstem} alt="ESTEM" className="h-10 w-auto" />
          </div>

          {/* Form card */}
          <div className="rounded-[32px] p-10" style={{ background: '#ffffff', boxShadow: '0 24px 80px rgba(16,24,40,0.08)', border: '1px solid rgba(226,232,240,0.8)' }}>
            {/* Card header */}
            <div className="mb-6">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
                  style={{ background: isAdminPage ? 'rgba(99,102,241,0.16)' : 'rgba(240,90,30,0.14)' }}>
                  {isAdminPage
                    ? <Lock size={18} style={{ color: '#6366F1' }} />
                    : <GraduationCap size={18} style={{ color: '#F05A1E' }} />
                  }
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em]" style={{ color: isAdminPage ? '#4F46E5' : '#F05A1E' }}>
                    {isAdminPage ? 'Espace Administration' : 'Espace Candidat'}
                  </p>
                  <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.01em' }}>
                    {isAdminPage ? 'Connexion administrateur' : 'Bienvenue sur ESTEM'}
                  </h2>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                {isAdminPage
                  ? 'Connexion réservée aux collaborateurs ESTEM. Utilisez votre adresse professionnelle pour accéder au portail.'
                  : 'Accédez à votre espace d\'admission personnel. Votre avenir prend une dimension internationale.'}
              </p>
            </div>

            {/* Admin notice */}
            {isAdminPage && (
              <div className="mb-5 flex items-start gap-2.5 px-4 py-3 rounded-3xl text-xs font-medium"
                style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.18)', color: '#2c40bb' }}>
                <Shield size={14} className="mt-0.5 flex-shrink-0" />
                <span>Accès réservé aux administrateurs et au personnel ESTEM. Contactez votre responsable pour tout problème de connexion.</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              {/* Email field */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5" style={{ letterSpacing: '0.02em' }}>
                  {isAdminPage ? 'Email professionnel' : 'Adresse email'}
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder={isAdminPage ? 'prenom.nom@estem.ma' : 'votre@email.com'}
                  className="w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all"
                  style={{ borderColor: errors.email ? '#ef4444' : '#e2e8f0', background: '#f8fafc' }}
                  onFocus={e => { e.target.style.borderColor = isAdminPage ? '#6366F1' : '#F05A1E'; e.target.style.background = '#fff'; e.target.style.boxShadow = isAdminPage ? '0 0 0 3px rgba(99,102,241,0.1)' : '0 0 0 3px rgba(240,90,30,0.08)'; }}
                  onBlur={e => { e.target.style.borderColor = errors.email ? '#ef4444' : '#e2e8f0'; e.target.style.background = '#f8fafc'; e.target.style.boxShadow = 'none'; }}
                  {...register('email', {
                    required: "L'email est requis",
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email invalide' },
                  })}
                />
                {errors.email && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.email.message}</p>}
              </div>

              {/* Password field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-gray-700" style={{ letterSpacing: '0.02em' }}>Mot de passe</label>
                  <Link to="/forgot-password" className="text-xs font-medium transition-colors"
                    style={{ color: isAdminPage ? '#6366F1' : '#F05A1E' }}>
                    Mot de passe oublié ?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="w-full rounded-xl border px-4 py-3 pr-11 text-sm text-gray-900 placeholder-gray-300 outline-none transition-all"
                    style={{ borderColor: errors.password ? '#ef4444' : '#e2e8f0', background: '#f8fafc' }}
                    onFocus={e => { e.target.style.borderColor = isAdminPage ? '#6366F1' : '#F05A1E'; e.target.style.background = '#fff'; e.target.style.boxShadow = isAdminPage ? '0 0 0 3px rgba(99,102,241,0.1)' : '0 0 0 3px rgba(240,90,30,0.08)'; }}
                    onBlur={e => { e.target.style.borderColor = errors.password ? '#ef4444' : '#e2e8f0'; e.target.style.background = '#f8fafc'; e.target.style.boxShadow = 'none'; }}
                    {...register('password', { required: 'Le mot de passe est requis' })}
                  />
                  <button type="button" onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.password.message}</p>}
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-semibold text-sm text-white transition-all mt-2 disabled:opacity-60"
                style={{
                  background: isAdminPage
                    ? 'linear-gradient(135deg, #6366F1, #4F46E5)'
                    : 'linear-gradient(135deg, #F05A1E, #D94A10)',
                  boxShadow: isAdminPage
                    ? '0 10px 28px rgba(99,102,241,0.35)'
                    : '0 10px 28px rgba(240,90,30,0.35)',
                }}
                onMouseEnter={e => { if (!isSubmitting) e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Connexion en cours...
                  </>
                ) : (
                  <>
                    Se connecter
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>

            {/* Register link — only shown for candidates */}
            {!isAdminPage && (
              <>
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-100" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-white px-4 text-xs text-gray-400">Pas encore de compte ?</span>
                  </div>
                </div>

                <Link to="/register"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border transition-all"
                  style={{ borderColor: '#e2e8f0', color: '#475569', background: '#f8fafc' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#F05A1E'; e.currentTarget.style.color = '#F05A1E'; e.currentTarget.style.background = '#fff8f5'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#475569'; e.currentTarget.style.background = '#f8fafc'; }}
                >
                  Créer un compte gratuitement
                </Link>
              </>
            )}
          </div>

          {/* Back to home */}
          <div className="mt-5 text-center flex justify-center gap-4">
            <Link to="/" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
              ← Retour à l'accueil
            </Link>
            <span className="text-gray-300 text-xs">|</span>
            {isAdminPage ? (
              <Link to="/login" className="text-xs text-orange-500 hover:text-orange-600 font-semibold transition-colors">
                Espace Candidat →
              </Link>
            ) : (
              <Link to="/admin/login" className="text-xs text-purple-600 hover:text-purple-700 font-semibold transition-colors">
                Espace Administration →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;