import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ImageOff,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import type {
  ChatLanguage,
  ChatMessage,
  ShotItem,
  ShotPackage,
  StudioView,
} from '../types/shotPackage';
import type { FilmProject } from '../types/studioEcosystem';
import { searchShotsForAiDirector } from '../utils/shotLogic';
import { speakStudioVoice, stopAllStudioAudio } from '../utils/audioSynth';

interface StudioChatDrawerProps {
  allPackages: ShotPackage[];
  activePackage: ShotPackage;
  activeFilmProject?: FilmProject;
  activeView: StudioView;
  selectedShot: ShotItem | undefined;
  onJumpToPackageShot: (packageId: string, shotNumber: number) => void;
  onOpenPromptBuilder: () => void;
}

const STARTER_BY_LANG: Record<ChatLanguage, string[]> = {
  en: [
    'Explain the lighting, camera angle & framing used in this shot',
    'Find all low-angle or high-risk continuity shots in this video',
    'Help me recreate this shot cleanly using Google Veo',
    'Suggest improvements for my original film storyboard & screenplay',
  ],
  ta: [
    'இந்த ஷாட்ல இருக்க கேமரா, லைட்டிங் பத்தி எளிமையா சொல்லுங்க',
    'இந்த வீடியோவில் low-angle மற்றும் continuity risk ஷாட்களை காட்டுங்க',
    'இந்த ஷாட்டை Google Veo & Flow-க்கு ஏத்த மாதிரி prompt எழுதி கொடுங்க',
    'என் original கதை மற்றும் திரைக்கதையை மேம்படுத்த ideas கொடுங்க',
  ],
  'ta-en': [
    'Indha shot oda camera angle & lighting beginner style-la explain pannunga',
    'Indha video-la irukira audio layers & transitions explain pannunga',
    'Indha shot-ku Google Veo + Flow prompt ready panni kudunga',
    'Ennoda original screenplay & storyboard continuity check pannunga',
  ],
};

const LANG_OPTIONS: Array<{ id: ChatLanguage; label: string }> = [
  { id: 'en', label: 'EN' },
  { id: 'ta', label: 'தமிழ்' },
  { id: 'ta-en', label: 'EN+தமிழ்' },
];

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

