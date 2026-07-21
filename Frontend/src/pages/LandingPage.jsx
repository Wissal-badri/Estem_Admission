import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import FloatingChatbot from '../components/shared/FloatingChatbot';
import AnimatedBackground from '../components/shared/AnimatedBackground';
import LogoEstem from '../assets/logoEstem.png';
import CharGreeting from '../assets/4.png';
import CharThinking from '../assets/2.png';
import CharSpeaking from '../assets/1.png';
import CharOptions from '../assets/3.png';

const CHARACTER_IMAGES = {
  greeting: CharGreeting,
  thinking: CharThinking,
  speaking: CharSpeaking,
  options: CharOptions,
};

const LandingPage = () => {
  const [characterState, setCharacterState] = useState('greeting');

  const handleCharacterStateChange = useCallback((state) => {
    setCharacterState(state);
  }, []);

  // Précharger toutes les images au montage pour éviter tout flash lors des changements de geste
  useEffect(() => {
    Object.values(CHARACTER_IMAGES).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  return (
    <div className="landing-page h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_#fffaf6_0%,_#f8fafc_45%,_#f1f5f9_100%)] text-slate-800">
      {/* ── NAVBAR FIXE ── */}
      <nav className="fixed inset-x-0 top-0 z-50 flex h-[78px] items-center justify-between border-b border-slate-200/70 bg-white/95 px-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-sm sm:px-8 lg:px-10">
        <div className="flex items-center">
          <img src={LogoEstem} alt="ESTEM" className="h-10 w-auto object-contain" />
        </div>

        <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all duration-300 hover:scale-105 hover:shadow-orange-500/40"
          >
            Postuler maintenant
            <ArrowRight size={16} className="ml-1" />
          </Link>

          <Link
            to="/login"
            className="hidden items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-300 hover:border-orange-200 hover:bg-orange-50/50 hover:text-orange-600 sm:inline-flex"
          >
            <ShieldCheck size={16} />
            Suivre ma candidature
          </Link>

          <Link
            to="/dashboard"
            className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all duration-300 hover:bg-slate-50 hover:text-orange-600 lg:inline-flex"
          >
            Espace Candidat
          </Link>

          <Link
            to="/admin/login"
            className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all duration-300 hover:bg-slate-50 hover:text-indigo-600 md:inline-flex"
          >
            Administration
          </Link>
        </div>
      </nav>

      {/* ── MAIN CONTENT (commence après la navbar) ── */}
      <div className="overflow-hidden relative bg-slate-50" style={{ height: 'calc(100vh - 78px)', marginTop: '78px' }}>
        
        {/* Animated Background Canvas */}
        <AnimatedBackground opacity={0.4} />

        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808006_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-10" />

        {/* Antigravity-style morphing ambient glows (opacity reduced to mix with particles) */}
        <div className="absolute top-[10%] left-[5%] w-[350px] h-[350px] sm:w-[550px] sm:h-[550px] bg-gradient-to-br from-orange-400/20 to-amber-300/10 blur-[80px] pointer-events-none opacity-50 z-0"
          style={{ animation: 'blob-float-1 22s infinite alternate ease-in-out' }} />
        <div className="absolute bottom-[10%] right-[5%] w-[400px] h-[400px] sm:w-[600px] sm:h-[600px] bg-gradient-to-tr from-orange-500/15 to-rose-300/5 blur-[90px] pointer-events-none opacity-50 z-0"
          style={{ animation: 'blob-float-2 18s infinite alternate ease-in-out' }} />
        <div className="absolute top-[35%] left-[35%] w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] bg-gradient-to-br from-orange-600/10 to-yellow-500/5 blur-[100px] pointer-events-none opacity-40 z-0"
          style={{ animation: 'blob-float-1 28s infinite alternate-reverse ease-in-out' }} />

        <div className="grid h-full lg:grid-cols-[4.5fr_5.5fr] relative z-10">
          {/* ── COLONNE GAUCHE : Personnage ── */}
          <section className="relative flex h-full flex-col overflow-hidden px-0 py-0" style={{ minHeight: 0 }}>
            {/* Background gradients and decorative elements */}
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(240,90,30,0.06),transparent_55%,rgba(26,26,46,0.04))]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_rgba(255,255,255,0.7)_0%,_transparent_60%)]" />
            
            {/* Decorative Halos and Abstract Shapes */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] sm:w-[480px] sm:h-[480px] rounded-full bg-gradient-to-br from-orange-500/5 to-orange-600/2 blur-[80px] pointer-events-none" />
            <div className="absolute top-1/4 left-1/4 w-[250px] h-[250px] rounded-full border border-orange-500/5 animate-pulse pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full border border-orange-500/5 pointer-events-none" style={{ animation: 'eva-float 6s ease-in-out infinite' }} />

            <div className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden">
              <div className="w-full max-w-[760px] px-4 sm:px-6 lg:px-8" style={{ maxHeight: 'calc(100vh - 78px)' }}>
                <img
                  src={CHARACTER_IMAGES[characterState] || CharGreeting}
                  alt="E.V.A."
                  className="eva-main-character"
                  decoding="sync"
                  draggable={false}
                  style={{
                    animation: 'eva-float 4s ease-in-out infinite',
                    transition: 'all 0.3s ease-in-out',
                  }}
                />
              </div>
            </div>
          </section>

          {/* ── COLONNE DROITE : Chatbot ── */}
          <section className="flex min-h-0 h-full items-stretch justify-center bg-white/20 px-3 py-3 sm:px-4 sm:py-4 lg:px-5 lg:py-4 xl:px-6 overflow-hidden">
            <div className="flex min-h-0 h-full w-full max-w-4xl flex-col rounded-[32px] border border-slate-200/50 bg-white/85 p-3 shadow-[0_32px_96px_rgba(15,23,42,0.12),0_8px_30px_rgba(240,90,30,0.04)] backdrop-blur-lg sm:p-4 lg:p-5 overflow-hidden transition-all duration-300">
              {/* Chatbot */}
              <div className="flex-1 min-h-0">
                <FloatingChatbot variant="embedded" onCharacterStateChange={handleCharacterStateChange} />
              </div>
            </div>
          </section>
        </div>
      </div>

      <style>{`
        @keyframes eva-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes eva-wobble {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-4px) rotate(-2deg); }
          75% { transform: translateY(-4px) rotate(2deg); }
        }
        @keyframes eva-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }
        @keyframes blob-float-1 {
          0%, 100% {
            transform: translate(0px, 0px) scale(1) rotate(0deg);
            border-radius: 42% 58% 70% 30% / 45% 45% 55% 55%;
          }
          33% {
            transform: translate(40px, -60px) scale(1.25) rotate(90deg);
            border-radius: 70% 30% 52% 48% / 60% 40% 60% 40%;
          }
          66% {
            transform: translate(-30px, 30px) scale(0.85) rotate(200deg);
            border-radius: 48% 52% 30% 70% / 40% 60% 40% 60%;
          }
        }
        @keyframes blob-float-2 {
          0%, 100% {
            transform: translate(0px, 0px) scale(1) rotate(0deg);
            border-radius: 50% 50% 30% 70% / 50% 60% 40% 50%;
          }
          50% {
            transform: translate(-60px, 50px) scale(1.2) rotate(-140deg);
            border-radius: 65% 35% 65% 35% / 55% 45% 55% 45%;
          }
        }

      `}</style>
    </div>
  );
};

export default LandingPage;
