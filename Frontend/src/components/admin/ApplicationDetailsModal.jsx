import { useState, useEffect } from 'react';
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

  useEffect(() => {
    if (isOpen && applicationId) {
      fetchDetails();
    }
  }, [isOpen, applicationId]);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const [appRes, docRes] = await Promise.all([
        api.get(`/applications/${applicationId}`),
        api.get(`/documents?application=${applicationId}`)
      ]);
      setApp(appRes.data.data);
      setDocuments(docRes.data.data);
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors du chargement des détails de la candidature.');
    } finally {
      setLoading(false);
    }
  };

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
      toast.error('Erreur lors de l\'enregistrement du commentaire.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEditComment = (c) => {
    setEditingCommentId(c._id);
    setComment(c.text);
  };

  const handleSendDecision = async (decision) => {
    setIsUpdating(true);
    try {
      await api.post(`/applications/${applicationId}/send-decision`, { decision });
      toast.success(`E-mail de ${decision} envoyé avec succès.`);
      fetchDetails();
      if (onStatusUpdate) onStatusUpdate();
    } catch (err) {
      toast.error('Erreur lors de l\'envoi de l\'e-mail.');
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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 lg:p-6 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[1280px] h-[86vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* ── Modal Top Header ────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-8 py-4 border-b border-slate-200 bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/30 font-bold text-lg shrink-0">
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
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/70">
          {loading || !app ? (
            <div className="flex flex-col justify-center items-center h-80 gap-3">
              <div className="spinner w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-medium text-slate-500">Chargement du dossier candidat...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* ── LEFT COLUMN : Candidate Profile & Documents (7 cols) ── */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Personal Information Card */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
                  <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
                    <h3 className="font-bold text-base text-slate-900 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                        <User size={18} />
                      </div>
                      Informations Personnelles
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
                    <div>
                      <span className="text-slate-400 text-xs font-medium block mb-1 uppercase tracking-wider">Nom & Prénom</span>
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
                
                {/* Decision / Email Actions Card (Commercial ONLY) */}
                {userRole === 'commercial' && (
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 shadow-md text-white border border-slate-800">
                    <h3 className="font-bold text-sm mb-1 flex items-center gap-2">
                      <Mail size={16} className="text-orange-400" /> Action Commerciale / E-mail
                    </h3>
                    <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                      L'envoi d'un e-mail d'admission ou de refus mettra à jour le statut en <strong className="text-white">"E-mail envoyé"</strong> et notifiera le candidat.
                    </p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button 
                        onClick={() => handleSendDecision('admission')}
                        disabled={isUpdating}
                        className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        <CheckCircle size={14} /> E-mail d'Admission
                      </button>
                      <button 
                        onClick={() => handleSendDecision('refus')}
                        disabled={isUpdating}
                        className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        <XCircle size={14} /> E-mail de Refus
                      </button>
                    </div>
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
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Admin & Commercial</span>
                  </div>

                  {/* Comments List */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-4 max-h-[350px]">
                    {app.adminComments?.length === 0 ? (
                      <div className="text-center py-10">
                        <MessageSquare size={32} className="mx-auto text-slate-300 mb-2" />
                        <p className="text-xs font-medium text-slate-400">Aucun commentaire interne pour l'instant.</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Rédigez une note ci-dessous.</p>
                      </div>
                    ) : (
                      app.adminComments?.map((c, i) => (
                        <div 
                          key={i} 
                          className={`p-3.5 rounded-xl text-xs border transition-all ${
                            editingCommentId === c._id ? 'bg-orange-50/60 border-orange-300 ring-2 ring-orange-100' : 'bg-slate-50/80 border-slate-200/70 hover:border-slate-300'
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
                      className={`w-full p-3 rounded-xl border text-xs text-slate-900 focus:outline-none transition-all resize-none min-h-[85px] ${
                        editingCommentId 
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
                          <><Check size={14} /> Enregistrer la modification</>
                        ) : (
                          <><Send size={14} /> Enregistrer le commentaire</>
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
    </div>,
    document.body
  );
};
