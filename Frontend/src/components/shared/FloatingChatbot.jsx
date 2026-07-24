import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Sparkles, ChevronRight, ChevronDown, FileText, Volume2, VolumeX, MessageSquare, Mic } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { FaChartLine, FaFlask, FaCheckCircle, FaGraduationCap, FaCoins, FaBalanceScale, FaLaptopCode, FaBuilding, FaIndustry } from 'react-icons/fa';
import api from '../../services/api';
import faqData from '../../data/faq.json';
import CharGreeting from '../../assets/4.png';

const SESSION_KEY = 'estem_landing_chat_session';
const BOT_NAME = 'E.V.A.';

const allOptions = new Set(faqData.faq.flatMap(f => f.options || []));
const mainFaqs = faqData.faq.filter(f => !allOptions.has(f.question)).map(f => f.question);

const STATE_LABELS = {
  greeting: '👋 Bonjour !',
  thinking: '🤔 Réflexion...',
  speaking: '🗣️ Réponse...',
  options: '💡 Vos options',
};

const cleanTextForTTS = (text) => {
  if (typeof text !== 'string') return '';
  return text
    .replace(/ICON_\w+/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/### (.*?)(?:\n|$)/g, '$1. ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[\u{1F300}-\u{1FFFF}]/gu, '')
    .replace(/\bESTEM\b/gi, 'Estème')
    .replace(/\s+/g, ' ')
    .trim();
};

const parseFormattedText = (text) => {
  if (typeof text !== 'string') return text;
  const parts = text.split(/(ICON_CHART|ICON_SCIENCE|ICON_CHECK|ICON_GRAD|ICON_FINANCE|ICON_LAW|ICON_LAPTOP|ICON_BUILDING|ICON_INDUSTRY|\*\*.*?\*\*|### .*?(?=\n|$)|\[.*?\]\(.*?\))/g);
  return parts.map((part, i) => {
    if (!part) return null;
    if (part === 'ICON_CHART') return <FaChartLine key={i} className="inline text-orange-500 mr-1" size={14} />;
    if (part === 'ICON_SCIENCE') return <FaFlask key={i} className="inline text-orange-500 mr-1" size={14} />;
    if (part === 'ICON_CHECK') return <FaCheckCircle key={i} className="inline text-orange-500 mr-1" size={13} />;
    if (part === 'ICON_GRAD') return <FaGraduationCap key={i} className="inline text-orange-500 mr-1" size={15} />;
    if (part === 'ICON_FINANCE') return <FaCoins key={i} className="inline text-orange-500 mr-1" size={14} />;
    if (part === 'ICON_LAW') return <FaBalanceScale key={i} className="inline text-orange-500 mr-1" size={14} />;
    if (part === 'ICON_LAPTOP') return <FaLaptopCode key={i} className="inline text-orange-500 mr-1" size={14} />;
    if (part === 'ICON_BUILDING') return <FaBuilding key={i} className="inline text-orange-500 mr-1" size={14} />;
    if (part === 'ICON_INDUSTRY') return <FaIndustry key={i} className="inline text-orange-500 mr-1" size={14} />;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
    if (part.startsWith('### ')) return <span key={i} className="block font-bold text-orange-600 text-sm mt-2 mb-0.5">{part.slice(4)}</span>;
    if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const title = part.substring(1, part.indexOf(']'));
      const url = part.substring(part.indexOf('](') + 2, part.length - 1);
      return <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline font-medium">{title}</a>;
    }
    return <span key={i}>{part}</span>;
  });
};

const FloatingChatbot = ({ variant = 'floating', onCharacterStateChange }) => {
  const [isOpen, setIsOpen] = useState(variant !== 'floating');
  const [showFaqMenu, setShowFaqMenu] = useState(false);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `Bonjour ! 👋 Je suis ${BOT_NAME}, votre conseillère pédagogique virtuelle de l'ESTEM. Comment puis-je vous aider aujourd'hui ?`,
    id: 'initial',
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const [characterState, setCharacterState] = useState('greeting');
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);
  const speechRef = useRef(null);
  const speakTimerRef = useRef(null);
  const ttsAbortControllerRef = useRef(null);

  const [sessionId] = useState(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) return stored;
    const newId = uuidv4();
    sessionStorage.setItem(SESSION_KEY, newId);
    return newId;
  });

  useEffect(() => {
    if (isOpen && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isOpen, loading]);

  useEffect(() => {
    if (variant === 'embedded') {
      setIsOpen(true);
    }
  }, [variant]);

  useEffect(() => {
    onCharacterStateChange?.(characterState);
  }, [characterState, onCharacterStateChange]);

  // Cancel all ongoing speech
  const cancelSpeech = useCallback(() => {
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (ttsAbortControllerRef.current) {
      ttsAbortControllerRef.current.abort();
      ttsAbortControllerRef.current = null;
    }
    if (speechRef.current) {
      // Detach callbacks before canceling to prevent them from overriding
      // a subsequent setCharacterState (e.g., 'thinking') call
      speechRef.current.onend = null;
      speechRef.current.onerror = null;
      window.speechSynthesis?.cancel();
      speechRef.current = null;
    }
    if (audioRef.current && typeof audioRef.current.pause === 'function') {
      // Detach callbacks before pausing to prevent async state overrides
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      try {
        audioRef.current.pause();
      } catch (error) {
        console.warn('Audio pause failed:', error);
      }
    }
    audioRef.current = null;
  }, []);

  // Speak text with cascade: ElevenLabs → Web Speech → visual-only
  const speakText = useCallback(async (text, hasOptions = false) => {
    cancelSpeech();

    const finalState = hasOptions ? 'options' : 'greeting';
    const cleanText = cleanTextForTTS(text);

    // Always animate the character speaking pose for visual feedback
    setCharacterState('speaking');

    if (isMuted || !cleanText) {
      // Visual-only: just show speaking pose for duration proportional to text
      const duration = Math.min(Math.max(cleanText.length * 40, 2000), 6000);
      speakTimerRef.current = setTimeout(() => setCharacterState(finalState), duration);
      return;
    }

    // Try ElevenLabs server-side TTS first
    let elevenlabsOk = false;
    try {
      const controller = new AbortController();
      ttsAbortControllerRef.current = controller;
      const response = await fetch('/api/tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText }),
        signal: controller.signal,
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          if (audioRef.current === audio) {
            audioRef.current = null;
          }
          setCharacterState(finalState);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          if (audioRef.current === audio) {
            audioRef.current = null;
          }
          setCharacterState(finalState);
        };
        await audio.play();
        elevenlabsOk = true;
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
      console.warn('ElevenLabs TTS unavailable, trying Web Speech API…');
    } finally {
      if (ttsAbortControllerRef.current && ttsAbortControllerRef.current.signal.aborted) {
        ttsAbortControllerRef.current = null;
      }
    }

    if (elevenlabsOk) {
      ttsAbortControllerRef.current = null;
      return;
    }

    // Fallback: Web Speech API
    if ('speechSynthesis' in window) {
      try {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'fr-FR';
        utterance.rate = 0.95;
        utterance.pitch = 1.05;
        const pickVoice = () => {
          const voices = window.speechSynthesis.getVoices();
          return voices.find(v => v.lang.startsWith('fr') && v.name.toLowerCase().includes('female'))
            || voices.find(v => v.lang.startsWith('fr'))
            || null;
        };
        const voice = pickVoice();
        if (voice) utterance.voice = voice;

        utterance.onend = () => { speechRef.current = null; setCharacterState(finalState); };
        utterance.onerror = () => { speechRef.current = null; setCharacterState(finalState); };
        speechRef.current = utterance;
        window.speechSynthesis.speak(utterance);
        return;
      } catch (e) {
        console.warn('Web Speech API failed:', e);
      }
    }

    // Last resort: visual-only timer
    const duration = Math.min(Math.max(cleanText.length * 40, 2000), 6000);
    speakTimerRef.current = setTimeout(() => setCharacterState(finalState), duration);
  }, [isMuted, cancelSpeech]);

  const toggleMute = () => {
    cancelSpeech();
    setIsMuted(prev => {
      if (!prev) setCharacterState('greeting'); // reset pose on mute
      return !prev;
    });
  };

  useEffect(() => {
    if (!isOpen) {
      cancelSpeech();
      setCharacterState('greeting');
    }
  }, [isOpen, cancelSpeech]);

  const sendMessage = async (textToSend) => {
    if (!textToSend.trim() || loading) return;
    const text = textToSend.trim();
    setMessages(prev => [...prev, { role: 'user', content: text, id: Date.now().toString() }]);
    setInput('');
    setLoading(true);
    cancelSpeech();
    setCharacterState('thinking');

    const matchedFaq = faqData.faq.find(f => f.question === text);
    if (matchedFaq) {
      setTimeout(() => {
        const content = Array.isArray(matchedFaq.answer) ? matchedFaq.answer.join('\n') : matchedFaq.answer;
        const hasOpts = !!(matchedFaq.options?.length);
        setMessages(prev => [...prev, { role: 'assistant', content, options: matchedFaq.options, attachment: matchedFaq.attachment, id: 'faq-' + Date.now() }]);
        setLoading(false);
        void speakText(content, hasOpts).catch((error) => {
          console.warn('FAQ speech error:', error);
          setCharacterState('greeting');
        });
      }, 450);
      return;
    }

    try {
      const res = await api.post('/chat/message', { message: text, sessionId });
      const responseText = res.data.data.response;
      setMessages(prev => [...prev, { role: 'assistant', content: responseText, id: res.data.data.messageId }]);
      setLoading(false);
      void speakText(responseText, false).catch((error) => {
        console.warn('Speech error:', error);
        setCharacterState('greeting');
      });
    } catch (error) {
      console.warn('Chat request failed:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Oups, une petite erreur réseau. Réessayez ?', id: 'err-' + Date.now(), isError: true }]);
      setLoading(false);
      setCharacterState('greeting');
    }
  };

  const handleFormSubmit = (e) => { e.preventDefault(); sendMessage(input); };

  const renderMessageContent = (msg) => {
    if (msg.role === 'user') return msg.content;
    try {
      const parsed = JSON.parse(msg.content);
      if (parsed.ready_for_application) return (
        <div className="text-sm">Génial ! <a href="/register" className="text-orange-600 underline font-semibold">Cliquez ici pour postuler</a> !</div>
      );
    } catch (error) {
      console.warn('Message parse failed:', error);
    }
    return (
      <div className="flex flex-col gap-2">
        <div className="leading-relaxed">{parseFormattedText(msg.content)}</div>
        {msg.attachment && (
          <a href={msg.attachment.url} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-1 px-3 py-2 bg-orange-50 border border-orange-200 rounded-xl text-orange-600 text-xs font-medium hover:bg-orange-100 transition-colors w-fit">
            <FileText size={13} /> Consulter la grille tarifaire
          </a>
        )}
        {msg.options && (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {msg.options.map((opt, i) => (
              <button key={i} onClick={() => sendMessage(opt)}
                className="px-3 py-1.5 bg-orange-50 border border-orange-200 text-orange-700 text-[11.5px] font-semibold rounded-full hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all">
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-panel"
            initial={variant === 'embedded' ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={variant === 'embedded' ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.97 }}
            transition={variant === 'embedded' ? { duration: 0 } : { type: 'spring', damping: 28, stiffness: 320 }}
            className={variant === 'embedded' ? 'flex h-full min-h-0 w-full flex-col overflow-hidden rounded-[24px] border border-orange-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_18px_50px_rgba(240,90,30,0.12)]' : 'fixed bottom-[96px] right-6 z-50 w-[450px] sm:w-[480px] h-[690px] flex flex-col overflow-hidden rounded-[20px] bg-white dark:bg-slate-900 border border-orange-100 dark:border-slate-800 shadow-2xl'}
          >
            {/* ── Header ── */}
            <div className="relative overflow-hidden shadow-md flex-shrink-0 bg-gradient-to-r from-orange-500 to-orange-600">
              {/* Shine effect overlay */}
              <div className="absolute -inset-x-20 top-0 h-10 bg-gradient-to-b from-white/20 to-transparent rotate-12 transform -translate-y-6 pointer-events-none" />
              <div className={variant === 'embedded' ? 'flex items-center justify-between px-4 py-4 sm:px-5 relative z-10' : 'px-4 py-4 flex items-center justify-between flex-shrink-0 relative z-10'}>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-white/40 bg-white shadow-md overflow-hidden hover:scale-105 transition-all duration-300">
                    <img src={CharGreeting} alt="E.V.A." className="w-full h-full object-cover object-top" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-[16px] flex items-center gap-1.5 leading-none">
                      {BOT_NAME}
                      <Sparkles size={12} className="text-white/80 animate-pulse" />
                    </p>
                    <p className="text-white/80 text-[10px] flex items-center gap-1 mt-1 font-semibold tracking-wide">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      En ligne · Répond &lt; 10s
                    </p>
                    <p className="text-white/70 text-[10px] mt-1 leading-snug font-medium italic">
                      Votre avenir prend une dimension internationale
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  <button onClick={toggleMute}
                    className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 hover:scale-105 active:scale-95 transition-all"
                    title={isMuted ? 'Activer le son' : 'Couper le son'}>
                    {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                  {variant !== 'embedded' && (
                    <button onClick={() => setIsOpen(false)}
                      className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 hover:scale-105 active:scale-95 transition-all">
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* ── Status panel ── */}
            <div className="relative flex-shrink-0 overflow-hidden px-4 py-3 sm:px-5 bg-gradient-to-b from-orange-50/40 to-white dark:from-slate-900 dark:to-slate-900 border-b border-slate-100 dark:border-slate-800"
              style={{ minHeight: variant === 'embedded' ? '110px' : '125px' }}>
              <div className="absolute top-2 left-6 w-20 h-20 rounded-full bg-orange-500/5 blur-xl" />
              
              <div className="relative flex h-full flex-col justify-center rounded-2xl border border-orange-100/50 dark:border-slate-700/50 bg-white/70 dark:bg-slate-800/70 px-4 py-2.5 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-500 dark:text-orange-400">
                  Assistant virtuel
                </p>
                <p className="mt-0.5 text-[14px] font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  {STATE_LABELS[characterState]}
                </p>
                <p className="mt-0.5 text-[12px] text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                  Posez une question et recevez une réponse claire et rapide.
                </p>
              </div>
            </div>

            {/* ── Messages ── */}
            <div ref={messagesContainerRef} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden bg-slate-50 dark:bg-slate-950 px-4 py-3.5 space-y-3.5 sm:px-5">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 15, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[90%] px-4 py-3 rounded-2xl text-[14.5px] leading-relaxed shadow-sm transition-all duration-200 hover:shadow-md ${
                      msg.role === 'user'
                        ? 'text-white rounded-tr-3xl rounded-l-3xl rounded-br-sm font-medium hover:-translate-y-0.5'
                        : msg.isError
                          ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-tl-3xl rounded-r-3xl rounded-bl-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700 rounded-tl-3xl rounded-r-3xl rounded-bl-sm hover:-translate-y-0.5'
                    }`}
                    style={msg.role === 'user' ? { background: 'linear-gradient(135deg, #FF6B35, #E84A0E)', boxShadow: '0 4px 12px rgba(255,107,53,0.18)' } : {}}>
                      {renderMessageContent(msg)}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-tl-3xl rounded-r-3xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5 shadow-sm">
                    <span className="text-xs text-slate-400 dark:text-slate-400 font-medium mr-1 animate-pulse">E.V.A. écrit...</span>
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="h-2.5 w-2.5 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* ── FAQ Suggestions (Custom Dropdown) ── */}
            <div className="relative z-20 flex-shrink-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-4 py-3 sm:px-5">
              <div className="relative" onMouseLeave={() => setShowFaqMenu(false)}>
                <div 
                  onClick={() => setShowFaqMenu(!showFaqMenu)}
                  className="w-full bg-[#EA580C] text-white text-[14px] font-bold px-5 py-3 rounded-2xl flex items-center justify-between cursor-pointer shadow-md hover:bg-[#D94F0A] hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText size={18} className="text-white" />
                    <span>Voir les questions fréquentes</span>
                  </div>
                  <ChevronDown size={18} className={`text-white transition-transform duration-300 ${showFaqMenu ? 'rotate-180' : ''}`} />
                </div>
                
                <AnimatePresence>
                  {showFaqMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 5, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className="absolute bottom-full left-0 right-0 mb-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.2)] overflow-hidden z-50 flex flex-col max-h-[220px] overflow-y-auto"
                    >
                      {mainFaqs.map((faq, idx) => (
                        <button
                          key={faq}
                          onClick={() => {
                            sendMessage(faq);
                            setShowFaqMenu(false);
                          }}
                          className={`text-left px-5 py-4 text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-800 hover:text-orange-600 dark:hover:text-orange-400 transition-all ${idx !== mainFaqs.length - 1 ? 'border-b border-slate-100 dark:border-slate-800' : ''}`}
                        >
                          {faq}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* ── Input ── */}
            <div className="flex-shrink-0 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pb-4 pt-2">
              <form onSubmit={handleFormSubmit} className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Posez votre question à E.V.A..."
                    disabled={loading}
                    className="w-full rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 pl-4 pr-12 py-3 text-[14.5px] text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-orange-400 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-orange-100 dark:focus:ring-orange-950 transition-all duration-300"
                  />
                  {/* Microphone icon button */}
                  <button
                    type="button"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500 hover:scale-110 transition-all p-1"
                    title="Commande vocale (Bientôt disponible)"
                  >
                    <Mic size={15} />
                  </button>
                </div>
                <button type="submit" disabled={!input.trim() || loading}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-all duration-200 disabled:opacity-40 hover:scale-105 active:scale-95 shadow-[0_4px_12px_rgba(255,107,53,0.2)] hover:shadow-[0_6px_16px_rgba(255,107,53,0.3)] flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #FF6B35, #E84A0E)' }}>
                  <Send size={15} className="ml-0.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating launcher ── */}
      {variant === 'floating' && !isOpen && (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-7 right-7 z-40 cursor-pointer group"
        >
          {/* Speech bubble */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.5, type: 'spring', damping: 20 }}
            className="absolute -top-12 right-0 whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-2xl group-hover:-translate-y-1 transition-transform border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xl"
          >
            <MessageSquare size={12} className="inline mr-1 text-orange-500" />
            Une question ? 👋
            <div className="absolute -bottom-1 right-6 w-2 h-2 rotate-45 bg-white dark:bg-slate-900" />
          </motion.div>

          {/* Avatar circle */}
          <div className="w-16 h-16 rounded-2xl border-2 overflow-hidden relative transition-all duration-300 group-hover:scale-110"
            style={{ background: '#fff', borderColor: '#F05A1E', boxShadow: '0 10px 30px rgba(240,90,30,0.32)' }}>
            <img src={CharGreeting} alt={BOT_NAME} className="w-full h-full object-cover" />
            {/* Spinning ring */}
            <div className="absolute inset-0 rounded-2xl border-2 border-transparent border-t-orange-400"
              style={{ animation: 'spin 3s linear infinite', opacity: 0.6 }} />
          </div>
        </motion.div>
      )}

      {/* Keyframe styles injected once */}
      <style>{`
        @keyframes eva-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes eva-wobble { 0%,100%{transform:translateY(0) rotate(0deg)} 25%{transform:translateY(-3px) rotate(-2deg)} 75%{transform:translateY(-3px) rotate(2deg)} }
        @keyframes eva-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.03)} }
        @keyframes eva-bar { 0%,100%{height:4px} 50%{height:14px} }
      `}</style>
    </>
  );
};

export default FloatingChatbot;