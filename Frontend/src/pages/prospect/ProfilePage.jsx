import { useEffect, useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import api from '../../services/api';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FileText, GraduationCap, MapPin, User, Save, CheckCircle2, BookOpen } from 'lucide-react';

const PROGRAMS = ['Génie Informatique', 'Génie Civil', 'Management des Entreprises', 'Finance & Comptabilité', 'Marketing Digital'];
const GRADES = ['Passable', 'Assez Bien', 'Bien', 'Très Bien'];

const ProfilePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm();

  useEffect(() => {
    api.get('/prospects/my').then((res) => {
      if (res.data.data) reset(res.data.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await api.put('/prospects/my', data);
      toast.success('Profil mis à jour avec succès !');
    } catch (err) {
      toast.error(err.message || 'Erreur lors de la mise à jour.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <MainLayout>
      <div className="flex items-center justify-center h-64"><div className="spinner w-8 h-8" /></div>
    </MainLayout>
  );

  const sections = [
    { id: 'personal', icon: User, label: 'Informations Personnelles' },
    { id: 'academic', icon: GraduationCap, label: 'Parcours Académique' },
    { id: 'address', icon: MapPin, label: 'Adresse' },
    { id: 'admission', icon: BookOpen, label: 'Intérêt d\'Admission' },
  ];

  return (
    <MainLayout>
      <div className="page-container py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="section-title">Mon Profil</h1>
            <p className="section-subtitle">Complétez votre profil pour optimiser votre candidature</p>
          </div>
          <div className="flex items-center gap-4">
            {isDirty && (
              <div className="badge badge-pending text-xs hidden sm:flex">Modifications non sauvegardées</div>
            )}
            <button onClick={handleSubmit(onSubmit)} disabled={saving} className="btn bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white border-0 shadow-lg shadow-primary-500/30 font-bold px-6 py-2.5 rounded-xl flex items-center gap-2 transition-all hover:-translate-y-0.5 active:translate-y-0">
              {saving ? <><div className="spinner w-4 h-4 border-white/30 border-t-white" /> Sauvegarde...</> : <><Save size={16} /> Sauvegarder</>}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar navigation */}
          <div className="lg:col-span-3">
            <div className="card !p-5 sticky top-24 shadow-xl shadow-primary-900/5 border border-primary-50">
              <div className="flex flex-col items-center text-center p-4 mb-2 bg-gradient-to-b from-primary-50 to-white rounded-2xl">
                <div className="w-20 h-20 rounded-[1.25rem] bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-primary-500/30 mb-4 ring-4 ring-white">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
                <p className="font-bold text-charcoal-900 font-display text-lg">{user?.firstName} {user?.lastName}</p>
                <div className="flex items-center gap-1.5 mt-1 text-primary-600 bg-primary-50 px-3 py-1 rounded-full">
                  <User size={12} />
                  <span className="text-xs font-semibold uppercase tracking-wider">Prospect</span>
                </div>
              </div>
              <div className="divider !my-4" />
              <div className="space-y-1.5">
                {sections.map(({ id, icon: Icon, label }) => (
                  <a key={id} href={`#${id}`}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-charcoal-600 hover:text-primary-600 hover:bg-gradient-to-r hover:from-primary-50 hover:to-transparent transition-all group">
                    <div className="p-1.5 rounded-lg bg-charcoal-50 text-charcoal-400 group-hover:bg-white group-hover:text-primary-500 group-hover:shadow-sm transition-all">
                      <Icon size={16} />
                    </div>
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-9 space-y-8">
            {/* Personal */}
            <div id="personal" className="card !p-8 shadow-lg shadow-charcoal-900/5 hover:shadow-xl transition-shadow duration-500">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-charcoal-50">
                <div className="p-2.5 rounded-xl bg-primary-50 text-primary-600">
                  <User size={20} />
                </div>
                <h2 className="text-xl font-bold text-charcoal-900 font-display">Informations Personnelles</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Date de naissance</label>
                  <input type="date" className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" {...register('dateOfBirth')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Genre</label>
                  <select className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none" {...register('gender')}>
                    <option value="">Sélectionner...</option>
                    <option value="male">Homme</option>
                    <option value="female">Femme</option>
                    <option value="other">Autre</option>
                  </select>
                </div>
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                  <label className="text-sm font-semibold text-charcoal-700">Nationalité</label>
                  <input className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Ex: Marocaine" {...register('nationality')} />
                </div>
              </div>
            </div>

            {/* Academic */}
            <div id="academic" className="card !p-8 shadow-lg shadow-charcoal-900/5 hover:shadow-xl transition-shadow duration-500">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-charcoal-50">
                <div className="p-2.5 rounded-xl bg-primary-50 text-primary-600">
                  <GraduationCap size={20} />
                </div>
                <h2 className="text-xl font-bold text-charcoal-900 font-display">Parcours Académique</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Nom de l'établissement scolaire</label>
                  <input className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Lycée Mohammed V..." {...register('highSchoolName')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Année du Baccalauréat</label>
                  <input type="number" className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="2024" {...register('baccalaureateYear')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Mention</label>
                  <select className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none" {...register('baccalaureateGrade')}>
                    <option value="">Sélectionner...</option>
                    {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Filière du Bac</label>
                  <input className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Sciences Mathématiques A" {...register('baccalaureateStream')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Diplôme actuel (si bac+2/3)</label>
                  <input className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Bac, BTS, Licence..." {...register('currentDiploma')} />
                </div>
              </div>
            </div>

            {/* Address */}
            <div id="address" className="card !p-8 shadow-lg shadow-charcoal-900/5 hover:shadow-xl transition-shadow duration-500">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-charcoal-50">
                <div className="p-2.5 rounded-xl bg-primary-50 text-primary-600">
                  <MapPin size={20} />
                </div>
                <h2 className="text-xl font-bold text-charcoal-900 font-display">Adresse de Résidence</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Rue / Quartier</label>
                  <input className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="123 Rue Mohammed V" {...register('address.street')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Ville</label>
                  <input className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Casablanca" {...register('address.city')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Code Postal</label>
                  <input className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="20000" {...register('address.postalCode')} />
                </div>
              </div>
            </div>

            {/* Admission Interest */}
            <div id="admission" className="card !p-8 shadow-lg shadow-charcoal-900/5 hover:shadow-xl transition-shadow duration-500">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-charcoal-50">
                <div className="p-2.5 rounded-xl bg-primary-50 text-primary-600">
                  <BookOpen size={20} />
                </div>
                <h2 className="text-xl font-bold text-charcoal-900 font-display">Intérêt d'Admission</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Programme souhaité</label>
                  <select className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none" {...register('desiredProgram')}>
                    <option value="">Sélectionner un programme...</option>
                    {PROGRAMS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Rentrée souhaitée</label>
                  <input className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Septembre 2025" {...register('desiredStartDate')} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-sm font-semibold text-charcoal-700">Comment avez-vous entendu parler d'ESTEM ?</label>
                  <select className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none" {...register('howDidYouHear')}>
                    <option value="">Sélectionner...</option>
                    <option value="social_media">Réseaux sociaux</option>
                    <option value="friend">Ami / famille</option>
                    <option value="google">Google</option>
                    <option value="event">Salon / événement</option>
                    <option value="chatbot">Assistant IA</option>
                    <option value="other">Autre</option>
                  </select>
                </div>
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-charcoal-700">Motivation <span className="text-charcoal-400 font-normal ml-1">(optionnel)</span></label>
                  <textarea
                    className="w-full bg-charcoal-50/50 border border-charcoal-200 rounded-xl py-3 px-4 text-charcoal-800 focus:bg-white focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none resize-none"
                    rows={4}
                    placeholder="Décrivez votre projet et vos motivations pour rejoindre ESTEM..."
                    {...register('motivation')}
                  />
                </div>
              </div>
            </div>

          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default ProfilePage;
