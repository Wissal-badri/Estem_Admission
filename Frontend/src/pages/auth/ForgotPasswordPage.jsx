import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { authService } from '../../services/authService';
import { BookOpen, ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async ({ email }) => {
    setIsSubmitting(true);
    try {
      await authService.forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      toast.error(err.message || 'Une erreur est survenue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <BookOpen size={17} className="text-white" />
          </div>
          <span className="font-bold text-charcoal-800 font-display text-lg">ESTEM</span>
        </div>

        <div className="card">
          {!submitted ? (
            <>
              <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center mb-5">
                <Mail size={22} className="text-primary-600" />
              </div>
              <h1 className="text-2xl font-bold text-charcoal-800 font-display mb-2">Mot de passe oublié ?</h1>
              <p className="text-sm text-charcoal-400 mb-6">Entrez votre email et nous vous enverrons un lien de réinitialisation.</p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <div>
                  <label className="label">Adresse email</label>
                  <input
                    type="email"
                    className={`input ${errors.email ? 'input-error' : ''}`}
                    placeholder="votre@email.com"
                    {...register('email', { required: 'Email requis', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email invalide' } })}
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full btn-lg">
                  {isSubmitting ? <><div className="spinner w-4 h-4 border-white/30 border-t-white" /> Envoi...</> : 'Envoyer le lien'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={28} className="text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-charcoal-800 font-display mb-2">Email envoyé !</h2>
              <p className="text-sm text-charcoal-400 mb-6">Si un compte existe avec cette adresse, vous recevrez un email de réinitialisation dans quelques minutes.</p>
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-charcoal-50">
            <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-charcoal-500 hover:text-charcoal-800 transition-colors">
              <ArrowLeft size={14} /> Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
