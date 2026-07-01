import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Scale,
  BrainCircuit,
  Info,
  CheckCircle2,
  AlertCircle,
  X
} from "lucide-react";
import Header from "./components/Header";
import HistorySidebar from "./components/HistorySidebar";
import DecisionForm from "./components/DecisionForm";
import AnalysisOutput from "./components/AnalysisOutput";
import { DecisionRequest, SavedDecision } from "./types";

const LOCAL_STORAGE_KEY = "the_tiebreaker_saved_decisions_v1";

export default function App() {
  const [savedDecisions, setSavedDecisions] = useState<SavedDecision[]>([]);
  const [activeDecision, setActiveDecision] = useState<SavedDecision | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SavedDecision[];
        // Sort by newest first
        const sorted = parsed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setSavedDecisions(sorted);
        
        // Optionally load the newest decision as active on startup
        if (sorted.length > 0) {
          setActiveDecision(sorted[0]);
        }
      }
    } catch (e) {
      console.error("Failed to load local storage decisions", e);
    }
  }, []);

  // Save changes to localStorage
  const saveToLocalStorage = (list: SavedDecision[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.error("Failed to save to local storage", e);
    }
  };

  const handleAnalyzeDecision = async (req: DecisionRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze decision. Please try again.");
      }

      // Create a saved decision record
      const newSaved: SavedDecision = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
        createdAt: new Date().toISOString(),
        mode: req.mode,
        topic: req.topic,
        optionA: req.optionA,
        optionB: req.optionB,
        customContext: req.customContext,
        result: data,
      };

      const updatedList = [newSaved, ...savedDecisions];
      setSavedDecisions(updatedList);
      saveToLocalStorage(updatedList);
      setActiveDecision(newSaved);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDecision = (decision: SavedDecision) => {
    setActiveDecision(decision);
    // Smooth scroll back to top of the results area
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteDecision = (id: string) => {
    const filtered = savedDecisions.filter((item) => item.id !== id);
    setSavedDecisions(filtered);
    saveToLocalStorage(filtered);
    if (activeDecision?.id === id) {
      setActiveDecision(filtered.length > 0 ? filtered[0] : null);
    }
  };

  const handleClearAll = () => {
    setSavedDecisions([]);
    saveToLocalStorage([]);
    setActiveDecision(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F0F0F0] flex flex-col font-sans selection:bg-[#00FF41] selection:text-black antialiased">
      {/* Header */}
      <Header
        onToggleHistory={() => setIsHistoryOpen(true)}
        savedCount={savedDecisions.length}
      />

      {/* History Sidebar */}
      <HistorySidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        savedDecisions={savedDecisions}
        onSelectDecision={handleSelectDecision}
        onDeleteDecision={handleDeleteDecision}
        onClearAll={handleClearAll}
        activeId={activeDecision?.id}
      />

      {/* Main Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {/* Error notification banner */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-[#2A080A] border border-rose-900 text-rose-300 rounded-none flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs font-mono uppercase tracking-wider">
              <span className="font-bold">Analysis Failed:</span> {error}
            </div>
            <button
              onClick={() => setError(null)}
              className="p-1 hover:bg-rose-950/40 text-rose-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Inputs & Instructions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-[#00FF41] uppercase tracking-widest flex items-center gap-1.5">
                <BrainCircuit className="w-3.5 h-3.5" /> Logical Resolution Engine
              </span>
              <h2 className="text-3xl font-serif italic font-black text-white leading-none">
                Define Your Dilemma
              </h2>
              <p className="text-[10px] text-[#666] font-mono uppercase tracking-widest">
                Input your variables to let the algorithm resolve the tie
              </p>
            </div>

            <DecisionForm onSubmit={handleAnalyzeDecision} isLoading={isLoading} />

            {/* Explainer Block */}
            <div className="p-5 bg-[#0D0D0D] border border-[#222] rounded-none space-y-3">
              <h4 className="font-mono text-xs text-white uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#00FF41]" /> Analytical Models
              </h4>
              <ul className="text-[11px] text-white/60 font-sans space-y-3">
                <li className="flex items-start gap-2 border-l border-[#00FF41] pl-3">
                  <span>
                    <strong className="text-[#00FF41]">Pros & Cons:</strong> Best for binary choices. Weighs positive/negative impacts to extract mathematical consensus.
                  </span>
                </li>
                <li className="flex items-start gap-2 border-l border-[#00FF41] pl-3">
                  <span>
                    <strong className="text-white">Comparison Matrix:</strong> Renders criteria comparison between Option A and Option B side-by-side.
                  </span>
                </li>
                <li className="flex items-start gap-2 border-l border-[#00FF41] pl-3">
                  <span>
                    <strong className="text-amber-500">SWOT Analysis:</strong> Ideal for complex strategic decisions. Maps internal strengths/weaknesses and external opportunities/threats.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Dynamic Results Section */}
          <div className="lg:col-span-7">
            {isLoading ? (
              <div className="bg-[#0D0D0D] border border-[#222] rounded-none p-12 text-center flex flex-col items-center justify-center space-y-6 min-h-[480px]">
                {/* Scale logo rocking / loading */}
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 bg-[#111] border border-[#222] rounded-none flex items-center justify-center animate-spin">
                    <Scale className="w-7 h-7 text-[#00FF41]" />
                  </div>
                </div>

                <div className="space-y-2 max-w-xs">
                  <h3 className="font-mono text-xs uppercase tracking-widest text-white">Weighing Parameters...</h3>
                  <p className="text-xs text-[#666] leading-relaxed">
                    The AI agent is calculating risk weightings, determining trade-offs, and compiling the definitive verdict.
                  </p>
                </div>

                {/* Staggered text hints */}
                <div className="text-[10px] text-[#00FF41] font-mono uppercase tracking-widest animate-pulse">
                  Querying Gemini Core • Decision Engine Active
                </div>
              </div>
            ) : activeDecision ? (
              <div className="space-y-6">
                <AnalysisOutput
                  mode={activeDecision.mode}
                  result={activeDecision.result}
                  topic={activeDecision.topic}
                />
              </div>
            ) : (
              /* ONBOARDING STATE */
              <div className="bg-[#0D0D0D] border border-[#222] rounded-none p-8 md:p-12 flex flex-col items-center text-center justify-center min-h-[500px] space-y-6 relative overflow-hidden">
                <div className="p-4 bg-[#111] text-[#00FF41] rounded-none border border-[#222] flex items-center justify-center">
                  <Scale className="w-10 h-10" />
                </div>

                <div className="space-y-2.5 max-w-sm">
                  <h3 className="text-2xl font-serif italic text-white">
                    Unbiased Conflict Resolution
                  </h3>
                  <p className="text-xs text-[#888] leading-relaxed">
                    Stuck in analysis paralysis? Input your decision dilemma and let the engine generate mathematical breakdowns, multi-factor matrices, and decisive tiebreakers.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 w-full max-w-md pt-2">
                  <div className="p-4 bg-[#0A0A0A] border border-[#222] text-left rounded-none">
                    <span className="text-[9px] font-mono uppercase font-bold text-[#00FF41] tracking-widest">Step 01</span>
                    <h4 className="font-mono text-[10px] text-white uppercase mt-1">Submit dilemma</h4>
                    <p className="text-[10px] text-[#555] mt-1 leading-normal font-sans">Describe the challenge or options clearly.</p>
                  </div>
                  <div className="p-4 bg-[#0A0A0A] border border-[#222] text-left rounded-none">
                    <span className="text-[9px] font-mono uppercase font-bold text-[#00FF41] tracking-widest">Step 02</span>
                    <h4 className="font-mono text-[10px] text-white uppercase mt-1">Acquire verdict</h4>
                    <p className="text-[10px] text-[#555] mt-1 leading-normal font-sans">Explore scored metrics and recommendations.</p>
                  </div>
                </div>

                <div className="text-[10px] text-[#00FF41] font-mono uppercase tracking-wider flex items-center gap-1.5 pt-2">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Automatic logging to secure history vault enabled
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#222] bg-[#0D0D0D]/60 py-6 px-6 text-center mt-12 shrink-0">
        <p className="text-[10px] text-[#444] font-mono uppercase tracking-widest">
          The Tiebreaker • Decisive AI conflict resolution system built in AI Studio
        </p>
      </footer>
    </div>
  );
}
