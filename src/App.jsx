import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Code2, PlayCircle, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import CodeEditorPanel from './components/CodeEditorPanel';
import VisualizationPlayer from './components/VisualizationPlayer';
import ExplanationPanel from './components/ExplanationPanel';
import BottomInfoCards from './components/BottomInfoCards';
import SecondaryPages from './components/SecondaryPages';
import { PrivacyPolicyPage, TermsPage } from './components/LegalPages';
import Footer from './components/Footer';
import { LoadCodeModal, FullGuideModal } from './components/Modals';
import AuthModal from './components/AuthModal';
import WelcomeOverlay from './components/WelcomeOverlay';
import SmartAuthPromptModal from './components/SmartAuthPromptModal';
import { CODE_PRESETS } from './engine/presets';
import { detectLanguage } from './engine/languageDetector';
import { traceCodeExecution } from './engine/executionTracer';
import { getLocalizedStepText } from './engine/i18nExplanations';
import {
  speakTeacherNarration,
  stopNarration,
  fetchVerifiedFemaleVoices,
  previewFemaleVoice,
  DEFAULT_FEMALE_VOICES,
} from './engine/ttsEngine';
import { createSynchronizedVideoEngine } from './engine/videoEngine/SynchronizedVideoEngine';
import { exportDeterministic1080pVideo } from './engine/videoExporter';
import { fetchAITeacherExplanations } from './engine/aiService';
import { checkBackendHealth } from './engine/apiConfig';
import { buildLearningIntroduction } from './engine/introGenerator';
import { subscribeMithiProgress } from './engine/localMithiTts';
import { subscribeAuthState } from './engine/firebase';

const PAGE_TO_PATH = {
  home: '/',
  explore: '/explore',
  tutorials: '/tutorials',
  algorithms: '/algorithms',
  tools: '/tools',
  about: '/about',
  'privacy-policy': '/privacy-policy',
  terms: '/terms',
};

