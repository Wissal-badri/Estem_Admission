import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  X, Download, FileText, CheckCircle, Clock, XCircle,
  MessageSquare, Send, Mail, Edit2, Check, User, BookOpen,
  GraduationCap, Phone, Calendar, Globe, ExternalLink, ShieldCheck,
  Award, School, FileCheck, Hash, AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const ApplicationDetailsModal = ({ isOpen, onClose, applicationId, onStatusUpdate, userRole }) => {
  const [app, setApp] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastEmailNotice, setLastEmailNotice] = useState(null);

  const fetchDetails = useCallback(async () => {
    if (!applicationId) return;
    setLoading(true);
    setLastEmailNotice(null);
    try {
      const appRes = await api.get(`/applications/${applicationId}`);
      setApp(appRes.data.data);

      try {
        const docRes = await api.get(`/documents?application=${applicationId}`);
        setDocuments(docRes.data.data || []);
      } catch (docErr) {
        console.warn('Could not fetch application documents:', docErr);
        setDocuments([]);
      }
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors du chargement des détails de la candidature.');
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    let active = true;
    if (isOpen && applicationId) {
      const load = async () => {
        if (active) await fetchDetails();
      };
      load();
    }
    return () => { active = false; };
  }, [isOpen, applicationId, fetchDetails]);

  const handleAddOrUpdateComment = async () => {
    if (!comment.trim()) return;
    setIsUpdating(true);
    try {
      if (editingCommentId) {
        await api.put(`/applications/${applicationId}/comment/${editingCommentId}`, { text: comment });
        toast.success('Commentaire mis à jour.');
        setEditingCommentId(null);
      } else {
        await api.post(`/applications/${applicationId}/comment`, { text: comment });
        toast.success('Commentaire ajouté avec succès.');
      }
      setComment('');
      fetchDetails();
    } catch (err) {
      console.error('Error adding/updating comment:', err);
      toast.error('Erreur lors de l\'enregistrement du commentaire.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEditComment = (c) => {
    setEditingCommentId(c._id);
    setComment(c.text);
  };

  const [emailPreviewModal, setEmailPreviewModal] = useState({
    isOpen: false,
    decision: 'admission',
    subject: '',
    customMessage: '',
  });

  const handleOpenEmailPreview = (decision) => {
    const isAdmission = decision === 'admission';
    const candidateName = `${app?.applicant?.firstName || ''} ${app?.applicant?.lastName || ''}`.trim() || 'Candidat';
    const ref = app?.referenceNumber || 'APP-2026';
    const prog = app?.desiredProgram || 'la formation demandée';

    setEmailPreviewModal({
      isOpen: true,
      decision,
      subject: isAdmission
        ? `🎉 Félicitations ! Votre dossier d'admission ESTEM a été validé — ${ref}`
        : `Information concernant votre dossier d'admission ESTEM — ${ref}`,
      customMessage: isAdmission
        ? `Bonjour ${candidateName},\n\nNous avons le plaisir de vous informer que votre dossier d'admission (Réf: ${ref}) pour la formation "${prog}" a été retenu avec succès par notre commission pédagogique.`
        : `Bonjour ${candidateName},\n\nNous avons bien examiné votre dossier d'admission (Réf: ${ref}) pour la formation "${prog}". Nous sommes au regret de vous informer que votre candidature n'a pas été retenue pour cette session.`
    });
  };

  const handleConfirmSendEmail = async () => {
    setIsUpdating(true);
    try {
      const res = await api.post(`/applications/${applicationId}/send-decision`, {
        decision: emailPreviewModal.decision,
        subject: emailPreviewModal.subject,
        customMessage: emailPreviewModal.customMessage,
      });

      const isAdmission = emailPreviewModal.decision === 'admission';
      const recipient = app?.applicant?.email || 'le candidat';
      const msg = `E-mail d'${isAdmission ? 'admission' : 'refus'} envoyé avec succès à ${recipient}.`;

      setLastEmailNotice({
        type: isAdmission ? 'success' : 'error',
        text: msg,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      });

      toast.success(res.data?.message || msg);
      setEmailPreviewModal({ isOpen: false, decision: 'admission', subject: '', customMessage: '' });
      await fetchDetails();
      if (onStatusUpdate) onStatusUpdate();
    } catch (err) {
      console.error('Error sending decision email:', err);
      const errMsg = err.response?.data?.message || 'Erreur lors de l\'envoi de l\'e-mail.';
      toast.error(errMsg);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAdminApproveOK = async () => {
    setIsUpdating(true);
    try {
      await api.put(`/applications/${applicationId}/status`, { status: 'validated' });
      toast.success('Validation (OK Admin) accordée avec succès ! Le commercial peut désormais envoyer l\'e-mail d\'admission.');
      await fetchDetails();
      if (onStatusUpdate) onStatusUpdate();
    } catch (err) {
      console.error('Error approving application by Admin:', err);
      toast.error('Erreur lors de la validation par l\'admin.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDownloadDoc = (doc) => {
    const url = `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}/uploads/${doc.storedName}`;
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.originalName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = () => {
    documents.forEach((doc, index) => {
      setTimeout(() => {
        handleDownloadDoc(doc);
      }, index * 400);
    });
  };

  if (!isOpen) return null;

  const statusConfig = {
    pending: { label: 'En attente', color: 'bg-amber-100 text-amber-800 border-amber-300', icon: Clock },
    consulted: { label: 'Dossier consulté', color: 'bg-blue-100 text-blue-800 border-blue-300', icon: ShieldCheck },
    email_sent: { label: 'E-mail envoyé', color: 'bg-indigo-100 text-indigo-800 border-indigo-300', icon: Mail },
    in_review: { label: 'En révision', color: 'bg-purple-100 text-purple-800 border-purple-300', icon: Clock },
    validated: { label: 'Admis', color: 'bg-emerald-100 text-emerald-800 border-emerald-300', icon: CheckCircle },
    rejected: { label: 'Refusé', color: 'bg-rose-100 text-rose-800 border-rose-300', icon: XCircle },
    incomplete: { label: 'Incomplet', color: 'bg-orange-100 text-orange-800 border-orange-300', icon: AlertCircle },
  };

  const currentStatus = app ? (statusConfig[app.status] || { label: app.status, color: 'bg-slate-100 text-slate-800 border-slate-300', icon: Clock }) : null;
  const StatusIcon = currentStatus?.icon || Clock;

  return createPortal(
    <>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 lg:p-6 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-[1280px] h-[86vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">

          {/* ── Modal Top Header ────────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-8 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 text-white shrink-0">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white shadow-lg shadow-primary-500/30 font-bold text-lg shrink-0">
                {app?.applicant?.firstName?.[0] || 'C'}{app?.applicant?.lastName?.[0] || 'A'}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-lg font-bold font-display tracking-wide text-white truncate">
                    {app?.applicant?.firstName} {app?.applicant?.lastName}
                  </h2>
                  {app && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-orange-300 border border-white/15">
                      <Hash size={12} /> {app.referenceNumber}
                    </span>
                  )}
                  {currentStatus && (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold border ${currentStatus.color}`}>
                      <StatusIcon size={13} /> {currentStatus.label}
                    </span>
                  )}
                </div>
                {app && (
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-4">
                    <span className="flex items-center gap-1"><Clock size={13} className="text-slate-400" /> Soumis le {new Date(app.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    <span className="flex items-center gap-1 capitalize"><GraduationCap size={13} className="text-slate-400" /> Type : {app.admissionType === 'parallele' ? 'Admission Parallèle' : 'Bachelier'}</span>
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all border border-white/10 shrink-0"
              title="Fermer la fenêtre"
            >
              <X size={20} />
            </button>
          </div>

          {/* ── Modal Main Body ────────────────────────────────────────────── */}
          <div className="p-6 overflow-y-auto flex-1 bg-slate-50/70 dark:bg-slate-950/70">
            {loading || !app ? (
              <div className="flex flex-col justify-center items-center h-80 gap-3">
                <div className="spinner w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Chargement du dossier candidat...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* ── LEFT COLUMN : Candidate Profile & Documents (7 cols) ── */}
                <div className="lg:col-span-7 space-y-6">

                  {/* Personal Information Card */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 dark:border-slate-800">
                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                          <User size={18} />
                        </div>
                        Informations Personnelles
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Nom et Prénom</span>
                        <span className="font-semibold text-slate-900 text-sm">{app.applicant?.firstName} {app.applicant?.lastName}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Adresse E-mail</span>
                        <span className="font-semibold text-slate-900 text-sm break-all flex items-center gap-1.5">
                          <Mail size={14} className="text-slate-400 shrink-0" /> {app.applicant?.email}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Téléphone</span>
                        <span className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                          <Phone size={14} className="text-slate-400 shrink-0" /> {app.applicant?.phone || 'Non renseigné'}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">CIN / Passeport</span>
                        <span className="font-semibold text-slate-900 text-sm">{app.prospect?.cinOrPassport || 'Non renseigné'}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Date de naissance</span>
                        <span className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                          <Calendar size={14} className="text-slate-400 shrink-0" />
                          {app.prospect?.dateOfBirth ? new Date(app.prospect.dateOfBirth).toLocaleDateString('fr-FR') : 'Non renseigné'}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Nationalité</span>
                        <span className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                          <Globe size={14} className="text-slate-400 shrink-0" />
                          {app.prospect?.nationality || 'Marocaine'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Academic Background Card */}
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
                    <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
                      <h3 className="font-bold text-base text-slate-900 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                          <BookOpen size={18} />
                        </div>
                        Parcours Académique
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm mb-5">
                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Filière Demandée</span>
                        <span className="font-bold text-orange-600 text-sm">{app.desiredProgram}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Type d'Admission</span>
                        <span className="font-semibold text-slate-900 text-sm capitalize">{app.admissionType === 'parallele' ? 'Admission Parallèle' : 'Bachelier'}</span>
                      </div>

                      {app.admissionType === 'parallele' && (
                        <div>
                          <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Diplôme Actuel</span>
                          <span className="font-semibold text-slate-900 text-sm">{app.prospect?.currentDiploma || 'Non renseigné'}</span>
                        </div>
                      )}

                      <div>
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Série du Bac</span>
                        <span className="font-semibold text-slate-900 text-sm">{app.prospect?.baccalaureateStream || 'Non renseigné'}</span>
                      </div>

                      <div className="sm:col-span-2">
                        <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Lycée / Établissement d'Origine</span>
                        <span className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                          <School size={15} className="text-slate-400 shrink-0" />
                          {app.prospect?.highSchoolName || app.prospect?.lastInstitution || 'Non renseigné'}
                        </span>
                      </div>
                    </div>

                    {/* Grades Section */}
                    {app.prospect?.grades && (
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/60">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                          <Award size={14} className="text-orange-500" /> Notes Renseignées par le Candidat
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                          {app.prospect.grades.math && (
                            <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                              <span className="text-xs text-slate-400 font-medium block">Mathématiques</span>
                              <span className="text-sm font-bold text-slate-900">{app.prospect.grades.math} <span className="text-xs font-normal text-slate-400">/20</span></span>
                            </div>
                          )}
                          {app.prospect.grades.physics && (
                            <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                              <span className="text-xs text-slate-400 font-medium block">Physique</span>
                              <span className="text-sm font-bold text-slate-900">{app.prospect.grades.physics} <span className="text-xs font-normal text-slate-400">/20</span></span>
                            </div>
                          )}
                          {app.prospect.grades.french && (
                            <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                              <span className="text-xs text-slate-400 font-medium block">Français</span>
                              <span className="text-sm font-bold text-slate-900">{app.prospect.grades.french} <span className="text-xs font-normal text-slate-400">/20</span></span>
                            </div>
                          )}
                          {app.prospect.grades.english && (
                            <div className="bg-white p-2 rounded-lg border border-slate-200/60">
                              <span className="text-xs text-slate-400 font-medium block">Anglais</span>
                              <span className="text-sm font-bold text-slate-900">{app.prospect.grades.english} <span className="text-xs font-normal text-slate-400">/20</span></span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Documents Card */}
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
                    <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
                      <h3 className="font-bold text-base text-slate-900 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <FileCheck size={18} />
                        </div>
                        Documents Téléversés ({documents.length})
                      </h3>
                      {documents.length > 1 && (
                        <button
                          onClick={handleDownloadAll}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1.5 border border-slate-200"
                        >
                          <Download size={14} /> Télécharger tout le dossier
                        </button>
                      )}
                    </div>

                    {documents.length === 0 ? (
                      <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-200/60 border-dashed">
                        <FileText size={28} className="mx-auto text-slate-300 mb-1" />
                        <p className="text-xs text-slate-500 font-medium">Aucun document téléversé pour cette candidature.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {documents.map((doc) => (
                          <div key={doc._id} className="p-3.5 rounded-xl border border-slate-200/80 hover:border-orange-300 transition-all bg-white flex flex-col justify-between group">
                            <div className="flex items-start gap-2.5 mb-2.5">
                              <div className="p-2 rounded-lg bg-orange-50 text-orange-600 shrink-0">
                                <FileText size={18} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-xs text-slate-900 truncate" title={doc.originalName}>
                                  {doc.originalName}
                                </p>
                                <p className="text-[11px] text-slate-400 mt-0.5 uppercase tracking-wider">
                                  {doc.documentType} • {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleDownloadDoc(doc)}
                              className="w-full py-1.5 px-3 rounded-lg bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-orange-600 text-xs font-semibold border border-slate-200/80 hover:border-orange-200 transition-all flex items-center justify-center gap-1.5"
                            >
                              <ExternalLink size={12} /> Consulter / Télécharger
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* ── RIGHT COLUMN : Comments & Commercial Actions (5 cols) ── */}
                <div className="lg:col-span-5 space-y-6 flex flex-col h-full">

                  {/* Decision / Email Actions Card (Admin et Commercial) */}
                  {(userRole === 'commercial' || userRole === 'admin') && (
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 shadow-md text-white border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm flex items-center gap-2">
                          <Mail size={16} className="text-orange-400" /> Action Commerciale / E-mail
                        </h3>
                        <span className="text-[10px] font-semibold bg-white/10 px-2 py-0.5 rounded-md text-slate-300">
                          {userRole === 'admin' ? 'Admin & Commercial' : 'Commercial'}
                        </span>
                      </div>

                      {/* Step 1: Admin OK Validation Banner & Action (Admin Only) */}
                      {userRole === 'admin' && (
                        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                              <ShieldCheck size={15} /> Étape 1 : Validation Admin (OK Admin)
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${(app?.status === 'validated' || app?.status === 'email_sent')
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}>
                              {(app?.status === 'validated' || app?.status === 'email_sent') ? '✅ OK Admin Accordé' : '⏳ En attente OK Admin'}
                            </span>
                          </div>

                          {(app?.status !== 'validated' && app?.status !== 'email_sent') ? (
                            <button
                              onClick={handleAdminApproveOK}
                              disabled={isUpdating}
                              className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                            >
                              <CheckCircle size={14} /> Accorder l&apos;OK Admin (Valider le Dossier)
                            </button>
                          ) : (
                            <p className="text-[11px] text-emerald-300 font-medium">
                              L&apos;Admin a validé cette candidature. Le commercial peut maintenant envoyer l&apos;e-mail d&apos;admission.
                            </p>
                          )}
                        </div>
                      )}

                      <p className="text-xs text-slate-300 leading-relaxed">
                        L&apos;envoi d&apos;un e-mail d&apos;admission nécessite d&apos;abord l&apos;accord <strong className="text-amber-400">&quot;OK Admin&quot;</strong>.
                      </p>

                      {/* Step 2: Email Action Buttons */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          onClick={() => handleOpenEmailPreview('admission')}
                          disabled={isUpdating || (userRole === 'commercial' && app?.status !== 'validated' && app?.status !== 'email_sent')}
                          title={(userRole === 'commercial' && app?.status !== 'validated' && app?.status !== 'email_sent') ? "L'Admin doit d'abord accorder son OK" : "Prévisualiser et envoyer l'e-mail"}
                          className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 disabled:hover:bg-emerald-600 disabled:cursor-not-allowed active:scale-95 cursor-pointer"
                        >
                          <CheckCircle size={14} /> Prévisualiser E-mail d&apos;Admission
                        </button>
                        <button
                          onClick={() => handleOpenEmailPreview('refus')}
                          disabled={isUpdating}
                          className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 active:scale-95 cursor-pointer"
                        >
                          <XCircle size={14} /> Prévisualiser E-mail de Refus
                        </button>
                      </div>

                      {/* Warning Notice for Commercial if OK Admin is missing */}
                      {userRole === 'commercial' && app?.status !== 'validated' && app?.status !== 'email_sent' && (
                        <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-800/80 text-amber-300 text-xs font-medium flex items-center gap-2">
                          <AlertCircle size={15} className="shrink-0 text-amber-400" />
                          <span>🔒 L&apos;Admin doit d&apos;abord accorder son <strong>OK Admin</strong> avant que vous ne puissiez envoyer l&apos;e-mail d&apos;admission.</span>
                        </div>
                      )}

                      {/* Live Email Action Notice Banner */}
                      {lastEmailNotice && (
                        <div className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2.5 animate-fade-in ${lastEmailNotice.type === 'success' ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-800' : 'bg-rose-950/90 text-rose-300 border border-rose-800'
                          }`}>
                          <Mail size={16} className="shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="leading-snug">{lastEmailNotice.text}</p>
                            <span className="text-[10px] opacity-75 mt-0.5 block">Envoyé à {lastEmailNotice.time}</span>
                          </div>
                        </div>
                      )}

                      {/* Persistent Email Sent Status Banner */}
                      {app?.status === 'email_sent' && !lastEmailNotice && (
                        <div className="p-3 rounded-xl text-xs font-medium bg-indigo-950/90 text-indigo-200 border border-indigo-800/80 flex items-start gap-2.5">
                          <Mail size={16} className="shrink-0 text-indigo-400 mt-0.5" />
                          <div>
                            <p className="font-semibold text-white">Un e-mail de décision a été transmis à ce candidat.</p>
                            <p className="text-[11px] text-indigo-300 mt-0.5">Destinataire : <strong className="text-white">{app.applicant?.email}</strong></p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Internal Comments Panel */}
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 flex-1 flex flex-col min-h-[420px]">
                    <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
                      <h3 className="font-bold text-base text-slate-900 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                          <MessageSquare size={18} />
                        </div>
                        Commentaires Internes ({app.adminComments?.length || 0})
                      </h3>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Admin et Commercial</span>
                    </div>

                    {/* Comments List */}
                    <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-4 max-h-[350px]">
                      {app.adminComments?.length === 0 ? (
                        <div className="text-center py-10">
                          <MessageSquare size={32} className="mx-auto text-slate-300 mb-2" />
                          <p className="text-xs font-medium text-slate-400">{"Aucun commentaire interne pour l'instant."}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Rédigez une note ci-dessous.</p>
                        </div>
                      ) : (
                        app.adminComments?.map((c, i) => (
                          <div
                            key={i}
                            className={`p-3.5 rounded-xl text-xs border transition-all ${editingCommentId === c._id ? 'bg-orange-50/60 border-orange-300 ring-2 ring-orange-100' : 'bg-slate-50/80 border-slate-200/70 hover:border-slate-300'
                              }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-slate-900 text-white font-bold text-[10px] flex items-center justify-center">
                                  {c.author?.firstName?.[0] || 'A'}
                                </div>
                                <span className="font-bold text-slate-900 text-xs">
                                  {c.author?.firstName} {c.author?.lastName}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-400">
                                  {new Date(c.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <button
                                  onClick={() => handleEditComment(c)}
                                  className="p-0.5 text-slate-400 hover:text-orange-600 transition-colors"
                                  title="Modifier ce commentaire"
                                >
                                  <Edit2 size={12} />
                                </button>
                              </div>
                            </div>
                            <p className="text-slate-700 text-xs leading-relaxed whitespace-pre-wrap pl-7">
                              {c.text}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Comment Textarea & Actions */}
                    <div className="pt-3.5 border-t border-slate-100 mt-auto">
                      <textarea
                        className={`w-full p-3 rounded-xl border text-xs text-slate-900 focus:outline-none transition-all resize-none min-h-[85px] ${editingCommentId
                            ? 'border-orange-400 ring-2 ring-orange-100 bg-orange-50/20'
                            : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 bg-slate-50/50'
                          }`}
                        placeholder={editingCommentId ? "Modification du commentaire..." : "Rédiger un commentaire interne..."}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      ></textarea>

                      <div className="flex items-center gap-2 mt-2.5">
                        <button
                          className="flex-1 py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md shadow-orange-600/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                          onClick={handleAddOrUpdateComment}
                          disabled={isUpdating || !comment.trim()}
                        >
                          {editingCommentId ? (
                            <span className="flex items-center gap-1.5"><Check size={14} /> Enregistrer la modification</span>
                          ) : (
                            <span className="flex items-center gap-1.5"><Send size={14} /> Enregistrer le commentaire</span>
                          )}
                        </button>

                        {editingCommentId && (
                          <button
                            className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs transition-colors"
                            onClick={() => { setEditingCommentId(null); setComment(''); }}
                          >
                            Annuler
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Sub-Modal: Interactive Email Verification & Preview ────────── */}
      {emailPreviewModal.isOpen && (
        <div className="fixed inset-0 z-[10050] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-sm" onClick={() => setEmailPreviewModal(prev => ({ ...prev, isOpen: false }))}></div>
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-fade-in-up flex flex-col max-h-[90vh]">

            {/* Modal Header */}
            <div className={`px-6 py-4 flex items-center justify-between border-b ${emailPreviewModal.decision === 'admission'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white'
                : 'bg-gradient-to-r from-rose-600 to-red-700 text-white'
              }`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/20">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base font-display">
                    {"Vérification et Aperçu de l'E-mail d'"}{emailPreviewModal.decision === 'admission' ? 'Admission' : 'Refus'}
                  </h3>
                  <p className="text-xs text-white/80">{"Vérifiez et personnalisez le contenu avant de confirmer l'envoi"}</p>
                </div>
              </div>
              <button
                onClick={() => setEmailPreviewModal(prev => ({ ...prev, isOpen: false }))}
                className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content / Form */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1 text-sm text-slate-800 dark:text-slate-200">

              {/* Recipient info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Destinataire</label>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <User size={14} className="text-primary-500" />
                    <span>{app?.applicant?.firstName} {app?.applicant?.lastName} ({app?.applicant?.email})</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Formation concernée</label>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    <BookOpen size={14} className="text-primary-500" />
                    <span className="truncate">{app?.desiredProgram}</span>
                  </div>
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">{"Objet de l'e-mail"}</label>
                <input
                  type="text"
                  value={emailPreviewModal.subject}
                  onChange={(e) => setEmailPreviewModal(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium focus:ring-2 focus:ring-primary-400 outline-none"
                />
              </div>

              {/* Message Textarea */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Message principal (modifiable)</label>
                <textarea
                  rows={4}
                  value={emailPreviewModal.customMessage}
                  onChange={(e) => setEmailPreviewModal(prev => ({ ...prev, customMessage: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary-400 outline-none resize-none"
                />
              </div>

              {/* Visual Template Live Preview */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Aperçu visuel réel pour le candidat</label>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      🎓 ESTEM ADMISSION — Notification Officielle
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${emailPreviewModal.decision === 'admission' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                      {emailPreviewModal.decision === 'admission' ? 'ADMIS' : 'REFUSÉ'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed font-sans">
                    {emailPreviewModal.customMessage}
                  </p>

                  <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                    <span>Cordialement,<br /><strong>{"L'équipe des Admissions ESTEM"}</strong></span>
                    <span className="text-[10px] text-slate-400">Réf: {app?.referenceNumber}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions Footer */}
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEmailPreviewModal(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                disabled={isUpdating || !emailPreviewModal.subject.trim()}
                onClick={handleConfirmSendEmail}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${emailPreviewModal.decision === 'admission'
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                    : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
                  }`}
              >
                {isUpdating ? (
                  <div className="spinner w-4 h-4" />
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Send size={15} /> {"Confirmer et Envoyer l'E-mail"}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>
      )}
    </>,
    document.body
  );
};
