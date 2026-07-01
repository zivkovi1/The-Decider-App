import React, { useState } from "react";
import { LayoutList, Columns, FileText, Sparkles, ChevronDown, ChevronUp, Lightbulb } from "lucide-react";
import { AnalysisMode, DecisionRequest } from "../types";

interface DecisionFormProps {
  onSubmit: (request: DecisionRequest) => void;
  isLoading: boolean;
}

const PRESETS = [
  {
    topic: "Should I buy an electric car or keep my reliable hybrid gas car?",
    mode: "pros-cons" as AnalysisMode,
    context: "I drive 30 miles daily. Gas is $4.50/gal. I can install a charger at home but electricity rates went up recently.",
  },
  {
    topic: "Which framework is better for our team's upcoming SaaS dashboard project?",
    mode: "comparison" as AnalysisMode,
    optionA: "React with Next.js",
    optionB: "SvelteKit",
    context: "Our team has 3 developers. 2 know React well, 1 is a Svelte enthusiast. Time-to-market is highly critical.",
  },
  {
    topic: "Should our small brick-and-mortar bakery launch an e-commerce nationwide delivery service?",
    mode: "swot" as AnalysisMode,
    context: "We make artisanal sourdough. Shipping frozen bread is complex, but local customer demand is saturated.",
  }
];

