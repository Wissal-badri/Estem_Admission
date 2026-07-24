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
            <h1 className="section-title text-slate-900 dark:text-slate-100 font-display">Mon Profil</h1>
            <p className="section-subtitle text-slate-500 dark:text-slate-400">Complétez votre profil pour optimiser votre candidature</p>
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
            <div className="card !p-5 sticky top-24 shadow-xl dark:bg-slate-900 dark:border-slate-800">
              <div className="flex flex-col items-center text-center p-4 mb-2 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                <div className="w-20 h-20 rounded-[1.25rem] bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-primary-500/30 mb-4 ring-4 ring-white dark:ring-slate-700">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
                <p className="font-bold text-slate-900 dark:text-slate-100 font-display text-lg">{user?.firstName} {user?.lastName}</p>
                <div className="flex items-center gap-1.5 mt-1 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 px-3 py-1 rounded-full border border-primary-100 dark:border-primary-900/50">
                  <User size={12} />
                  <span className="text-xs font-semibold uppercase tracking-wider">Prospect</span>
                </div>
              </div>
              <div className="divider !my-4 border-slate-200 dark:border-slate-800" />
              <div className="space-y-1.5">
                {sections.map(({ id, icon: Icon, label }) => (
                  <a key={id} href={`#${id}`}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all group">
                    <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-white dark:group-hover:bg-slate-700 group-hover:text-primary-500 group-hover:shadow-sm transition-all">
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
            <div id="personal" className="card !p-8 shadow-lg dark:bg-slate-900 dark:border-slate-800 transition-all duration-300">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
                  <User size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-display">Informations Personnelles</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Date de naissance</label>
                  <input type="date" className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" {...register('dateOfBirth')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Genre</label>
                  <select className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none" {...register('gender')}>
                    <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Sélectionner...</option>
                    <option value="male" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Homme</option>
                    <option value="female" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Femme</option>
                    <option value="other" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Autre</option>
                  </select>
                </div>
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nationalité</label>
                  <input className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Ex: Marocaine" {...register('nationality')} />
                </div>
              </div>
            </div>

            {/* Academic */}
            <div id="academic" className="card !p-8 shadow-lg dark:bg-slate-900 dark:border-slate-800 transition-all duration-300">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
                  <GraduationCap size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-display">Parcours Académique</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nom de l'établissement scolaire</label>
                  <input className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Lycée Mohammed V..." {...register('highSchoolName')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Année du Baccalauréat</label>
                  <input type="number" className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="2024" {...register('baccalaureateYear')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mention</label>
                  <select className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none" {...register('baccalaureateGrade')}>
                    <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Sélectionner...</option>
                    {GRADES.map((g) => <option key={g} value={g} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">{g}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Filière du Bac</label>
                  <input className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Sciences Mathématiques A" {...register('baccalaureateStream')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Diplôme actuel (si bac+2/3)</label>
                  <input className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Bac, BTS, Licence..." {...register('currentDiploma')} />
                </div>
              </div>
            </div>

            {/* Address */}
            <div id="address" className="card !p-8 shadow-lg dark:bg-slate-900 dark:border-slate-800 transition-all duration-300">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
                  <MapPin size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-display">Adresse de Résidence</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Rue / Quartier</label>
                  <input className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="123 Rue Mohammed V" {...register('address.street')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Ville</label>
                  <input className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Casablanca" {...register('address.city')} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Code Postal</label>
                  <input className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="20000" {...register('address.postalCode')} />
                </div>
              </div>
            </div>

            {/* Admission Interest */}
            <div id="admission" className="card !p-8 shadow-lg dark:bg-slate-900 dark:border-slate-800 transition-all duration-300">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
                  <BookOpen size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-display">Intérêt d'Admission</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Programme souhaité</label>
                  <select className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none" {...register('desiredProgram')}>
                    <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Sélectionner un programme...</option>
                    {PROGRAMS.map((p) => <option key={p} value={p} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">{p}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Rentrée souhaitée</label>
                  <input className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none" placeholder="Septembre 2025" {...register('desiredStartDate')} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Comment avez-vous entendu parler d'ESTEM ?</label>
                  <select className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none appearance-none" {...register('howDidYouHear')}>
                    <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Sélectionner...</option>
                    <option value="social_media" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Réseaux sociaux</option>
                    <option value="friend" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Ami / famille</option>
                    <option value="google" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Google</option>
                    <option value="event" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Salon / événement</option>
                    <option value="chatbot" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Assistant IA</option>
                    <option value="other" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">Autre</option>
                  </select>
                </div>
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Motivation <span className="text-slate-400 font-normal ml-1">(optionnel)</span></label>
                  <textarea
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl py-3 px-4 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none resize-none"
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
