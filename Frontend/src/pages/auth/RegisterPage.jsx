import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, BookOpen, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import logoEstem from '../../assets/logoEstem.png';

const features = [
  'Assistant IA pour guider votre candidature',
  'Suivi en temps réel de votre dossier',
  'Upload sécurisé de vos documents',
  'Notifications automatiques par email',
];

const RegisterPage = () => {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await authRegister({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        phone: data.phone,
      });

      toast.success('Votre compte a été créé avec succès. Vous pouvez maintenant vous connecter.');
      navigate('/login');
    } catch (err) {
      let errMsg = err.message || 'Erreur lors de la création du compte.';
      if (errMsg.includes('An account with this email already exists')) {
        errMsg = 'Un compte avec cette adresse email existe déjà.';
      }
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left Panel ── */}
      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden flex-col justify-between p-12"
        style={{ background: 'linear-gradient(155deg, #eff6ff 0%, #dbeafe 45%, #c7d2fe 100%)' }}>
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-40px] left-[-40px] w-[320px] h-[320px] rounded-full opacity-35 bg-[#6366F1]"
            style={{ filter: 'blur(90px)' }}
          />
          <div className="absolute bottom-[-40px] right-[-60px] w-[260px] h-[260px] rounded-full opacity-30 bg-[#fb923c]"
            style={{ filter: 'blur(80px)' }}
          />
        </div>

        <div className="relative z-10 flex flex-col justify-between h-full">
          <div>
            <img src={logoEstem} alt="ESTEM" className="h-12 w-auto mb-10" />

            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full text-xs font-semibold text-slate-700 border border-slate-200 bg-white/90 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Plateforme d'admission intelligente
            </div>

            <h2 className="text-3xl font-bold text-slate-950 font-display leading-snug mb-4">
              Votre avenir<br />
              <span className="bg-gradient-to-r from-orange-500 to-orange-400 bg-clip-text text-transparent">
                commence ici.
              </span>
            </h2>
            <p className="text-slate-700 text-sm mb-4">Gérez votre candidature, suivez votre dossier et discutez avec notre assistant IA depuis un seul espace.</p>
            <p className="text-slate-600 text-sm mb-10 max-w-sm">Votre avenir prend une dimension internationale.</p>
            <div className="space-y-3">
              {[
                { icon: '🤖', label: 'Assistant IA E.V.A.' },
                { icon: '📁', label: 'Upload sécurisé de documents' },
                { icon: '📊', label: 'Suivi en temps réel' },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-orange-100 text-orange-700">
                    {f.icon}
                  </div>
                  <span className="text-slate-700 text-sm font-medium">{f.label}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-slate-500 text-xs">© {new Date().getFullYear()} ESTEM</p>
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white overflow-y-auto">
        <div className="w-full max-w-[400px] animate-fade-in-up py-8 px-7 bg-white rounded-3xl border border-gray-100 shadow-[0_24px_60px_rgba(26,26,46,0.08)]">
          <div className="mb-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-100">
                <BookOpen size={18} className="text-orange-600" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-500">Espace Candidat</p>
                <h1 className="text-2xl font-bold text-slate-950 font-display">Créer un compte</h1>
              </div>
            </div>
            <p className="text-[13px] text-charcoal-400">Remplissez le formulaire pour commencer</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label text-[13px] mb-1">Prénom</label>
                <input
                  placeholder="Mohammed"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-[13px] text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100 ${errors.firstName ? 'border-red-500 bg-white' : 'border-[#e2e8f0] bg-[#f8fafc]'}`}
                  {...register('firstName', { required: 'Prénom requis' })}
                />
                {errors.firstName && <p className="text-red-500 text-[11px] mt-0.5">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="label text-[13px] mb-1">Nom</label>
                <input
                  placeholder="Alami"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-[13px] text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100 ${errors.lastName ? 'border-red-500 bg-white' : 'border-[#e2e8f0] bg-[#f8fafc]'}`}
                  {...register('lastName', { required: 'Nom requis' })}
                />
                {errors.lastName && <p className="text-red-500 text-[11px] mt-0.5">{errors.lastName.message}</p>}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="label text-[13px] mb-1">Adresse email</label>
              <input
                type="email"
                placeholder="votre@email.com"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-[13px] text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100 ${errors.email ? 'border-red-500 bg-white' : 'border-[#e2e8f0] bg-[#f8fafc]'}`}
                {...register('email', {
                  required: 'Email requis',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email invalide' },
                })}
              />
              {errors.email && <p className="text-red-500 text-[11px] mt-0.5">{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="label text-[13px] mb-1">Téléphone <span className="text-charcoal-300 font-normal">(optionnel)</span></label>
              <input
                type="tel"
                placeholder="+212 6XX-XXXXXX"
                className="w-full rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2.5 text-[13px] text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100"
                {...register('phone')}
              />
            </div>

            {/* Password */}
            <div>
              <label className="label text-[13px] mb-1">Mot de passe</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 8 caractères"
                  className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-[13px] text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100 ${errors.password ? 'border-red-500 bg-white' : 'border-[#e2e8f0] bg-[#f8fafc]'}`}
                  {...register('password', {
                    required: 'Mot de passe requis',
                    minLength: { value: 8, message: 'Minimum 8 caractères' },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-300 hover:text-charcoal-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-[11px] mt-0.5">{errors.password.message}</p>}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="terms"
                className="mt-0.5 accent-primary-500"
                {...register('terms', { required: 'Vous devez accepter les conditions' })}
              />
              <label htmlFor="terms" className="text-[11px] text-charcoal-500 leading-tight cursor-pointer">
                J'accepte les <a href="#" className="text-primary-500 hover:underline">Conditions d'utilisation</a> et la <a href="#" className="text-primary-500 hover:underline">Politique de confidentialité</a>.
              </label>
            </div>
            {errors.terms && <p className="text-red-500 text-[11px] mt-0.5">{errors.terms.message}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-[13px] text-white transition-all mt-1 disabled:opacity-60"
              style={{
                background: 'linear-gradient(135deg, #F05A1E, #D94A10)',
                boxShadow: '0 4px 15px rgba(240,90,30,0.25)',
              }}
              onMouseEnter={e => { if (!isSubmitting) e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
            >
              {isSubmitting ? (
                <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Création...</>
              ) : (
                <>Créer mon compte <ArrowRight size={15} /></>
              )}
            </button>
          </form>

          <p className="text-center text-[12px] text-charcoal-400 mt-4">
            Déjà un compte ?{' '}
            <Link to="/login" className="text-primary-500 font-semibold hover:text-primary-600 transition-colors">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
