import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import MainLayout from '../../layouts/MainLayout';
import api from '../../services/api';
import { Send, MessageSquare, Bot, User, Sparkles, RefreshCw, ArrowRight } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// Asset pour E.V.A.
import CharGreeting from '../../assets/4.png';

const SESSION_KEY = 'estem_chat_session';

const ChatPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Bonjour ${user?.firstName || ''} ! 👋 Je suis E.V.A., votre assistante d'admission virtuelle. Je peux vous aider à trouver le programme qui correspond à votre profil, répondre à vos questions sur nos formations et conditions d'admission, et vous guider pas à pas dans votre inscription. Comment puis-je vous aider aujourd'hui ?`,
      id: 'initial',
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) return stored;
    const newId = uuidv4();
    sessionStorage.setItem(SESSION_KEY, newId);
    return newId;
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleConfirmApplication = async (candidate) => {
    if (user) {
      try {
        const prospectUpdate = {
          currentDiploma: candidate.diplome,
          desiredProgram: candidate.filiere,
          desiredStartDate: candidate.annee_integration,
        };
        
        if (candidate.source_estem) {
          const src = candidate.source_estem.toLowerCase();
          if (src.includes('insta') || src.includes('face') || src.includes('twitter') || src.includes('link') || src.includes('tik') || src.includes('social') || src.includes('résea')) {
            prospectUpdate.howDidYouHear = 'social_media';
          } else if (src.includes('ami') || src.includes('famill') || src.includes('proche') || src.includes('parent')) {
            prospectUpdate.howDidYouHear = 'friend';
          } else if (src.includes('goog') || src.includes('recherch') || src.includes('web') || src.includes('site')) {
            prospectUpdate.howDidYouHear = 'google';
          } else if (src.includes('salon') || src.includes('forum') || src.includes('événe') || src.includes('visite')) {
            prospectUpdate.howDidYouHear = 'event';
          } else if (src.includes('chat') || src.includes('naya') || src.includes('assistant')) {
            prospectUpdate.howDidYouHear = 'chatbot';
          } else {
            prospectUpdate.howDidYouHear = 'other';
          }
        }
        
        await api.put('/prospects/my', prospectUpdate);
        toast.success('Votre profil a été pré-rempli avec succès !');
        navigate('/profile');
      } catch (err) {
        toast.error('Erreur lors du pré-remplissage du profil.');
      }
    } else {
      sessionStorage.setItem('estem_draft_candidate', JSON.stringify(candidate));
      toast.success('Informations mémorisées ! Créez votre compte pour pré-remplir votre dossier.');
      navigate('/register');
    }
  };

  const renderMessageContent = (msg) => {
    if (msg.role === 'user') return msg.content;

    try {
      const parsed = JSON.parse(msg.content);
      if (parsed.ready_for_application && parsed.candidate) {
        const { diplome, filiere, annee_integration, source_estem } = parsed.candidate;
        return (
          <div className="mt-1 p-5 bg-gradient-to-br from-charcoal-800 to-charcoal-900 border border-charcoal-700/50 rounded-2xl text-white shadow-xl max-w-sm sm:max-w-md animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                <Sparkles size={20} className="text-white animate-pulse" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Dossier prêt !</h4>
                <p className="text-[11px] text-primary-200">Pré-remplissage automatique activé</p>
              </div>
            </div>
            
            <div className="space-y-3 my-4 text-xs bg-black/20 rounded-xl p-4 border border-white/5">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-white/50">🎓 Diplôme</span>
                <span className="font-semibold text-white/95">{diplome || '—'}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-white/50">💼 Filière</span>
                <span className="font-semibold text-white/95 text-right max-w-[150px] truncate">{filiere || '—'}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <span className="text-white/50">📅 Rentrée</span>
                <span className="font-semibold text-white/95">{annee_integration || '—'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/50">📣 Découverte</span>
                <span className="font-semibold text-white/95">{source_estem || '—'}</span>
              </div>
            </div>

            <button
              onClick={() => handleConfirmApplication(parsed.candidate)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 shadow-lg shadow-primary-500/30 active:scale-95 transition-all text-white border-0 mt-2 group"
            >
              Confirmer et postuler <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        );
      }
    } catch (e) {}

    return msg.content;
  };

  const sendDirectMessage = async (text) => {
    if (!text.trim() || loading) return;

    const userMsg = { role: 'user', content: text.trim(), id: Date.now().toString() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chat/message', {
        message: text.trim(),
        sessionId,
      });
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: res.data.data.response,
        id: res.data.data.messageId,
      }]);
    } catch (err) {
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: 'Je rencontre une difficulté technique. Veuillez réessayer dans quelques instants.',
        id: 'error-' + Date.now(),
        isError: true,
      }]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    sendDirectMessage(input);
  };

  const clearChat = () => {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.reload();
  };

  const suggestedQuestions = [
    'Quels programmes proposez-vous ?',
    'Conditions d\'admission',
    'Comment déposer mon dossier ?',
    'Frais de scolarité',
  ];

  return (
    <MainLayout>
      <div className="page-container py-6 h-full min-h-[calc(100vh-64px)]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-120px)]">
          
          {/* Left Column: E.V.A Character */}
          <div className="hidden lg:flex flex-col relative rounded-[2rem] overflow-hidden bg-white border border-charcoal-100/50 shadow-sm items-center justify-center group h-full">
            
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(240,90,30,0.06),transparent_55%,rgba(26,26,46,0.04))]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_rgba(255,255,255,0.7)_0%,_transparent_60%)]" />
            
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-gradient-to-br from-orange-500/10 to-orange-600/5 blur-[80px] pointer-events-none" />
            <div className="absolute top-1/4 left-1/4 w-[250px] h-[250px] rounded-full border border-orange-500/10 animate-pulse pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full border border-orange-500/10 pointer-events-none" style={{ animation: 'eva-float 6s ease-in-out infinite' }} />

            <div className="absolute top-8 text-center z-20 w-full px-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-xl shadow-primary-500/20 mb-3">
                <Sparkles size={24} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold font-display text-charcoal-900 tracking-tight">Assistante E.V.A.</h2>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <p className="text-sm font-semibold text-emerald-600 tracking-wide uppercase">En ligne</p>
              </div>
            </div>
            
            {/* The Character Image */}
            <div className="relative z-10 flex h-full w-full items-end justify-center pt-24 overflow-hidden">
              <img
                src={CharGreeting}
                alt="E.V.A."
                className="relative z-10 w-[95%] max-w-[380px] object-contain transition-transform duration-700 ease-in-out group-hover:scale-105"
                style={{
                  animation: 'eva-float 4s ease-in-out infinite',
                }}
              />
            </div>
            <style>{`
              @keyframes eva-float {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
              }
            `}</style>
          </div>

          {/* Right Column: Chat Interface */}
          <div className="lg:col-span-2 flex flex-col h-full bg-white rounded-[2rem] shadow-xl shadow-charcoal-900/5 border border-charcoal-100 overflow-hidden relative">
            
            {/* Header (Mobile only) */}
            <div className="lg:hidden px-6 py-4 border-b border-charcoal-50 flex items-center justify-between bg-white/80 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-md">
                  <Sparkles size={20} className="text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-charcoal-800 font-display">Assistante E.V.A.</h2>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs text-emerald-600 font-medium">Disponible</span>
                  </div>
                </div>
              </div>
              <button onClick={clearChat} className="p-2 rounded-xl text-charcoal-400 hover:text-primary-500 hover:bg-primary-50 transition-all">
                <RefreshCw size={18} />
              </button>
            </div>

            {/* Desktop Toolbar */}
            <div className="hidden lg:flex absolute top-4 right-4 z-20">
               <button
                onClick={clearChat}
                className="flex items-center gap-2 px-4 py-2 bg-charcoal-50 hover:bg-charcoal-100 text-charcoal-600 rounded-xl text-sm font-semibold transition-colors"
              >
                <RefreshCw size={14} /> Réinitialiser
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth" id="chat-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-4 animate-fade-in-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-2xl flex-shrink-0 flex items-center justify-center text-white text-sm font-bold shadow-md ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-charcoal-700 to-charcoal-800'
                      : 'bg-gradient-to-br from-primary-500 to-primary-600'
                  }`}>
                    {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                  </div>

                  {/* Bubble */}
                  <div className={`max-w-[85%] sm:max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                    <div className={`px-5 py-4 rounded-[1.25rem] text-[15px] leading-relaxed whitespace-pre-line shadow-sm ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-br from-charcoal-800 to-charcoal-900 text-white rounded-tr-sm'
                        : msg.isError
                          ? 'bg-red-50 text-red-700 border border-red-100 rounded-tl-sm'
                          : 'bg-charcoal-50 text-charcoal-800 border border-charcoal-100 rounded-tl-sm'
                    }`}>
                      {renderMessageContent(msg)}
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {loading && (
                <div className="flex gap-4 animate-fade-in">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex-shrink-0 flex items-center justify-center shadow-md">
                    <Bot size={18} className="text-white" />
                  </div>
                  <div className="bg-charcoal-50 border border-charcoal-100 rounded-[1.25rem] rounded-tl-sm px-5 py-4 flex items-center gap-2 h-14">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="w-2.5 h-2.5 rounded-full bg-primary-400 animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Section (Suggestions + Input) */}
            <div className="p-6 bg-white border-t border-charcoal-50">
              {/* Suggested Questions */}
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendDirectMessage(q)}
                      className="text-xs font-medium bg-charcoal-50/50 border border-charcoal-100 text-charcoal-600 px-4 py-2 rounded-full hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50 transition-all cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input */}
              <form onSubmit={sendMessage} className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Écrivez votre message à E.V.A..."
                  className="w-full bg-charcoal-50/50 border border-charcoal-100 rounded-2xl py-4 pl-6 pr-16 text-[15px] text-charcoal-800 placeholder:text-charcoal-400 focus:outline-none focus:border-primary-400 focus:bg-white transition-all shadow-inner"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="absolute right-2 w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white disabled:opacity-40 transition-all hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                >
                  {loading ? <div className="spinner w-4 h-4 border-white/30 border-t-white" /> : <Send size={16} />}
                </button>
              </form>
            </div>
            
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ChatPage;