export default function DecisionForm({ onSubmit, isLoading }: DecisionFormProps) {
  const [mode, setMode] = useState<AnalysisMode>("pros-cons");
  const [topic, setTopic] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [customContext, setCustomContext] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSelectPreset = (preset: typeof PRESETS[0]) => {
    setTopic(preset.topic);
    setMode(preset.mode);
    setOptionA(preset.optionA || "");
    setOptionB(preset.optionB || "");
    setCustomContext(preset.context || "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    onSubmit({
      mode,
      topic: topic.trim(),
      optionA: mode === "comparison" ? (optionA.trim() || "Option A") : undefined,
      optionB: mode === "comparison" ? (optionB.trim() || "Option B") : undefined,
      customContext: customContext.trim() || undefined,
    });
  };

  return (
    <div className="bg-[#0D0D0D] border border-[#2A2A2A] rounded-none p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Topic Input */}
        <div>
          <label htmlFor="topic-input" className="block text-[10px] text-[#00FF41] font-mono uppercase tracking-widest mb-3">
            What is your decision dilemma?
          </label>
          <textarea
            id="topic-input"
            rows={3}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={
              mode === "pros-cons"
                ? "e.g., Should I quit my corporate job to go full-time freelance?"
                : mode === "comparison"
                ? "e.g., Deciding on a primary programming language for my startup..."
                : "e.g., Launching a subscription model for my indie web application..."
            }
            className="w-full px-4 py-3 bg-[#111] border border-[#222] rounded-none focus:outline-none focus:border-[#00FF41] text-sm text-white placeholder:text-white/20 transition-colors font-sans resize-none leading-relaxed"
            required
            disabled={isLoading}
          />

          {/* Quick presets helper */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-[#666] font-mono uppercase tracking-wider flex items-center gap-1">
              <Lightbulb className="w-3 h-3 text-[#00FF41]" />
              Presets:
            </span>
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectPreset(p)}
                disabled={isLoading}
                className="text-[11px] bg-[#111] hover:bg-[#1C1C1C] border border-[#222] hover:border-[#00FF41] hover:text-[#00FF41] text-[#999] rounded-none px-2.5 py-1 transition-all cursor-pointer font-sans truncate max-w-[200px]"
              >
                {p.topic.slice(0, 24)}...
              </button>
            ))}
          </div>
        </div>

        {/* Mode Selector */}
        <div>
          <label className="block text-[10px] text-white/50 font-mono uppercase tracking-widest mb-3">
            Choose Analysis Framework
          </label>
          <div className="grid grid-cols-3 gap-3">
            {/* Pros and Cons */}
            <button
              type="button"
              onClick={() => setMode("pros-cons")}
              disabled={isLoading}
              className={`flex flex-col items-center justify-center p-3 rounded-none border text-center transition-all cursor-pointer ${
                mode === "pros-cons"
                  ? "border-[#00FF41] bg-[#00FF41]/5 text-[#00FF41] font-bold"
                  : "border-[#222] hover:border-[#444] bg-[#0A0A0A] text-white/50 hover:text-white"
              }`}
            >
              <LayoutList className={`w-4 h-4 mb-1.5 ${mode === "pros-cons" ? "text-[#00FF41]" : "text-white/30"}`} />
              <span className="text-[10px] font-mono uppercase tracking-wider">Pros & Cons</span>
            </button>

            {/* Comparison */}
            <button
              type="button"
              onClick={() => setMode("comparison")}
              disabled={isLoading}
              className={`flex flex-col items-center justify-center p-3 rounded-none border text-center transition-all cursor-pointer ${
                mode === "comparison"
                  ? "border-[#00FF41] bg-[#00FF41]/5 text-[#00FF41] font-bold"
                  : "border-[#222] hover:border-[#444] bg-[#0A0A0A] text-white/50 hover:text-white"
              }`}
            >
              <Columns className={`w-4 h-4 mb-1.5 ${mode === "comparison" ? "text-[#00FF41]" : "text-white/30"}`} />
              <span className="text-[10px] font-mono uppercase tracking-wider">Comparison</span>
            </button>

            {/* SWOT */}
            <button
              type="button"
              onClick={() => setMode("swot")}
              disabled={isLoading}
              className={`flex flex-col items-center justify-center p-3 rounded-none border text-center transition-all cursor-pointer ${
                mode === "swot"
                  ? "border-[#00FF41] bg-[#00FF41]/5 text-[#00FF41] font-bold"
                  : "border-[#222] hover:border-[#444] bg-[#0A0A0A] text-white/50 hover:text-white"
              }`}
            >
              <FileText className={`w-4 h-4 mb-1.5 ${mode === "swot" ? "text-[#00FF41]" : "text-white/30"}`} />
              <span className="text-[10px] font-mono uppercase tracking-wider">SWOT Matrix</span>
            </button>
          </div>
        </div>

        {/* Dynamic Fields for Comparison */}
        {mode === "comparison" && (
          <div className="grid grid-cols-2 gap-4 p-4 bg-[#111] border border-[#222] rounded-none animate-fade-in">
            <div>
              <label htmlFor="option-a-input" className="block text-[9px] text-[#666] font-mono uppercase tracking-wider mb-1.5">
                Option A
              </label>
              <input
                id="option-a-input"
                type="text"
                value={optionA}
                onChange={(e) => setOptionA(e.target.value)}
                placeholder="e.g., Buy a Tesla"
                className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-none focus:outline-none focus:border-[#00FF41] text-xs text-white placeholder:text-white/20 transition-colors font-sans"
                required={mode === "comparison"}
                disabled={isLoading}
              />
            </div>
            <div>
              <label htmlFor="option-b-input" className="block text-[9px] text-[#666] font-mono uppercase tracking-wider mb-1.5">
                Option B
              </label>
              <input
                id="option-b-input"
                type="text"
                value={optionB}
                onChange={(e) => setOptionB(e.target.value)}
                placeholder="e.g., Buy a Prius"
                className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-none focus:outline-none focus:border-[#00FF41] text-xs text-white placeholder:text-white/20 transition-colors font-sans"
                required={mode === "comparison"}
                disabled={isLoading}
              />
            </div>
          </div>
        )}

        {/* Advanced Context Panel Toggle */}
        <div className="border-t border-[#222] pt-4">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-[10px] text-[#666] hover:text-white font-mono uppercase tracking-wider cursor-pointer transition-colors"
          >
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{showAdvanced ? "Hide Context / Priorities" : "Add Context / Priorities"}</span>
          </button>

          {showAdvanced && (
            <div className="mt-3 space-y-2 animate-fade-in">
              <label htmlFor="context-input" className="block text-[9px] text-[#666] font-mono uppercase tracking-wider">
                Priorities, constraints, or unique goals
              </label>
              <textarea
                id="context-input"
                rows={3}
                value={customContext}
                onChange={(e) => setCustomContext(e.target.value)}
                placeholder="Describe your priorities (e.g., 'Financial savings is my absolute highest priority, and I have low tolerance for risk' or 'I value work-life balance and creative freedom over a high stable salary')"
                className="w-full px-3 py-2 bg-[#111] border border-[#222] rounded-none focus:outline-none focus:border-[#00FF41] text-xs text-white placeholder:text-white/20 transition-colors font-sans resize-none leading-relaxed"
                disabled={isLoading}
              />
            </div>
          )}
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={isLoading || !topic.trim()}
          className="w-full bg-white hover:bg-[#00FF41] active:bg-[#00FF41] disabled:bg-[#222] disabled:text-[#444] text-black font-black uppercase tracking-tighter py-3.5 transition-colors cursor-pointer text-xs rounded-none flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              <span>THE TIEBREAKER IS CALCULATING...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>RECALCULATE & DECIDE</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
