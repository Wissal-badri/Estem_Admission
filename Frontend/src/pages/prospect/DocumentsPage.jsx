import { useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import { Upload, FileText, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const DocumentsPage = () => {
  const [documents, setDocuments] = useState({
    idCard: null,
    baccalaureate: null,
    transcripts: null,
  });

  const [uploaded, setUploaded] = useState({
    idCard: false,
    baccalaureate: false,
    transcripts: false,
  });

  const handleFileChange = (e, docType) => {
    if (e.target.files[0]) {
      setDocuments({ ...documents, [docType]: e.target.files[0] });
    }
  };

  const handleUpload = (docType) => {
    if (!documents[docType]) {
      return toast.error("Veuillez sélectionner un fichier.");
    }
    // Simulate upload
    const toastId = toast.loading("Envoi en cours...");
    setTimeout(() => {
      setUploaded({ ...uploaded, [docType]: true });
      toast.success("Document envoyé avec succès !", { id: toastId });
    }, 1500);
  };

  const docConfig = [
    { id: 'idCard', title: 'Carte d\'Identité Nationale (CIN)', desc: 'Copie recto-verso.' },
    { id: 'baccalaureate', title: 'Diplôme du Baccalauréat', desc: 'Ou attestation de réussite.' },
    { id: 'transcripts', title: 'Relevés de notes', desc: 'Relevés des 3 dernières années.' },
  ];

  const allUploaded = uploaded.idCard && uploaded.baccalaureate && uploaded.transcripts;

  return (
    <MainLayout>
      <div className="page-container py-8 max-w-4xl">
        <h1 className="section-title mb-2">Mes Documents</h1>
        <p className="section-subtitle mb-8">Uploadez les pièces justificatives requises pour votre dossier d'admission.</p>
        
        {allUploaded && (
          <div className="mb-8 p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start gap-4">
            <ShieldCheck size={24} className="text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-emerald-800">Dossier complet</h3>
              <p className="text-sm text-emerald-600 mt-1">Tous les documents requis ont été envoyés. Notre équipe va les vérifier prochainement.</p>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {docConfig.map(({ id, title, desc }) => (
            <div key={id} className="card !p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${uploaded[id] ? 'bg-emerald-100 text-emerald-600' : 'bg-charcoal-50 text-charcoal-400'}`}>
                  {uploaded[id] ? <CheckCircle2 size={24} /> : <FileText size={24} />}
                </div>
                <div>
                  <h3 className="font-bold text-charcoal-800 mb-1">{title}</h3>
                  <p className="text-sm text-charcoal-500 mb-3">{desc}</p>
                  
                  {uploaded[id] ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
                      <CheckCircle2 size={14} /> Document validé
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-semibold">
                      <AlertCircle size={14} /> En attente d'upload
                    </div>
                  )}
                </div>
              </div>

              {!uploaded[id] && (
                <div className="flex flex-col gap-3 w-full sm:w-auto shrink-0">
                  <input
                    type="file"
                    id={`file-${id}`}
                    className="hidden"
                    onChange={(e) => handleFileChange(e, id)}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <label 
                    htmlFor={`file-${id}`} 
                    className="btn btn-outline border-dashed w-full sm:w-auto cursor-pointer flex justify-center"
                  >
                    <Upload size={16} /> 
                    {documents[id] ? documents[id].name : 'Choisir un fichier'}
                  </label>
                  
                  <button 
                    onClick={() => handleUpload(id)}
                    disabled={!documents[id]}
                    className="btn btn-primary w-full sm:w-auto"
                  >
                    Envoyer
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default DocumentsPage;
