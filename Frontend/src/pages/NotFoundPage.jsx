import { Link } from 'react-router-dom';
import { BookOpen, Home, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6">
    <div className="text-center animate-fade-in-up">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center mx-auto mb-6 shadow-lg">
        <BookOpen size={36} className="text-white" />
      </div>
      <p className="text-8xl font-black font-display text-gradient mb-4"
        style={{ background: 'linear-gradient(135deg,#F05A1E,#D94A10)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        404
      </p>
      <h1 className="text-2xl font-bold text-charcoal-800 font-display mb-3">Page introuvable</h1>
      <p className="text-charcoal-400 text-sm mb-8 max-w-sm mx-auto">
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <div className="flex items-center gap-3 justify-center">
        <Link to="/" className="btn btn-primary">
          <Home size={15} /> Retour à l'accueil
        </Link>
        <button onClick={() => window.history.back()} className="btn btn-ghost">
          <ArrowLeft size={15} /> Retour
        </button>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
