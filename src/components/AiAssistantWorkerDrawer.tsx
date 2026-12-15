import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Users,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  ArrowRight,
  RotateCcw,
  Briefcase,
  FileText,
  WifiOff,
} from 'lucide-react';
import {
  AssistantWorkerMessage,
  AssistantWorkerRole,
  GlobalInvestor,
  InvestorPortfolioItem,
  PitchDeckData,
} from '../types';
import { executeAssistantWorkerAI } from '../services/aiService';

interface AiAssistantWorkerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onNavigateToTab: (tab: string) => void;
  projects: PitchDeckData[];
  investors: GlobalInvestor[];
  portfolioItems: InvestorPortfolioItem[];
  isOnline: boolean;
}

const STORAGE_KEY = 'kaffah_ai_worker_messages_v1';

const WORKER_ROLES: {
  id: AssistantWorkerRole;
  shortLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'PITCH_ARCHITECT',
    shortLabel: 'Arsitek Pitch Deck',
    description: 'Menyusun narasi deck, akad muamalah & roadmap pendanaan',
    icon: FileText,
  },
  {
    id: 'INVESTOR_OUTREACH',
    shortLabel: 'Sindikasi 8K Investor',
    description: 'Menyaring investor global & membuat memo penawaran siap kirim',
    icon: Users,
  },
  {
    id: 'SDG_STRATEGIST',
    shortLabel: 'Strategi SDGs & Maqasid',
    description: 'Memetakan 17 UN SDGs & kemitraan IsDB / Awqaf / UNDP',
    icon: Globe,
  },
  {
    id: 'SHARIAH_FINANCIAL_AUDITOR',
    shortLabel: 'Audit AAOIFI & DCF',
    description: 'Verifikasi pendapatan halal, zakat 2.5% & skrining akad',
    icon: ShieldCheck,
  },
];

const QUICK_MISSIONS: {
  label: string;
  role: AssistantWorkerRole;
  prompt: string;
}[] = [
  {
    label: 'Draft Memo ke Top 3 Investor GCC',
    role: 'INVESTOR_OUTREACH',
    prompt:
      'Pilihkan 3 investor paling cocok dari direktori global untuk proyek ini dan buatkan draf memo penawaran eksekutif siap kirim berbasis akad syariahnya.',
  },
  {
    label: 'Audit Syariah AAOIFI & Valuasi DCF',
    role: 'SHARIAH_FINANCIAL_AUDITOR',
    prompt:
      'Periksa kepatuhan struktur akad, batas pendapatan non-halal (<5%), kewajiban Zakat Maal 2.5%, dan langkah verifikasi valuasi DCF Syariah.',
  },
  {
    label: 'Roadmap Akselerasi Pendanaan 30 Hari',
    role: 'PITCH_ARCHITECT',
    prompt:
      'Buatkan rencana eksekusi 30 hari terstruktur untuk menaikkan Pitch Health Score di atas 95/100 dan mempercepat penutupan pendanaan.',
  },
  {
    label: 'Brief Kemitraan IsDB & UNDP SDGs',
    role: 'SDG_STRATEGIST',
    prompt:
      'Susun brief keselarasan proyek terhadap 17 UN SDGs dan 5 pilar Maqasid al-Shariah untuk co-financing lembaga multilateral IsDB dan Wakaf Global.',
  },
];

function createWelcomeMessage(projectTitle: string): AssistantWorkerMessage {
  return {
    id: 'welcome-worker',
    sender: 'worker',
    role: 'PITCH_ARCHITECT',
    timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    content: `Assalamu'alaikum. Saya Kaffah AI Assistant Worker untuk inisiatif "${projectTitle}". Pilih peran atau berikan instruksi tugas untuk mengeksekusi draf outreach investor global, verifikasi syariah AAOIFI, pemetaan SDGs, atau strategi pitch deck.`,
  };
}

