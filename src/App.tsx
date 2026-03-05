import React, { useState, useEffect, useMemo } from 'react';
import { Shield, Lock, Unlock, Send, RefreshCw, Copy, Trash2, Globe, Terminal, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { textToMorse, morseToText } from './lib/morse';
import { scrambleMorse, unscrambleMorse } from './lib/scrambler';
import { translations, Language } from './lib/translations';
import { AudioRecorder } from './components/AudioRecorder';
import { morsePlayer } from './lib/audio';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [inputText, setInputText] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [transmission, setTransmission] = useState<{ scrambled: string; code: string } | null>(null);
  const [recipientCode, setRecipientCode] = useState('');
  const [status, setStatus] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    setStatus(t.statusReady);
  }, [lang, t.statusReady]);

  const handleSend = () => {
    if (!inputText || !accessCode) return;
    
    const morse = textToMorse(inputText);
    const scrambled = scrambleMorse(morse, accessCode);
    
    setTransmission({ scrambled, code: accessCode });
    setStatus(t.statusEncoded);
    setIsRevealed(false);
    setRecipientCode('');
  };

  const handleClear = () => {
    setInputText('');
    setAccessCode('');
    setTransmission(null);
    setRecipientCode('');
    setIsRevealed(false);
    setStatus(t.statusReady);
  };

  const decodedMorse = useMemo(() => {
    if (!transmission) return '';
    return unscrambleMorse(transmission.scrambled, recipientCode);
  }, [transmission, recipientCode]);

  const decodedText = useMemo(() => {
    return morseToText(decodedMorse);
  }, [decodedMorse]);

  const isCodeCorrect = recipientCode === transmission?.code;

  useEffect(() => {
    if (transmission && recipientCode === transmission.code) {
      setIsRevealed(true);
    } else {
      setIsRevealed(false);
    }
  }, [recipientCode, transmission]);

  const toggleLang = () => setLang(prev => prev === 'en' ? 'pt' : 'en');

  return (
    <div className="min-h-screen bg-military-black text-military-tan font-sans selection:bg-military-accent selection:text-military-black relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="scanline" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(75,83,64,0.1),transparent_70%)]" />
      </div>

      <div className="max-w-4xl mx-auto p-4 md:p-8 relative z-20">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Shield className="w-8 h-8 text-military-accent" />
              <h1 className="text-3xl font-mono font-bold tracking-tighter text-military-accent">
                {t.title}
              </h1>
            </div>
            <p className="text-xs font-mono tracking-[0.3em] text-military-olive uppercase">
              {t.subtitle}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono text-military-olive uppercase mb-1">System Status</span>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${status.includes('ERROR') ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]'} animate-pulse`} />
                <span className="text-xs font-mono uppercase tracking-widest">{status}</span>
              </div>
            </div>
            
            <button 
              onClick={toggleLang}
              className="military-border px-3 py-1 hover:bg-military-olive/20 transition-colors font-mono text-sm"
            >
              {t.toggleLang}
            </button>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Transmitter Section */}
          <section className="space-y-6">
            <div className="military-panel military-border">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-sm font-mono font-bold uppercase tracking-widest flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  Transmitter
                </h2>
                <button onClick={handleClear} className="text-military-olive hover:text-military-accent transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t.inputPlaceholder}
                className="w-full h-32 bg-military-black/50 border border-military-olive/30 p-3 font-mono text-sm focus:outline-none focus:border-military-accent/50 transition-colors resize-none mb-4"
              />

              <div className="flex flex-wrap gap-3 mb-6">
                <AudioRecorder 
                  onTranscription={(text) => setInputText(prev => prev + ' ' + text)}
                  onStatusChange={setStatus}
                  translations={t}
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-military-olive uppercase mb-1 tracking-widest">
                    {t.accessCode}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-military-olive" />
                    <input
                      type="password"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      className="w-full bg-military-black/50 border border-military-olive/30 pl-10 pr-3 py-2 font-mono text-sm focus:outline-none focus:border-military-accent/50 transition-colors"
                    />
                  </div>
                </div>

                <button
                  onClick={handleSend}
                  disabled={!inputText || !accessCode}
                  className="w-full py-3 bg-military-olive/20 border border-military-olive/50 hover:bg-military-accent hover:text-military-black transition-all duration-300 font-mono font-bold uppercase tracking-widest disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {t.send}
                </button>
              </div>
            </div>
          </section>

          {/* Receiver Section */}
          <section className="space-y-6">
            <div className="military-panel military-border h-full flex flex-col">
              <h2 className="text-sm font-mono font-bold uppercase tracking-widest flex items-center gap-2 mb-4">
                <RefreshCw className="w-4 h-4" />
                Receiver
              </h2>

              <AnimatePresence mode="wait">
                {!transmission ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center text-military-olive/30 border border-dashed border-military-olive/20 rounded-sm p-8 text-center"
                  >
                    <Terminal className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-xs font-mono uppercase tracking-widest">Awaiting Transmission...</p>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex-1 flex flex-col space-y-6"
                  >
                    <div>
                      <label className="block text-[10px] font-mono text-military-olive uppercase mb-1 tracking-widest">
                        {t.received}
                      </label>
                      <div className="bg-military-black/80 border border-military-olive/30 p-4 font-mono text-xs break-all leading-relaxed max-h-40 overflow-y-auto custom-scrollbar">
                        {transmission.scrambled}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] font-mono text-military-olive uppercase mb-1 tracking-widest">
                          {t.enterCodeToDecrypt}
                        </label>
                        <div className="relative">
                          {isRevealed ? (
                            <Unlock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                          ) : (
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-military-olive" />
                          )}
                          <input
                            type="password"
                            value={recipientCode}
                            onChange={(e) => setRecipientCode(e.target.value)}
                            className={`w-full bg-military-black/50 border pl-10 pr-3 py-2 font-mono text-sm focus:outline-none transition-colors ${
                              recipientCode && !isRevealed 
                                ? 'border-red-500/50' 
                                : isRevealed 
                                  ? 'border-green-500/50' 
                                  : 'border-military-olive/30'
                            }`}
                          />
                        </div>
                      </div>

                      <AnimatePresence>
                        {isRevealed && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="space-y-4"
                          >
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="block text-[10px] font-mono text-military-olive uppercase tracking-widest">
                                  {t.morseCode}
                                </label>
                                <button 
                                  onClick={() => morsePlayer.play(decodedMorse)}
                                  className="flex items-center gap-1 text-[10px] font-mono text-military-olive hover:text-military-accent transition-colors uppercase tracking-widest"
                                >
                                  <Volume2 className="w-3 h-3" />
                                  {t.play}
                                </button>
                              </div>
                              <div className="bg-military-black/80 border border-military-olive/30 p-3 font-mono text-xs break-all">
                                {decodedMorse}
                              </div>
                            </div>
                            
                            <div>
                              <label className="block text-[10px] font-mono text-military-olive uppercase mb-1 tracking-widest">
                                {t.originalMessage}
                              </label>
                              <div className="bg-military-accent/10 border border-military-accent/30 p-4 font-mono text-lg text-military-accent font-bold">
                                {decodedText}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </main>

        {/* Footer Info */}
        <footer className="mt-12 pt-8 border-t border-military-olive/20 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-military-olive uppercase tracking-widest">Encryption</span>
              <span className="text-[11px] font-mono uppercase">AES-Inspired Scramble</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-mono text-military-olive uppercase tracking-widest">Protocol</span>
              <span className="text-[11px] font-mono uppercase">Morse-Delta-V</span>
            </div>
          </div>
          
          <div className="text-[10px] font-mono text-military-olive uppercase tracking-[0.2em]">
            &copy; 2026 CipherMorse Military Comms Division
          </div>
        </footer>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(75, 83, 64, 0.1);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(75, 83, 64, 0.4);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(212, 175, 55, 0.4);
        }
      `}} />
    </div>
  );
}
