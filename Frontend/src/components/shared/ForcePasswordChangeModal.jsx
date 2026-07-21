import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, ShieldAlert, Check, Loader2 } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ForcePasswordChangeModal = () => {
  const { user, updateUser, logout } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const passwordValue = watch('password');

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const res = await api.put('/auth/change-password', { password: data.password });
      toast.success('Mot de passe mis à jour avec succès !');
      // Update local state with the user object returned (which has mustChangePassword = false)
      updateUser(res.data.user);
    } catch (err) {
      toast.error(err.message || 'Une erreur est survenue lors de la mise à jour.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-999 flex items-center justify-center bg-charcoal-900/90 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-white dark:bg-charcoal-800 rounded-2xl border border-charcoal-100 dark:border-charcoal-700 shadow-2xl p-8 animate-fade-in-up">
        {/* Header Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center animate-pulse-orange">
            <ShieldAlert size={28} className="text-primary-500" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold font-display text-center text-charcoal-800 dark:text-charcoal-50 mb-2">
          Changement de mot de passe requis
        </h2>
        <p className="text-sm text-charcoal-500 dark:text-charcoal-400 text-center mb-6 leading-relaxed">
          Pour des raisons de sécurité, vous devez remplacer le mot de passe temporaire généré par l'administrateur avant de pouvoir accéder à votre espace commercial.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {/* Email read-only */}
          <div>
            <label className="label dark:text-charcoal-300">Identifiant (Email)</label>
            <input
              type="text"
              value={user?.email || ''}
              disabled
              className="input bg-charcoal-50 dark:bg-charcoal-900 text-charcoal-400 border-charcoal-200 dark:border-charcoal-800 font-medium cursor-not-allowed"
            />
          </div>

          {/* New Password */}
          <div>
            <label className="label dark:text-charcoal-300">Nouveau mot de passe</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 8 caractères"
                className={`input ${errors.password ? 'input-error' : ''}`}
                {...register('password', {
                  required: 'Le mot de passe est requis',
                  minLength: { value: 8, message: 'Le mot de passe doit contenir au moins 8 caractères' },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-600 transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs mt-1.5">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="label dark:text-charcoal-300">Confirmer le nouveau mot de passe</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Ressaisir le mot de passe"
                className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                {...register('confirmPassword', {
                  required: 'La confirmation est requise',
                  validate: (value) => value === passwordValue || 'Les mots de passe ne correspondent pas',
                })}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-600 transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1.5">{errors.confirmPassword.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full btn-lg mt-4 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Mise à jour en cours...
              </>
            ) : (
              <>
                <Check size={18} />
                Enregistrer le mot de passe
              </>
            )}
          </button>
        </form>

        {/* Cancel / Logout option */}
        <div className="mt-6 text-center">
          <button
            onClick={logout}
            className="text-xs text-charcoal-400 hover:text-red-500 font-medium transition-colors"
          >
            Se déconnecter et annuler
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForcePasswordChangeModal;