export const AiAssistantWorkerDrawer: React.FC<AiAssistantWorkerDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  onNavigateToTab,
  projects,
  investors,
  portfolioItems,
  isOnline,
}) => {
  const [selectedRole, setSelectedRole] = useState<AssistantWorkerRole>('PITCH_ARCHITECT');
  const [selectedProjectTitle, setSelectedProjectTitle] = useState<string>(
    projects[0]?.title || 'Al-Qalam: Global Islamic EduTech AI Platform'
  );
  const [taskInput, setTaskInput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AssistantWorkerMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [createWelcomeMessage(projects[0]?.title || 'Kaffah Ventures')];
  });

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [isOpen, messages.length]);

  if (!isOpen) return null;

  const activeProject =
    projects.find((p) => p.title === selectedProjectTitle) || projects[0];

  const totalInvestedUsd = portfolioItems.reduce(
    (sum, item) => sum + (item.investedAmountUsd || 0),
    0
  );

  const runWorkerTask = async (promptText: string, roleOverride?: AssistantWorkerRole) => {
    const trimmed = promptText.trim();
    if (!trimmed || isExecuting) return;

    const effectiveRole = roleOverride || selectedRole;
    if (roleOverride) setSelectedRole(roleOverride);

    const userMsg: AssistantWorkerMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      role: effectiveRole,
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setTaskInput('');
    setIsExecuting(true);

    try {
      const result = await executeAssistantWorkerAI({
        taskPrompt: trimmed,
        workerRole: effectiveRole,
        activeTab,
        selectedProject: activeProject
          ? {
              title: activeProject.title,
              industry: activeProject.industry,
              contractType: activeProject.contractType,
              targetAmountUsd: activeProject.targetAmountUsd,
              currentRaisedUsd: activeProject.currentRaisedUsd,
              expectedAnnualReturn: activeProject.expectedAnnualReturn,
              unSdgGoals: activeProject.dakwahImpact?.unSdgGoals,
            }
          : undefined,
        topInvestors: investors.slice(0, 6).map((inv) => ({
          name: inv.name,
          type: inv.type,
          region: inv.region,
          sectors: inv.sectors,
          preferredContracts: inv.preferredContracts,
          sdgFocus: inv.sdgFocus,
        })),
        portfolioSummary: {
          totalInvestedUsd,
          activeProjectsCount: portfolioItems.length,
        },
        conversationHistory: nextMessages.slice(-6).map((m) => ({
          sender: m.sender,
          content: m.content,
        })),
      });

      const workerMsg: AssistantWorkerMessage = {
        id: `worker-${Date.now()}`,
        sender: 'worker',
        role: effectiveRole,
        content: result.reply,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        deliverable: result.deliverable,
        generatedBy: result.generatedBy,
      };

      setMessages((prev) => [...prev, workerMsg]);
    } catch (err) {
      console.error('Assistant worker execution failed:', err);
      const errMsg: AssistantWorkerMessage = {
        id: `worker-err-${Date.now()}`,
        sender: 'worker',
        role: effectiveRole,
        content: 'Terjadi gangguan sementara saat memproses tugas. Silakan kirim ulang instruksi Anda.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleToggleChecklistStep = (msgId: string, stepId: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !m.deliverable) return m;
        return {
          ...m,
          deliverable: {
            ...m.deliverable,
            checklistSteps: m.deliverable.checklistSteps.map((st) =>
              st.id === stepId ? { ...st, completed: !st.completed } : st
            ),
          },
        };
      })
    );
  };

  const handleCopyArtifact = (msgId: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2200);
  };

  const handleResetSession = () => {
    const fresh = [createWelcomeMessage(activeProject?.title || 'Kaffah Ventures')];
    setMessages(fresh);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Kaffah AI Assistant Worker"
    >
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Slide-Over Worker Panel */}
      <aside className="w-full max-w-2xl bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950 border-b border-slate-800 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Bot className="w-4 h-4" />
              <span>Kaffah AI Assistant Worker</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-400 font-normal">Otonom Syariah &amp; Sindikasi Global</span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
              Pekerja Virtual Cerdas Pengembangan Ventura &amp; 8.240 Investor
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleResetSession}
              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium flex items-center gap-1 transition whitespace-nowrap"
              title="Mulai ulang sesi worker"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-lg transition"
              aria-label="Tutup Asisten Worker AI"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Context & Role Bar */}
        <div className="px-5 py-3 bg-slate-900/95 border-b border-slate-800 space-y-3">
          {/* Active Project Context Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <label
              htmlFor="worker-project-select"
              className="text-slate-400 font-medium flex items-center gap-1.5 shrink-0"
            >
              <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
              <span>Fokus Proyek:</span>
            </label>
            <select
              id="worker-project-select"
              value={selectedProjectTitle}
              onChange={(e) => setSelectedProjectTitle(e.target.value)}
              className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-emerald-500"
            >
              {projects.map((p) => (
                <option key={p.title} value={p.title}>
                  {p.title} ({p.contractType} · ${p.targetAmountUsd.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* 4 Worker Role Modes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {WORKER_ROLES.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRole(role.id)}
                  title={role.description}
                  className={`px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 border transition whitespace-nowrap ${
                    isSelected
                      ? 'bg-emerald-600 border-emerald-500 text-white shadow'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{role.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {!isOnline && (
            <div className="flex items-center gap-2 text-[11px] text-amber-300 bg-amber-950/40 border border-amber-800/50 rounded-lg px-3 py-1.5">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>Mode Offline aktif: Worker tetap mengeksekusi tugas menggunakan basis data lokal proyek &amp; investor.</span>
            </div>
          )}
        </div>

        {/* Conversation & Deliverable Execution Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-950/60">
          {/* Quick Autonomous Missions Bar */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-400 block">
              Misi Eksekusi Cepat:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUICK_MISSIONS.map((mission) => (
                <button
                  key={mission.label}
                  type="button"
                  disabled={isExecuting}
                  onClick={() => runWorkerTask(mission.prompt, mission.role)}
                  className="text-left px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-600/60 rounded-xl text-xs text-slate-200 transition flex items-center justify-between gap-2 disabled:opacity-50"
                >
                  <span className="truncate font-medium">{mission.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Messages Feed */}
          <div className="space-y-4 pt-2">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl p-4 text-xs leading-relaxed border ${
                      isUser
                        ? 'bg-emerald-950/70 border-emerald-700/50 text-emerald-50'
                        : 'bg-slate-900 border-slate-800 text-slate-200 w-full'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[11px] text-slate-400 mb-1.5">
                      <span className="font-semibold text-emerald-400">
                        {isUser ? 'Instruksi Anda' : 'Kaffah AI Worker'}
                      </span>
                      <span className="font-mono">{msg.timestamp}</span>
                    </div>

                    <p className="whitespace-pre-line">{msg.content}</p>

                    {/* Structured Deliverable Card */}
                    {msg.deliverable && (
                      <div className="mt-4 pt-4 border-t border-slate-800 space-y-4">
                        <div>
                          <span className="text-[11px] text-teal-400 font-semibold block">
                            {msg.deliverable.workerRoleLabel}
                          </span>
                          <h4 className="text-sm font-bold text-white mt-0.5">
                            {msg.deliverable.title}
                          </h4>
                        </div>

                        {/* Interactive Checklist */}
                        {msg.deliverable.checklistSteps.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[11px] font-semibold text-slate-400 block">
                              Checklist Eksekusi:
                            </span>
                            <div className="space-y-1.5">
                              {msg.deliverable.checklistSteps.map((step) => (
                                <button
                                  key={step.id}
                                  type="button"
                                  onClick={() => handleToggleChecklistStep(msg.id, step.id)}
                                  className="w-full text-left flex items-start gap-2 p-2 rounded-lg bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 transition"
                                >
                                  {step.completed ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                  ) : (
                                    <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                                  )}
                                  <span
                                    className={`text-xs ${
                                      step.completed
                                        ? 'line-through text-slate-500'
                                        : 'text-slate-200'
                                    }`}
                                  >
                                    {step.label}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Matched Global Investors */}
                        {msg.deliverable.recommendedInvestors &&
                          msg.deliverable.recommendedInvestors.length > 0 && (
                            <div className="space-y-1.5">
                              <span className="text-[11px] font-semibold text-slate-400 block">
                                Target Investor Global Selaras:
                              </span>
                              <div className="space-y-1.5">
                                {msg.deliverable.recommendedInvestors.map((inv, idx) => (
                                  <div
                                    key={idx}
                                    className="p-2.5 bg-slate-950/80 border border-slate-800/80 rounded-lg"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-bold text-white">{inv.name}</span>
                                      <span className="text-[11px] text-emerald-400 font-medium">
                                        {inv.contract} · {inv.region}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-400 mt-0.5">{inv.reason}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                        {/* Copyable Draft Document / Memo */}
                        {msg.deliverable.draftArtifact && (
                          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-slate-200 truncate">
                                {msg.deliverable.draftArtifactTitle}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyArtifact(msg.id, msg.deliverable!.draftArtifact)
                                }
                                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-medium flex items-center gap-1 transition shrink-0 whitespace-nowrap"
                              >
                                {copiedMsgId === msg.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-300">Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Salin Dokumen</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="text-[11px] text-slate-300 font-sans whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                              {msg.deliverable.draftArtifact}
                            </pre>
                          </div>
                        )}

                        {/* Action Deep-Link inside Superapp */}
                        {msg.deliverable.suggestedTab && (
                          <div className="flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                onNavigateToTab(msg.deliverable!.suggestedTab!);
                                onClose();
                              }}
                              className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap"
                            >
                              <span>{msg.deliverable.suggestedActionLabel || 'Buka Modul Terkait'}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isExecuting && (
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-xs text-slate-300 flex items-center gap-3">
                <span className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin shrink-0" />
                <span>
                  Kaffah AI Worker sedang menganalisis proyek, direktori 8.240 investor, dan standar AAOIFI...
                </span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>
        </div>

        {/* Task Composer Footer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runWorkerTask(taskInput);
          }}
          className="p-4 bg-slate-950 border-t border-slate-800 space-y-2"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  runWorkerTask(taskInput);
                }
              }}
              placeholder="Perintahkan AI Worker (mis. 'Buatkan email outreach ke Family Office Dubai untuk akad Mudharabah'...)"
              className="flex-1 p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 resize-none"
            />
            <button
              type="submit"
              disabled={!taskInput.trim() || isExecuting}
              className="px-4 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Tugas</span>
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Enter untuk kirim · Shift+Enter baris baru</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <Sparkles className="w-3 h-3" />
              <span>Didukung Gemini AI &amp; Standar AAOIFI</span>
            </span>
          </div>
        </form>
      </aside>
    </div>
  );
};