export function StudioChatDrawer({
  allPackages,
  activePackage,
  activeFilmProject,
  activeView,
  selectedShot,
  onJumpToPackageShot,
  onOpenPromptBuilder,
}: StudioChatDrawerProps) {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<ChatLanguage>('en');
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-coach',
      role: 'assistant',
      language: 'en',
      text: 'Vanakkam & Hi! I am your project-aware AI Film Director. I stay scoped to your active reference video and original film project (and only compare across other videos when you ask). Ask me in English, தமிழ், or Tanglish!',
      timestamp: new Date().toISOString(),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  useEffect(() => {
    return () => {
      stopAllStudioAudio();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleSpeakMessage = async (msg: ChatMessage) => {
    if (speakingMsgId === msg.id) {
      stopAllStudioAudio();
      setSpeakingMsgId(null);
      return;
    }
    setSpeakingMsgId(msg.id);
    await speakStudioVoice(
      msg.text,
      msg.language ?? language,
      'Kore',
      'warm encouraging film director coach',
      () => {
        setSpeakingMsgId((curr) => (curr === msg.id ? null : curr));
      },
    );
  };

  const toggleVoiceInput = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError('Voice input requires Chrome, Edge, or Safari with Speech Recognition enabled.');
      return;
    }

    setError(null);
    const rec = new SpeechRec();
    rec.lang = language === 'ta' ? 'ta-IN' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript.trim()) {
        setInput((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
      }
    };
    rec.onerror = () => {
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
    };
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: 'user',
      text: trimmed,
      language,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    // Strictly respect selected video context unless user explicitly asks for cross-video comparison
    const crossVideoComparisonRequested =
      /\b(compare|all videos|other video|across videos|across my library|every video)\b|எல்லா வீடியோ/i.test(
        trimmed,
      );
    const searchPool = crossVideoComparisonRequested ? allPackages : [activePackage];
    const matchedShots = searchShotsForAiDirector(searchPool, trimmed, 6);

    try {
      const res = await fetch('/api/studio-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          context: {
            videoTitle: activePackage.title,
            activeView,
            crossVideoComparisonRequested,
            selectedShot: selectedShot
              ? {
                  shot_number: selectedShot.shot_number,
                  timecode: `${selectedShot.start_time}-${selectedShot.end_time}`,
                  framing_and_lens: selectedShot.framing_and_lens,
                  camera_motion: selectedShot.camera_motion,
                  observation: selectedShot.observation,
                  ai_video_prompt: selectedShot.ai_video_prompt,
                  keyframe_note: selectedShot.keyframe_note,
                }
              : null,
            styleGuideSummary: `${activePackage.style_guide.visual_medium_and_render_look} | Lighting: ${activePackage.style_guide.lighting_rig_and_key_direction} | Audio: ${activePackage.style_guide.audio_score_sfx_baseline}`,
            activeFilmProject: activeFilmProject
              ? {
                  title: activeFilmProject.title,
                  genre: activeFilmProject.story.genre,
                  logline: activeFilmProject.story.logline.slice(0, 260),
                  sceneCount: activeFilmProject.story.scenes.length,
                  shotCount: activeFilmProject.originalShots.length,
                  characters: activeFilmProject.characters.map((c) => c.name),
                }
              : null,
            matchedShots,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not reach AI Director Coach.');
      }

      const replyText = String(data.reply ?? '').trim();
      const replyMsg: ChatMessage = {
        id: `ast_${Date.now()}`,
        role: 'assistant',
        text: replyText,
        language,
        suggestedShots: matchedShots.slice(0, 4),
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, replyMsg]);

      if (autoSpeak && replyText) {
        void handleSpeakMessage(replyMsg);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI Director Coach is unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {/* Floating Bottom-Right Message Icon Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Director Chat"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs shadow-xl shadow-slate-950/60 transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Ask AI Director · EN / தமிழ்</span>
        </button>
      )}

      {/* Slide-Over Bilingual Voice + Cross-Video AI Director Drawer */}
      {open && (
        <aside
          aria-label="AI Director Chat Drawer"
          className="fixed inset-y-0 right-0 z-50 w-full sm:w-[430px] bg-[#0F172A] border-l border-slate-800 shadow-2xl flex flex-col"
        >
          {/* Drawer Header */}
          <div className="px-4 py-3 border-b border-slate-800 space-y-2.5 shrink-0 bg-[#0B1120]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-8 w-8 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0">
                  <Sparkles className="h-4 w-4 text-amber-400" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs font-semibold text-slate-100 truncate">
                    AI Film Director Coach
                  </h2>
                  <p className="text-[10px] text-slate-400 truncate">
                    Searching {allPackages.length}{' '}
                    {allPackages.length === 1 ? 'video' : 'videos'} · Active:{' '}
                    {selectedShot
                      ? `Shot ${String(selectedShot.shot_number).padStart(2, '0')}`
                      : activePackage.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoSpeak;
                    setAutoSpeak(next);
                    if (!next) {
                      stopAllStudioAudio();
                      setSpeakingMsgId(null);
                    }
                  }}
                  title={autoSpeak ? 'Auto-speak ON' : 'Auto-speak OFF'}
                  aria-label="Toggle auto-speak replies"
                  className={`p-1.5 rounded-md border text-[10px] transition-colors ${
                    autoSpeak
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                  }`}
                >
                  {autoSpeak ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAllStudioAudio();
                    setSpeakingMsgId(null);
                    setMessages((prev) => prev.slice(0, 1));
                  }}
                  title="Clear conversation"
                  aria-label="Clear chat history"
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAllStudioAudio();
                    setSpeakingMsgId(null);
                    setOpen(false);
                  }}
                  aria-label="Close AI Director Chat"
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Language Switcher Row */}
            <div className="flex items-center justify-between gap-2">
              <div
                className="inline-flex rounded-lg bg-[#111827] border border-slate-800 p-0.5"
                role="group"
                aria-label="Director response language"
              >
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLanguage(opt.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      language === opt.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                Free Voice TTS + Mic
              </span>
            </div>

            {/* Free-tier note about runtime image generation */}
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ImageOff className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <p className="text-[10px] text-slate-400 leading-snug">
                  Live chat image generation requires a paid Gemini key (skipped). Use Visual Prompt
                  Builder instead.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenPromptBuilder();
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500/15 border border-amber-500/35 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/25 shrink-0"
              >
                <Wand2 className="h-3 w-3" />
                <span>Builder</span>
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div
            ref={scrollRef}
            className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#0B1120]/50"
          >
            {messages.map((msg) => {
              const isSpeaking = speakingMsgId === msg.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} gap-1.5`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-amber-500 text-slate-950 font-medium'
                        : 'bg-[#111827] border border-slate-800 text-slate-200'
                    }`}
                  >
                    {msg.text}

                    {msg.role === 'assistant' && (
                      <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono text-slate-500">
                          {msg.language === 'ta'
                            ? 'தமிழ்'
                            : msg.language === 'ta-en'
                              ? 'Tanglish'
                              : 'English'}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleSpeakMessage(msg)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                            isSpeaking
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'text-slate-400 hover:text-amber-300 hover:bg-slate-800'
                          }`}
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>{isSpeaking ? 'Stop Voice' : 'Listen'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Clickable Cross-Video Shot Reference Chips */}
                  {msg.role === 'assistant' &&
                    msg.suggestedShots &&
                    msg.suggestedShots.length > 0 && (
                      <div className="max-w-[92%] space-y-1">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 px-1">
                          Matching Repository Shots:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.suggestedShots.map((hit) => (
                            <button
                              key={`${msg.id}-${hit.packageId}-${hit.shotNumber}`}
                              type="button"
                              onClick={() => {
                                onJumpToPackageShot(hit.packageId, hit.shotNumber);
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#111827] border border-slate-700 hover:border-amber-400/70 text-[10px] text-slate-200 hover:text-amber-200 transition-colors text-left"
                            >
                              <span className="font-mono text-amber-400 font-semibold">
                                #{String(hit.shotNumber).padStart(2, '0')}
                              </span>
                              <span className="truncate max-w-[140px]">{hit.packageTitle}</span>
                              <span className="font-mono text-slate-500">{hit.timecode}</span>
                              <ArrowUpRight className="h-3 w-3 text-amber-400 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 bg-[#111827] border border-slate-800 text-xs text-slate-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
                  <span>
                    {language === 'ta'
                      ? 'Director யோசிக்கிறார்...'
                      : 'Searching repository & thinking...'}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-[11px] text-rose-300">
                {error}
              </div>
            )}
          </div>

          {/* Beginner Quick Prompts in Active Language */}
          <div className="px-4 py-2.5 border-t border-slate-800/80 bg-[#0F172A] flex flex-wrap gap-1.5 shrink-0">
            {STARTER_BY_LANG[language].map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(q)}
                className="px-2.5 py-1 rounded-md bg-[#111827] border border-slate-800 hover:border-amber-500/50 text-[10px] text-slate-300 hover:text-amber-300 transition-colors text-left disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Voice + Text Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-slate-800 bg-[#0B1120] flex items-center gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={listening ? 'Stop voice dictation' : 'Speak in English or Tamil'}
              title={
                listening
                  ? 'Listening... click to stop'
                  : language === 'ta'
                    ? 'Speak in Tamil (ta-IN)'
                    : 'Speak in English (en-US)'
              }
              className={`p-2 rounded-md border transition-colors shrink-0 ${
                listening
                  ? 'bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse'
                  : 'bg-[#111827] border-slate-800 text-slate-400 hover:text-amber-300 hover:border-amber-500/50'
              }`}
            >
              {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'ta'
                  ? 'தமிழ்ல கேளுங்க (shots, lighting, Flow Omni)...'
                  : language === 'ta-en'
                    ? 'Tanglish-la kelunga (shots, lighting, audio)...'
                    : 'Search all videos or ask Director...'
              }
              maxLength={2000}
              className="flex-1 rounded-md bg-[#111827] border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/70"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="p-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-50 transition-colors shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
