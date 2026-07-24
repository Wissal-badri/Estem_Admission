import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import MainLayout from '../../layouts/MainLayout';
import { FileText, ArrowRight, CheckCircle2, Clock, GraduationCap, Calendar, Send, User, MapPin, BookOpen, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const ApplicationPage = () => {
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [userData, setUserData] = useState(null);
  const [documents, setDocuments] = useState({
    baccalaureate: null,
    bacTranscripts: null,
    postBacDiplomas: null,
    latestTranscripts: null
  });

  const handleFileChange = (e, docType) => {
    const file = e.target.files[0];
    if (file) {
      const maxSize = 20 * 1024 * 1024; // 20 MB
      if (file.size > maxSize) {
        toast.error(`Le fichier "${file.name}" dépasse la taille maximale autorisée (20 Mo).`);
        e.target.value = ''; // Reset file input
        return;
      }

      const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
      const fileExt = '.' + file.name.split('.').pop().toLowerCase();
      if (!allowedExts.includes(fileExt)) {
        toast.error(`Le format du fichier "${file.name}" n'est pas autorisé. Seuls les fichiers PDF, JPG, JPEG, PNG et WEBP sont acceptés.`);
        e.target.value = ''; // Reset file input
        return;
      }

      setDocuments(prev => ({ ...prev, [docType]: file }));
    }
  };

  const { register, handleSubmit, reset, watch, formState: { errors }, setValue } = useForm({
    defaultValues: {
      academicYear: '2026-2027',
      admissionType: '',
    }
  });

  const admissionType = watch('admissionType');

  useEffect(() => {
    fetchApplicationAndProfile();
  }, []);

  const fetchApplicationAndProfile = async () => {
    try {
      // Fetch user context
      const userRes = await api.get('/auth/me');
      if (userRes.data.data) {
        setUserData(userRes.data.data);
      }

      // Fetch application
      const res = await api.get('/applications/my');
      if (res.data.data) {
        setApplication(res.data.data);
      } else {
        // Pre-fill form from prospect profile
        const prospectRes = await api.get('/prospects/my');
        if (prospectRes.data.data) {
          const p = prospectRes.data.data;
          reset({
            firstName: userRes.data.data?.firstName || '',
            lastName: userRes.data.data?.lastName || '',
            email: userRes.data.data?.email || '',
            academicYear: '2026-2027',
            admissionType: '', // Force empty so they have to choose
            phone: userRes.data.data?.phone || '',
            cinOrPassport: p.cinOrPassport || '',
            dateOfBirth: p.dateOfBirth ? p.dateOfBirth.substring(0, 10) : '',
            placeOfBirth: p.placeOfBirth || '',
            nationality: p.nationality || '',
            city: p.address?.city || '',
            baccalaureateStream: p.baccalaureateStream || '',
            highSchoolName: p.highSchoolName || '',
            grades: p.grades || { math: '', physics: '', french: '', english: '' },
            desiredProgram: p.desiredProgram || '',
            howDidYouHear: p.howDidYouHear || '',
            referralName: p.referralName || '',
            currentDiploma: p.currentDiploma || '',
            lastInstitution: p.lastInstitution || '',
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    // Validation des documents obligatoires
    const missingDocs = [];
    if (admissionType === 'bachelier') {
      if (!documents.baccalaureate) missingDocs.push('Diplôme du Baccalauréat');
      if (!documents.bacTranscripts) missingDocs.push('Relevés de notes du Baccalauréat');
    } else if (admissionType === 'parallele') {
      if (!documents.baccalaureate) missingDocs.push('Diplôme du Baccalauréat');
      if (!documents.postBacDiplomas) missingDocs.push('Tous les diplômes obtenus après le Bac');
      if (!documents.latestTranscripts) missingDocs.push('Relevés de notes du dernier diplôme ou Attestation de réussite');
    }

    if (missingDocs.length > 0) {
      toast.error(
        <div>
          <strong>Documents manquants :</strong>
          <ul className="list-disc pl-4 mt-1 text-sm">
            {missingDocs.map((doc, idx) => <li key={idx}>{doc}</li>)}
          </ul>
        </div>,
        { duration: 5000 }
      );
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('applicationData', JSON.stringify(data));

      if (admissionType === 'bachelier') {
        if (documents.baccalaureate) formData.append('baccalaureate', documents.baccalaureate);
        if (documents.bacTranscripts) formData.append('transcripts', documents.bacTranscripts);
      } else if (admissionType === 'parallele') {
        if (documents.baccalaureate) formData.append('baccalaureate', documents.baccalaureate);
        if (documents.postBacDiplomas) formData.append('postBacDiplomas', documents.postBacDiplomas);
        if (documents.latestTranscripts) formData.append('latestTranscripts', documents.latestTranscripts);
      }

      await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Candidature soumise avec succès !');
      fetchApplicationAndProfile();
    } catch (err) {
      let errMsg = err.response?.data?.message || err.message || 'Erreur lors de la soumission.';
      if (errMsg.includes('File too large') || errMsg.includes('LIMIT_FILE_SIZE')) {
        errMsg = 'Le fichier dépasse la taille maximale autorisée (20 Mo).';
      }
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <MainLayout>
      <div className="flex items-center justify-center h-64"><div className="spinner w-8 h-8" /></div>
    </MainLayout>
  );

  return (
    <MainLayout>
      <div className="page-container py-8 max-w-5xl">
        <h1 className="section-title mb-2">Ma Candidature</h1>
        
        {application ? (
          // ── Status View ──────────────────────────────────────────────────────
          <div className="space-y-6 animate-fade-in max-w-4xl">
            <p className="section-subtitle mb-6">Suivez l'état d'avancement de votre dossier d'admission.</p>
            
            <div className="card !p-0 overflow-hidden shadow-xl shadow-charcoal-900/5">
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-8 py-6 text-white flex items-center justify-between">
                <div>
                  <span className="text-primary-100 text-sm font-semibold uppercase tracking-wider mb-1 block">Référence Dossier</span>
                  <h2 className="text-2xl font-bold font-display">{application.referenceNumber}</h2>
                </div>
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <FileText size={28} className="text-white" />
                </div>
              </div>
              
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <p className="text-sm text-charcoal-400 font-medium mb-1">Programme d'étude</p>
                    <p className="font-semibold text-charcoal-800 text-lg flex items-center gap-2">
                      <GraduationCap size={18} className="text-primary-500" /> {application.desiredProgram}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-charcoal-400 font-medium mb-1">Type d'Admission</p>
                    <p className="font-semibold text-charcoal-800 text-lg capitalize">{application.admissionType === 'parallele' ? 'Admissions Parallèles' : 'Bachelier'}</p>
                  </div>
                </div>

                <div className="border-t border-charcoal-100 pt-6">
                  <h3 className="font-semibold text-charcoal-800 mb-4">Statut actuel</h3>
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-charcoal-50 border border-charcoal-100/50">
                    {application.status === 'validated' ? (
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 size={24} />
                      </div>
                    ) : application.status === 'rejected' ? (
                      <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 size={24} />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        <Clock size={24} />
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-charcoal-900 text-lg capitalize">
                        {application.status === 'pending' ? 'En attente' :
                         application.status === 'consulted' ? 'Dossier consulté' :
                         application.status === 'email_sent' ? 'E-mail envoyé' :
                         application.status === 'in_review' ? 'En révision' :
                         application.status === 'validated' ? 'Admis' :
                         application.status === 'rejected' ? 'Refusé' :
                         application.status === 'incomplete' ? 'Incomplet' : application.status}
                      </p>
                      <p className="text-sm text-charcoal-500">Votre dossier est actuellement à cette étape. Nous vous notifierons de tout changement.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end">
              <Link to="/documents" className="btn btn-outline gap-2">
                Voir mes documents <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ) : (
          // ── Full Application Form ────────────────────────────────────────────
          <div className="animate-fade-in">
            <p className="section-subtitle mb-8">Veuillez d'abord sélectionner votre type d'admission pour afficher le formulaire adapté.</p>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Type d'Admission Selection (Big Cards) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                <div 
                  onClick={() => setValue('admissionType', 'bachelier')}
                  className={`cursor-pointer rounded-2xl p-6 border-2 transition-all duration-300 ${admissionType === 'bachelier' ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40 shadow-lg shadow-primary-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md'}`}
                >
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 ${admissionType === 'bachelier' ? 'bg-primary-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                    <GraduationCap size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Je suis Bachelier</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Je suis en Terminale ou je viens d'obtenir mon baccalauréat pour une inscription en 1ère année.</p>
                </div>

                <div 
                  onClick={() => setValue('admissionType', 'parallele')}
                  className={`cursor-pointer rounded-2xl p-6 border-2 transition-all duration-300 ${admissionType === 'parallele' ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40 shadow-lg shadow-primary-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md'}`}
                >
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 ${admissionType === 'parallele' ? 'bg-primary-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                    <FileText size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Admission Parallèle</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">J'ai déjà un diplôme (Bac+2, Licence...) et je souhaite intégrer une année supérieure.</p>
                </div>
              </div>

              {/* The rest of the form only shows if a type is selected */}
              {admissionType && (
                <div className="space-y-8 animate-slide-up">
              
              {/* Informations Personnelles */}
              <div className="card !p-8 shadow-lg dark:bg-slate-900 dark:border-slate-800">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-primary-900/40">
                    <User size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-display">Informations Personnelles</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Informations Personnelles (Modifiables) */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Nom *</label>
                    <input {...register('lastName', { required: true })} className="input-field" placeholder="Votre nom" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Prénom *</label>
                    <input {...register('firstName', { required: true })} className="input-field" placeholder="Votre prénom" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Email *</label>
                    <input type="email" {...register('email', { required: true })} className="input-field" placeholder="Votre adresse email" />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Téléphone whatsapp avec indicatif *</label>
                    <input {...register('phone', { required: true })} className="input-field" placeholder="+212 600000000" />
                  </div>
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-sm font-semibold text-charcoal-700">CIN (pour les Marocains) / Passeport (pour les internationaux) *</label>
                    <input {...register('cinOrPassport', { required: true })} className="input-field" placeholder="Numéro de pièce d'identité" />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Date de naissance *</label>
                    <input type="date" {...register('dateOfBirth', { required: true })} className="input-field" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Lieu de naissance *</label>
                    <input {...register('placeOfBirth', { required: true })} className="input-field" placeholder="Ville de naissance" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Nationalité *</label>
                    <select {...register('nationality', { required: true })} className="input-field appearance-none">
                      <option value="">Sélectionner</option>
                      <option value="Marocaine">Marocaine</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Ville de résidence *</label>
                    <input {...register('city', { required: true })} className="input-field" placeholder="Casablanca" />
                  </div>
                </div>
              </div>

              {/* Parcours Académique */}
              <div className="card !p-8 shadow-lg shadow-charcoal-900/5">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-charcoal-50">
                  <div className="p-2.5 rounded-xl bg-primary-50 text-primary-600">
                    <GraduationCap size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-charcoal-900 font-display">Parcours Académique</h2>
                </div>

                {admissionType === 'bachelier' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-charcoal-700">Type de BAC *</label>
                      <input {...register('baccalaureateStream', { required: true })} className="input-field" placeholder="Sciences Mathématiques, PC, SVT..." />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-charcoal-700">Lycée de Provenance *</label>
                      <input {...register('highSchoolName', { required: true })} className="input-field" placeholder="Nom de votre lycée" />
                    </div>
                    
                    <div className="md:col-span-2 mt-4 mb-2">
                      <h3 className="font-semibold text-charcoal-800">Notes au Bac ou Dernière Moyenne de Terminal disponible</h3>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-charcoal-700">Maths *</label>
                      <input type="number" step="0.01" {...register('grades.math', { required: true })} className="input-field" placeholder="ex: 14.5" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-charcoal-700">Physique Chimie *</label>
                      <input type="number" step="0.01" {...register('grades.physics', { required: true })} className="input-field" placeholder="ex: 15.0" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-charcoal-700">Français *</label>
                      <input type="number" step="0.01" {...register('grades.french', { required: true })} className="input-field" placeholder="ex: 16.5" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-charcoal-700">Anglais *</label>
                      <input type="number" step="0.01" {...register('grades.english', { required: true })} className="input-field" placeholder="ex: 18.0" />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-charcoal-700">Type de BAC *</label>
                      <input {...register('baccalaureateStream', { required: true })} className="input-field" placeholder="Sciences Mathématiques, PC, SVT..." />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-sm font-semibold text-charcoal-700">Formation actuelle ou Diplôme obtenu (préciser la spécialité) *</label>
                      <input {...register('currentDiploma', { required: true })} className="input-field" placeholder="ex: DUT Génie Informatique, BTS..." />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-sm font-semibold text-charcoal-700">Dernier établissement supérieur fréquenté (Centre - Ecole - Université) *</label>
                      <input {...register('lastInstitution', { required: true })} className="input-field" placeholder="Nom de l'établissement" />
                    </div>
                  </div>
                )}
              </div>

              {/* Choix de Formation & Comment avez-vous connu ESTEM */}
              <div className="card !p-8 shadow-lg shadow-charcoal-900/5">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-charcoal-50">
                  <div className="p-2.5 rounded-xl bg-primary-50 text-primary-600">
                    <BookOpen size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-charcoal-900 font-display">Formation & Intérêt</h2>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Formation souhaitée *</label>
                    <select {...register('desiredProgram', { required: true })} className="input-field appearance-none">
                      <option value="">Sélectionner</option>
                      <option value="Génie Informatique">Génie Informatique</option>
                      <option value="Génie Civil">Génie Civil</option>
                      <option value="Management des Entreprises">Management des Entreprises</option>
                      <option value="Finance & Comptabilité">Finance & Comptabilité</option>
                      <option value="Marketing Digital">Marketing Digital</option>
                    </select>
                  </div>

                  {admissionType === 'parallele' && (
                    <div className="space-y-1.5 animate-fade-in">
                      <label className="text-sm font-semibold text-charcoal-700">Année d'accès souhaitée *</label>
                      <select {...register('desiredEntryYear', { required: true })} className="input-field appearance-none">
                        <option value="">Sélectionner</option>
                        <option value="2ème année">2ème année</option>
                        <option value="3ème année (Licence)">3ème année (Licence)</option>
                        <option value="4ème année (Master 1)">4ème année (Master 1)</option>
                        <option value="5ème année (Master 2)">5ème année (Master 2)</option>
                      </select>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-charcoal-700">Comment avez-vous connu Estem ? *</label>
                    <select {...register('howDidYouHear', { required: true })} className="input-field appearance-none">
                      <option value="">Sélectionner</option>
                      <option value="social_media">Réseaux Sociaux</option>
                      <option value="friend">Connaissance / Étudiant Estem / Professeur</option>
                      <option value="google">Google</option>
                      <option value="event">Salon / Forum</option>
                      <option value="other">Autre</option>
                    </select>
                  </div>

                  {watch('howDidYouHear') === 'friend' && (
                    <div className="space-y-1.5 animate-fade-in">
                      <label className="text-sm font-semibold text-charcoal-700">
                        Si vous avez connu l'ESTEM grâce à une connaissance ou étudiants Estem ou professeur, merci de préciser son nom et prénom
                      </label>
                      <input {...register('referralName')} className="input-field" placeholder="Nom et Prénom de la personne" />
                    </div>
                  )}

                </div>
              </div>

              {/* Documents Obligatoires */}
              <div className="card !p-8 shadow-lg shadow-charcoal-900/5">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-charcoal-50">
                  <div className="p-2.5 rounded-xl bg-primary-50 text-primary-600">
                    <FileText size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-charcoal-900 font-display">Documents Obligatoires</h2>
                </div>
                
                <p className="text-sm text-charcoal-500 mb-6">
                  Veuillez téléverser tous les documents requis pour valider votre candidature. (Formats acceptés : PDF, JPG, JPEG, PNG, WEBP | Taille max : 20 Mo par document)
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="card !p-5 border border-charcoal-100 flex flex-col justify-between hover:border-primary-300 transition-colors">
                    <div>
                      <h3 className="font-bold text-charcoal-800 mb-1 flex items-center gap-2">
                        {documents.baccalaureate ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Upload size={18} className="text-charcoal-400" />}
                        Diplôme du Baccalauréat *
                      </h3>
                    </div>
                    <div className="mt-4">
                      <input type="file" id="doc-bac" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => handleFileChange(e, 'baccalaureate')} />
                      <label htmlFor="doc-bac" className={`btn btn-sm w-full border-dashed flex justify-center gap-2 cursor-pointer ${documents.baccalaureate ? 'btn-outline border-emerald-500 text-emerald-700 bg-emerald-50' : 'btn-outline'}`}>
                        <Upload size={14} /> {documents.baccalaureate ? documents.baccalaureate.name : 'Choisir un fichier'}
                      </label>
                    </div>
                  </div>

                  {admissionType === 'bachelier' && (
                    <div className="card !p-5 border border-charcoal-100 flex flex-col justify-between hover:border-primary-300 transition-colors">
                      <div>
                        <h3 className="font-bold text-charcoal-800 mb-1 flex items-center gap-2">
                          {documents.bacTranscripts ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Upload size={18} className="text-charcoal-400" />}
                          Relevés de notes du Bac *
                        </h3>
                      </div>
                      <div className="mt-4">
                        <input type="file" id="doc-bac-transcripts" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => handleFileChange(e, 'bacTranscripts')} />
                        <label htmlFor="doc-bac-transcripts" className={`btn btn-sm w-full border-dashed flex justify-center gap-2 cursor-pointer ${documents.bacTranscripts ? 'btn-outline border-emerald-500 text-emerald-700 bg-emerald-50' : 'btn-outline'}`}>
                          <Upload size={14} /> {documents.bacTranscripts ? documents.bacTranscripts.name : 'Choisir un fichier'}
                        </label>
                      </div>
                    </div>
                  )}

                  {admissionType === 'parallele' && (
                    <>
                      <div className="card !p-5 border border-charcoal-100 flex flex-col justify-between hover:border-primary-300 transition-colors">
                        <div>
                          <h3 className="font-bold text-charcoal-800 mb-1 flex items-center gap-2">
                            {documents.postBacDiplomas ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Upload size={18} className="text-charcoal-400" />}
                            Diplômes après le Bac *
                          </h3>
                          <p className="text-xs text-charcoal-500">Tous les diplômes obtenus après le Bac (fusionnés en un seul fichier si possible).</p>
                        </div>
                        <div className="mt-4">
                          <input type="file" id="doc-post-bac" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => handleFileChange(e, 'postBacDiplomas')} />
                          <label htmlFor="doc-post-bac" className={`btn btn-sm w-full border-dashed flex justify-center gap-2 cursor-pointer ${documents.postBacDiplomas ? 'btn-outline border-emerald-500 text-emerald-700 bg-emerald-50' : 'btn-outline'}`}>
                            <Upload size={14} /> {documents.postBacDiplomas ? documents.postBacDiplomas.name : 'Choisir un fichier'}
                          </label>
                        </div>
                      </div>

                      <div className="card !p-5 border border-charcoal-100 flex flex-col justify-between hover:border-primary-300 transition-colors">
                        <div>
                          <h3 className="font-bold text-charcoal-800 mb-1 flex items-center gap-2">
                            {documents.latestTranscripts ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Upload size={18} className="text-charcoal-400" />}
                            Relevés du dernier diplôme *
                          </h3>
                          <p className="text-xs text-charcoal-500">Relevés de notes ou Attestation de réussite (si non délivré).</p>
                        </div>
                        <div className="mt-4">
                          <input type="file" id="doc-latest-transcripts" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => handleFileChange(e, 'latestTranscripts')} />
                          <label htmlFor="doc-latest-transcripts" className={`btn btn-sm w-full border-dashed flex justify-center gap-2 cursor-pointer ${documents.latestTranscripts ? 'btn-outline border-emerald-500 text-emerald-700 bg-emerald-50' : 'btn-outline'}`}>
                            <Upload size={14} /> {documents.latestTranscripts ? documents.latestTranscripts.name : 'Choisir un fichier'}
                          </label>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end sticky bottom-6 z-30">
                <button type="submit" disabled={submitting} className="btn btn-primary px-10 py-4 rounded-xl gap-2 font-bold shadow-2xl shadow-primary-500/40 text-lg hover:-translate-y-1 transition-transform">
                  {submitting ? <div className="spinner w-6 h-6 border-white/30 border-t-white" /> : <><Send size={20} /> Soumettre ma candidature</>}
                </button>
              </div>
              
              </div>
              )}

            </form>
          </div>
        )}
      </div>

      <style>{`
        .input-field {
          width: 100%;
          background-color: rgba(248, 250, 252, 0.5); /* charcoal-50/50 */
          border: 1px solid #e2e8f0; /* charcoal-200 */
          border-radius: 0.75rem; /* xl */
          padding: 0.75rem 1rem;
          color: #1e293b; /* charcoal-800 */
          outline: none;
          transition: all 0.2s;
        }
        .input-field:focus {
          background-color: #ffffff;
          border-color: #f05a1e; /* primary-400 */
          box-shadow: 0 0 0 4px rgba(240, 90, 30, 0.1);
        }
        .input-field:disabled {
          background-color: #f1f5f9;
          color: #64748b;
          cursor: not-allowed;
        }
      `}</style>
    </MainLayout>
  );
};

export default ApplicationPage;