function getPageFromPathname(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  if (clean === '/privacy-policy') return 'privacy-policy';
  if (clean === '/terms') return 'terms';
  if (clean === '/explore') return 'explore';
  if (clean === '/tutorials') return 'tutorials';
  if (clean === '/algorithms') return 'algorithms';
  if (clean === '/tools') return 'tools';
  if (clean === '/about') return 'about';
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState(() =>
    typeof window !== 'undefined' ? getPageFromPathname(window.location.pathname) : 'home'
  );
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem('codevision_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const navigateTo = useCallback((pageId) => {
    const nextPage = PAGE_TO_PATH[pageId] ? pageId : 'home';
    setActivePage(nextPage);
    if (typeof window !== 'undefined') {
      const targetPath = PAGE_TO_PATH[nextPage];
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ page: nextPage }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handlePopState = () => {
      setActivePage(getPageFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Editor & Language state (preserves guest work across refresh & sign-in)
  const [code, setCode] = useState(() => {
    try {
      const draft = typeof window !== 'undefined' ? localStorage.getItem('codevision_guest_code') : null;
      return draft || CODE_PRESETS[0].code;
    } catch {
      return CODE_PRESETS[0].code;
    }
  });
  const [selectedLang, setSelectedLang] = useState(() => {
    try {
      const lang = typeof window !== 'undefined' ? localStorage.getItem('codevision_guest_lang') : null;
      return lang || CODE_PRESETS[0].language;
    } catch {
      return CODE_PRESETS[0].language;
    }
  });
  const [expLang, setExpLang] = useState('en');

  // Visualization & Player state
  const [viewMode, setViewMode] = useState('auto');
  const [qualityMode, setQualityMode] = useState('beginner');
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [voices, setVoices] = useState(DEFAULT_FEMALE_VOICES);
  const [selectedVoiceId, setSelectedVoiceId] = useState(DEFAULT_FEMALE_VOICES[0].voice_id);
  const [volume, setVolume] = useState(0.9);
  const [mobileTab, setMobileTab] = useState('visualize');
  const [isRecording, setIsRecording] = useState(false);
  const [exportProgress, setExportProgress] = useState(null);
  const exportAbortRef = useRef(null);

  // Pre-Learning Teacher Introduction & On-Device Mithi TTS Progress
  const [introActive, setIntroActive] = useState(false);
  const [introSpeaking, setIntroSpeaking] = useState(false);
  const [mithiProgress, setMithiProgress] = useState({ status: 'idle', pct: 0, stage: '' });

  // Unified Master Timeline Engine
  const engineRef = useRef(null);
  if (!engineRef.current) {
    engineRef.current = createSynchronizedVideoEngine();
  }
  const [timelineState, setTimelineState] = useState(() => engineRef.current.getSnapshot());
  const { currentStepIdx, totalElapsedMs, totalDurationMs, isPlaying, isBuffering, ttsNotice: engineTtsNotice } = timelineState;

  // AI & Backend status
  const [backendStatus, setBackendStatus] = useState('checking');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProgress, setAiProgress] = useState(null);
  const [aiSource, setAiSource] = useState('deterministic');
  const [aiNotice, setAiNotice] = useState('');
  const [ttsNotice, setTtsNotice] = useState('');
  const aiAbortRef = useRef(null);

  // Modals & Welcome Transition
  const [loadModalOpen, setLoadModalOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [smartPromptOpen, setSmartPromptOpen] = useState(false);
  const [fullGuideOpen, setFullGuideOpen] = useState(false);
  const [welcomeState, setWelcomeState] = useState({ visible: false, userName: '', isNewUser: false });
  const [dashboardKey, setDashboardKey] = useState(0);

  useEffect(() => {
    const unsub = engineRef.current.subscribe(setTimelineState);
    const unsubMithi = subscribeMithiProgress(setMithiProgress);
    const safetyTimer = setTimeout(() => setAuthReady(true), 2500);
    const unsubAuth = subscribeAuthState((restoredUser) => {
      clearTimeout(safetyTimer);
      setUser(restoredUser);
      setAuthReady(true);
    });
    return () => {
      clearTimeout(safetyTimer);
      unsub();
      unsubMithi();
      unsubAuth();
      engineRef.current.destroy();
    };
  }, []);

  useEffect(() => {
    engineRef.current.setConfig({
      expLang,
      voiceId: selectedVoiceId,
      volume,
      playbackSpeed,
      audioEnabled,
    });
  }, [expLang, selectedVoiceId, volume, playbackSpeed, audioEnabled]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('codevision_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    const controller = new AbortController();
    checkBackendHealth(controller.signal).then((h) => {
      if (h.aborted) return;
      setBackendStatus(h.ok ? 'ready' : 'unavailable');
      if (!h.ok) {
        setAiNotice(h.error || 'Backend API unavailable. Using built-in deterministic explanations.');
      }
    });
    fetchVerifiedFemaleVoices().then((list) => {
      setVoices(list);
      if (list.length > 0) setSelectedVoiceId(list[0].voice_id);
    });
    return () => controller.abort();
  }, []);

  const detectedInfo = useMemo(() => detectLanguage(code), [code]);
  const [trace, setTrace] = useState(() => {
    const initial = traceCodeExecution(code, selectedLang);
    engineRef.current.setSteps(initial.steps, true);
    return initial;
  });

  // Persist guest draft automatically so work is never lost
  useEffect(() => {
    try {
      localStorage.setItem('codevision_guest_code', code);
      localStorage.setItem('codevision_guest_lang', selectedLang);
    } catch {
      // ignore storage quota errors
    }
  }, [code, selectedLang]);

  const downloadCodeFile = useCallback(() => {
    const extMap = { c: 'c', cpp: 'cpp', python: 'py', javascript: 'js', java: 'java' };
    const ext = extMap[selectedLang] || 'txt';
    const blob = new Blob([code || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codevision.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [code, selectedLang]);

  const saveProjectToAccount = useCallback(
    (account) => {
      if (!account) return;
      try {
        const key = `codevision_projects_${account.uid || account.email}`;
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        const next = [
          { id: Date.now(), language: selectedLang, code, savedAt: new Date().toISOString() },
          ...existing.slice(0, 19),
        ];
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // ignore
      }
    },
    [code, selectedLang]
  );

  const introData = useMemo(
    () => buildLearningIntroduction(code, trace, expLang),
    [code, trace, expLang]
  );

  const playIntroNarration = useCallback(
    (introObj) => {
      if (!introObj?.narrationScript) return;
      stopNarration();
      setIntroSpeaking(true);
      speakTeacherNarration({
        text: introObj.narrationScript,
        langId: expLang,
        voiceId: selectedVoiceId,
        playbackSpeed,
        volume,
        onError: (msg) => setTtsNotice(`${msg} (using fallback voice)`),
        onEnd: () => setIntroSpeaking(false),
      });
    },
    [expLang, selectedVoiceId, playbackSpeed, volume]
  );

  const runAIEnrichment = useCallback(async (sourceCode, langId, targetExpLang, baseTrace) => {
    if (!baseTrace?.ok || !baseTrace.steps?.length) return;
    if (aiAbortRef.current) aiAbortRef.current.abort();

    const controller = new AbortController();
    aiAbortRef.current = controller;
    setAiLoading(true);
    setAiProgress({ completed: 0, total: baseTrace.steps.length });
    setAiNotice('');
    setAiSource('deterministic');

    const result = await fetchAITeacherExplanations({
      code: sourceCode,
      languageId: langId,
      expLang: targetExpLang,
      teachingMode: qualityMode,
      tracedSteps: baseTrace.steps,
      finalOutput: baseTrace.finalOutput,
      timeComplexity: baseTrace.timeComplexity,
      spaceComplexity: baseTrace.spaceComplexity,
      signal: controller.signal,
      onProgress: setAiProgress,
    });

    if (controller.signal.aborted) return;
    setAiLoading(false);
    setAiProgress(null);

    if (result.ok && Array.isArray(result.stepExplanations)) {
      setAiSource('ai');
      setTrace((prev) => {
        if (!prev?.steps) return prev;
        const enrichedSteps = prev.steps.map((s) => {
          const match = result.stepExplanations.find((e) => e.stepIndex === s.stepIndex);
          return match
            ? {
                ...s,
                aiTitle: match.title,
                aiDetail: match.detail,
                aiCommonMistake: match.commonMistake,
                aiSubtitle: match.subtitle,
                aiNarration: match.narration,
              }
            : s;
        });
        engineRef.current.updateStepsMetadata(enrichedSteps);
        return { ...prev, steps: enrichedSteps };
      });
    } else if (!result.aborted) {
      setAiNotice(result.error || '');
    }
  }, [qualityMode]);

  const handleCancelAI = () => {
    if (aiAbortRef.current) aiAbortRef.current.abort();
    setAiLoading(false);
    setAiNotice('AI explanation cancelled. Showing deterministic explanations.');
  };

  const handleGenerate = useCallback(() => {
    stopNarration();
    setIntroSpeaking(false);
    const langToUse = detectedInfo.confidence > 70 ? detectedInfo.id : selectedLang;
    setSelectedLang(langToUse);
    const nextTrace = traceCodeExecution(code, langToUse);
    setTrace(nextTrace);
    engineRef.current.setSteps(nextTrace.steps, true);
    if (nextTrace.ok && nextTrace.steps.length > 0) {
      setIntroActive(true);
      if (audioEnabled) {
        const nextIntro = buildLearningIntroduction(code, nextTrace, expLang);
        playIntroNarration(nextIntro);
      }
    }
    setMobileTab('visualize');
    runAIEnrichment(code, langToUse, expLang, nextTrace);
  }, [code, detectedInfo, selectedLang, expLang, audioEnabled, playIntroNarration, runAIEnrichment]);

  const handleCodeChange = (newCode) => {
    stopNarration();
    if (aiAbortRef.current) aiAbortRef.current.abort();
    setAiLoading(false);
    setAiNotice('');
    setCode(newCode);
    const det = detectLanguage(newCode);
    if (det.confidence >= 72) setSelectedLang(det.id);
    const nextTrace = traceCodeExecution(newCode, det.id);
    setTrace(nextTrace);
    engineRef.current.setSteps(nextTrace.steps, false);
  };

  const handleChangeExpLang = (newExpLang) => {
    stopNarration();
    setExpLang(newExpLang);
    if (trace?.ok && trace.steps?.length > 0) {
      runAIEnrichment(code, selectedLang, newExpLang, trace);
    }
  };

  const handleSelectPreset = (preset) => {
    stopNarration();
    setIntroSpeaking(false);
    setCode(preset.code);
    setSelectedLang(preset.language);
    const nextTrace = traceCodeExecution(preset.code, preset.language);
    setTrace(nextTrace);
    engineRef.current.setSteps(nextTrace.steps, true);
    if (nextTrace.ok && nextTrace.steps.length > 0) {
      setIntroActive(true);
      if (audioEnabled) {
        const nextIntro = buildLearningIntroduction(preset.code, nextTrace, expLang);
        playIntroNarration(nextIntro);
      }
    }
    setActivePage('home');
    runAIEnrichment(preset.code, preset.language, expLang, nextTrace);
  };

  const handleTryNextPreset = () => {
    const currentIdx = CODE_PRESETS.findIndex((p) => p.code.trim() === code.trim());
    const nextPreset = CODE_PRESETS[(currentIdx + 1) % CODE_PRESETS.length];
    handleSelectPreset(nextPreset);
  };

  const handleCancelExport = () => {
    if (exportAbortRef.current) {
      exportAbortRef.current.abort();
      exportAbortRef.current = null;
    }
    setIsRecording(false);
    setExportProgress(null);
  };

  const handleExportVideo = async () => {
    if (isRecording || !trace?.ok || !trace?.steps?.length) return;
    const controller = new AbortController();
    exportAbortRef.current = controller;
    setIsRecording(true);
    setExportProgress({ phase: 'audio', current: 0, total: trace.steps.length });

    try {
      await exportDeterministic1080pVideo({
        code,
        steps: trace.steps,
        introData,
        finalOutput: trace.finalOutput,
        timeComplexity: trace.timeComplexity,
        spaceComplexity: trace.spaceComplexity,
        expLang,
        voiceId: selectedVoiceId,
        signal: controller.signal,
        onProgress: setExportProgress,
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        setTtsNotice(err.message || 'Video export failed.');
      }
    } finally {
      exportAbortRef.current = null;
      setIsRecording(false);
      setExportProgress(null);
    }
  };

  const activeStep = trace?.steps?.[currentStepIdx] || trace?.steps?.[0];

  if (!authReady) {
    return (
      <div className="soft-ambient-bg flex min-h-screen flex-col items-center justify-center p-6 transition-colors">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E6E8F6] bg-white shadow-lg dark:border-[#303B50] dark:bg-[#172033]">
            <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="cvSplashGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF7A00" />
                  <stop offset="55%" stopColor="#E14B6A" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
              <path
                d="M9 7.5C9 5.5 11.2 4.3 12.9 5.3L33.4 17.8C35.1 18.8 35.1 21.2 33.4 22.2L12.9 34.7C11.2 35.7 9 34.5 9 32.5V7.5Z"
                fill="url(#cvSplashGrad)"
              />
              <path
                d="M17.5 15.2L14 20L17.5 24.8M22.5 15.2L26 20L22.5 24.8"
                stroke="white"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#475467] dark:text-[#A1AEC2]">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#7C3AED] border-t-transparent" />
            <span>Restoring CodeVision session...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="soft-ambient-bg min-h-screen transition-colors">
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        onOpenSignIn={() => setSignInOpen(true)}
        onSelectPreset={handleSelectPreset}
        user={user}
      />

      {activePage === 'home' ? (
        <motion.main
          key={dashboardKey}
          initial={dashboardKey > 0 ? { opacity: 0, y: 14 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroSection />

          {/* Mobile Tab Switcher */}
          <div className="mx-auto mb-3 max-w-[1440px] px-4 lg:hidden">
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#E5E7F5] bg-white p-1 shadow-soft dark:border-[#303B50] dark:bg-[#172033]">
              {[
                { id: 'code', label: 'Code', icon: Code2 },
                { id: 'visualize', label: 'Visualize', icon: PlayCircle },
                { id: 'explain', label: 'Explain', icon: Lightbulb },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = mobileTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMobileTab(tab.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all ${
                      active ? 'gradient-brand text-white shadow-sm' : 'text-[#475467] dark:text-[#A1AEC2]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main 3-Column Workspace */}
          <section className="mx-auto max-w-[1440px] px-4 lg:px-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className={`md:col-span-5 lg:col-span-3 ${mobileTab === 'code' ? 'block' : 'hidden md:block'}`}>
                <CodeEditorPanel
                  code={code}
                  onChangeCode={handleCodeChange}
                  selectedLang={selectedLang}
                  onChangeLang={setSelectedLang}
                  detectedInfo={detectedInfo}
                  expLang={expLang}
                  onChangeExpLang={handleChangeExpLang}
                  activeLineNumber={activeStep?.lineNumber}
                  darkMode={darkMode}
                  onGenerate={handleGenerate}
                  onClear={() => {
                    stopNarration();
                    setCode('');
                    setTrace({ ok: false, errors: [{ line: 1, message: 'Code editor is empty.' }], steps: [], finalVariables: {}, finalOutput: '—', memoryBytes: 0 });
                    engineRef.current.setSteps([], true);
                  }}
                  onOpenLoadModal={() => setLoadModalOpen(true)}
                  onSaveProject={() => {
                    if (user) {
                      saveProjectToAccount(user);
                      downloadCodeFile();
                    } else {
                      setSmartPromptOpen(true);
                    }
                  }}
                />
              </div>

              <div className={`md:col-span-7 lg:col-span-6 ${mobileTab === 'visualize' ? 'block' : 'hidden md:block'}`}>
                <VisualizationPlayer
                  code={code}
                  trace={trace}
                  currentStepIdx={currentStepIdx}
                  totalElapsedMs={totalElapsedMs}
                  totalDurationMs={totalDurationMs}
                  isBuffering={isBuffering}
                  isPlaying={isPlaying}
                  playbackSpeed={playbackSpeed}
                  viewMode={viewMode}
                  qualityMode={qualityMode}
                  onChangeQualityMode={setQualityMode}
                  expLang={expLang}
                  audioEnabled={audioEnabled}
                  subtitlesEnabled={subtitlesEnabled}
                  isRecording={isRecording}
                  exportProgress={exportProgress}
                  onExportVideo={handleExportVideo}
                  onCancelExport={handleCancelExport}
                  introActive={introActive}
                  introData={introData}
                  introSpeaking={introSpeaking}
                  onOpenIntro={() => {
                    engineRef.current.pause();
                    setIntroActive(true);
                  }}
                  onStartLearning={() => {
                    stopNarration();
                    setIntroSpeaking(false);
                    setIntroActive(false);
                    engineRef.current.seekToStep(0, true);
                  }}
                  onSkipIntro={() => {
                    stopNarration();
                    setIntroSpeaking(false);
                    setIntroActive(false);
                    engineRef.current.seekToStep(0, true);
                  }}
                  onPlayIntroAudio={() => playIntroNarration(introData)}
                  onPauseIntroAudio={() => {
                    stopNarration();
                    setIntroSpeaking(false);
                  }}
                  onTogglePlay={() => {
                    if (isPlaying) {
                      engineRef.current.pause();
                    } else {
                      engineRef.current.play();
                    }
                  }}
                  onPrevStep={() => engineRef.current.seekToStep(currentStepIdx - 1, false)}
                  onNextStep={() => engineRef.current.seekToStep(currentStepIdx + 1, false)}
                  onReplay={() => engineRef.current.seekToStep(0, true)}
                  onReplayStep={() => engineRef.current.replayCurrentStep()}
                  onSelectStep={(idx) => engineRef.current.seekToStep(idx, false)}
                  onChangeSpeed={setPlaybackSpeed}
                  onChangeViewMode={setViewMode}
                  onToggleAudio={() => {
                    if (audioEnabled) stopNarration();
                    setAudioEnabled((a) => !a);
                  }}
                  onToggleSubtitles={() => setSubtitlesEnabled((s) => !s)}
                />
              </div>

              <div className={`md:col-span-12 lg:col-span-3 ${mobileTab === 'explain' ? 'block' : 'hidden md:block'}`}>
                <ExplanationPanel
                  code={code}
                  trace={trace}
                  steps={trace?.steps || []}
                  currentStepIdx={currentStepIdx}
                  onSelectStep={(idx) => engineRef.current.seekToStep(idx, false)}
                  expLang={expLang}
                  onChangeExpLang={handleChangeExpLang}
                  onOpenFullGuide={() => setFullGuideOpen(true)}
                  aiLoading={aiLoading}
                  aiProgress={aiProgress}
                  aiSource={aiSource}
                  aiNotice={aiNotice}
                  ttsNotice={engineTtsNotice || ttsNotice}
                  narratedCount={timelineState.narratedCount || 0}
                  onRetryAudio={() => engineRef.current.retryCurrentAudio()}
                  backendStatus={backendStatus}
                  onRetryAI={async () => {
                    setBackendStatus('checking');
                    const h = await checkBackendHealth();
                    setBackendStatus(h.ok ? 'ready' : 'unavailable');
                    if (h.ok) {
                      setAiNotice('');
                      runAIEnrichment(code, selectedLang, expLang, trace);
                    } else {
                      setAiNotice(h.error || 'Backend API still unreachable.');
                    }
                  }}
                  onCancelAI={handleCancelAI}
                  voices={voices}
                  selectedVoiceId={selectedVoiceId}
                  onChangeVoice={(v) => {
                    stopNarration();
                    setSelectedVoiceId(v);
                  }}
                  onPreviewVoice={() =>
                    previewFemaleVoice({
                      voiceId: selectedVoiceId,
                      langId: expLang,
                      volume,
                      onError: (msg) => setTtsNotice(msg),
                    })
                  }
                  volume={volume}
                  onChangeVolume={setVolume}
                  mithiProgress={mithiProgress}
                  onTryNextPreset={handleTryNextPreset}
                />
              </div>
            </div>
          </section>

          <BottomInfoCards
            trace={trace}
            activeStep={activeStep}
            expLang={expLang}
            onTryNextPreset={handleTryNextPreset}
          />
        </motion.main>
      ) : activePage === 'privacy-policy' ? (
        <PrivacyPolicyPage onNavigate={navigateTo} />
      ) : activePage === 'terms' ? (
        <TermsPage onNavigate={navigateTo} />
      ) : (
        <SecondaryPages
          page={activePage}
          expLang={expLang}
          onLoadPreset={(preset) => {
            handleSelectPreset(preset);
            navigateTo('home');
          }}
        />
      )}

      <Footer onNavigate={navigateTo} />

      <LoadCodeModal
        open={loadModalOpen}
        onClose={() => setLoadModalOpen(false)}
        onSelectPreset={handleSelectPreset}
        onLoadFileText={(text) => handleCodeChange(text)}
      />

      <AuthModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        user={user}
        onSignIn={(account, isNewUser = false) => {
          setUser(account);
          saveProjectToAccount(account);
          setWelcomeState({
            visible: true,
            userName: account?.name || 'Learner',
            isNewUser,
          });
        }}
        onSignOut={() => setUser(null)}
      />

      <SmartAuthPromptModal
        open={smartPromptOpen}
        onClose={() => setSmartPromptOpen(false)}
        onGoogleSuccess={(account, isNewUser = false) => {
          setUser(account);
          saveProjectToAccount(account);
          setWelcomeState({
            visible: true,
            userName: account?.name || 'Learner',
            isNewUser,
          });
        }}
        onOpenEmailAuth={() => setSignInOpen(true)}
        onContinueAsGuestDownload={downloadCodeFile}
      />

      <WelcomeOverlay
        visible={welcomeState.visible}
        userName={welcomeState.userName}
        isNewUser={welcomeState.isNewUser}
        onComplete={() => {
          setWelcomeState((prev) => ({ ...prev, visible: false }));
          setDashboardKey((k) => k + 1);
        }}
      />

      <FullGuideModal
        open={fullGuideOpen}
        onClose={() => setFullGuideOpen(false)}
        trace={trace}
        expLang={expLang}
      />
    </div>
  );
}
