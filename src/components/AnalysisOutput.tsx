import React from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
  Activity,
  Milestone,
  Award
} from "lucide-react";
import { AnalysisMode, ProsConsAnalysis, ComparisonAnalysis, SWOTAnalysis } from "../types";

interface AnalysisOutputProps {
  mode: AnalysisMode;
  result: any;
  topic: string;
}

// Helper to draw visual rating indicator
function RatingIndicator({ rating, type }: { rating: number; type: "positive" | "negative" | "neutral" }) {
  const activeColor =
    type === "positive"
      ? "bg-[#00FF41] border-[#00FF41]"
      : type === "negative"
      ? "bg-rose-500 border-rose-500"
      : "bg-white border-white";

  return (
    <div className="flex items-center gap-1" title={`Rating: ${rating}/5`}>
      {[1, 2, 3, 4, 5].map((step) => (
        <span
          key={step}
          className={`w-2 h-2.5 border transition-all rounded-none ${
            step <= rating ? `${activeColor} opacity-100 scale-y-110` : "bg-transparent border-[#2A2A2A] opacity-30"
          }`}
        />
      ))}
    </div>
  );
}

export default function AnalysisOutput({ mode, result, topic }: AnalysisOutputProps) {
  if (!result) return null;

  // Stagger animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  };

  // 1. RENDER PROS & CONS MODE
  const renderProsCons = () => {
    const data = result as ProsConsAnalysis;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pros Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#222]">
            <div className="p-1 bg-[#00FF41]/10 text-[#00FF41]">
              <ThumbsUp className="w-4 h-4" />
            </div>
            <h3 className="font-mono text-xs uppercase tracking-widest text-[#00FF41]">Pros & Advantages</h3>
            <span className="text-[10px] font-mono text-[#666] ml-auto">{data.pros.length} items</span>
          </div>

          <div className="space-y-3">
            {data.pros.map((pro, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="p-4 bg-[#0D0D0D] border border-[#222] rounded-none hover:border-[#00FF41]/50 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 border-l-2 border-[#00FF41] pl-3 py-0.5">
                    <h4 className="font-sans font-bold text-white text-sm">{pro.title}</h4>
                  </div>
                  <RatingIndicator rating={pro.impact} type="positive" />
                </div>
                <p className="text-xs text-white/60 font-sans leading-relaxed mt-2 pl-4">
                  {pro.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Cons Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#222]">
            <div className="p-1 bg-rose-500/10 text-rose-500">
              <ThumbsDown className="w-4 h-4" />
            </div>
            <h3 className="font-mono text-xs uppercase tracking-widest text-rose-500">Cons & Downsides</h3>
            <span className="text-[10px] font-mono text-[#666] ml-auto">{data.cons.length} items</span>
          </div>

          <div className="space-y-3">
            {data.cons.map((con, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="p-4 bg-[#0D0D0D] border border-[#222] rounded-none hover:border-rose-500/50 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 border-l-2 border-rose-500 pl-3 py-0.5">
                    <h4 className="font-sans font-bold text-white text-sm">{con.title}</h4>
                  </div>
                  <RatingIndicator rating={con.impact} type="negative" />
                </div>
                <p className="text-xs text-white/60 font-sans leading-relaxed mt-2 pl-4">
                  {con.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // 2. RENDER COMPARISON TABLE MODE
  const renderComparison = () => {
    const data = result as ComparisonAnalysis;
    return (
      <div className="overflow-x-auto rounded-none border border-[#222] bg-[#0A0A0A]">
        <table className="w-full text-left border-collapse table-fixed min-w-[640px]">
          <thead>
            <tr className="bg-[#111] border-b border-[#222] text-[#888] text-[10px] font-mono uppercase tracking-wider">
              <th className="py-3 px-4 w-1/4">Comparison Criteria</th>
              <th className="py-3 px-4 w-3/8 text-[#00FF41] bg-[#00FF41]/5">{data.optionA || "Option A"}</th>
              <th className="py-3 px-4 w-3/8 text-white bg-white/5">{data.optionB || "Option B"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222] text-xs leading-relaxed font-sans text-white/80">
            {data.comparisonCriteria.map((item, idx) => {
              const aWinner = item.optionA_rating > item.optionB_rating;
              const bWinner = item.optionB_rating > item.optionA_rating;

              return (
                <motion.tr
                  key={idx}
                  variants={itemVariants}
                  className="hover:bg-white/2 transition-colors"
                >
                  {/* Criterion Info */}
                  <td className="py-4 px-4 align-top border-r border-[#222]">
                    <h4 className="font-bold text-white text-sm">{item.criterion}</h4>
                    <p className="text-[11px] text-[#666] mt-1 font-mono">{item.description}</p>
                  </td>

                  {/* Option A assessment */}
                  <td className={`py-4 px-4 align-top border-r border-[#222] transition-all ${
                    aWinner ? "bg-[#00FF41]/2" : ""
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <RatingIndicator rating={item.optionA_rating} type="positive" />
                      {aWinner && (
                        <span className="text-[9px] bg-[#00FF41] text-black font-black px-1.5 py-0.5 rounded-none uppercase tracking-widest flex items-center gap-0.5">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Best
                        </span>
                      )}
                    </div>
                    <p className="text-[#BBB]">{item.optionA_value}</p>
                  </td>

                  {/* Option B assessment */}
                  <td className={`py-4 px-4 align-top transition-all ${
                    bWinner ? "bg-white/2" : ""
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <RatingIndicator rating={item.optionB_rating} type="neutral" />
                      {bWinner && (
                        <span className="text-[9px] bg-white text-black font-black px-1.5 py-0.5 rounded-none uppercase tracking-widest flex items-center gap-0.5">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Best
                        </span>
                      )}
                    </div>
                    <p className="text-[#BBB]">{item.optionB_value}</p>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  // 3. RENDER SWOT MATRIX MODE
  const renderSWOT = () => {
    const data = result as SWOTAnalysis;
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="space-y-3 bg-[#0D0D0D] p-5 border border-[#222] rounded-none">
          <div className="flex items-center gap-2 pb-2 border-b border-[#222]">
            <span className="w-6 h-6 bg-[#00FF41] text-black flex items-center justify-center font-display font-black text-xs">S</span>
            <h3 className="font-mono text-xs uppercase tracking-widest text-white">Strengths</h3>
            <span className="text-[9px] text-[#666] ml-auto font-mono uppercase tracking-widest">Internal advantages</span>
          </div>
          <div className="space-y-2.5">
            {data.strengths.map((item, idx) => (
              <motion.div key={idx} variants={itemVariants} className="p-3 bg-[#111] border border-[#222] rounded-none">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-sans font-bold text-white text-xs">{item.title}</h4>
                  <RatingIndicator rating={item.significance} type="positive" />
                </div>
                <p className="text-[11px] text-white/50 mt-1 leading-relaxed font-sans">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Weaknesses */}
        <div className="space-y-3 bg-[#0D0D0D] p-5 border border-[#222] rounded-none">
          <div className="flex items-center gap-2 pb-2 border-b border-[#222]">
            <span className="w-6 h-6 bg-rose-500 text-black flex items-center justify-center font-display font-black text-xs">W</span>
            <h3 className="font-mono text-xs uppercase tracking-widest text-white">Weaknesses</h3>
            <span className="text-[9px] text-[#666] ml-auto font-mono uppercase tracking-widest">Internal limits</span>
          </div>
          <div className="space-y-2.5">
            {data.weaknesses.map((item, idx) => (
              <motion.div key={idx} variants={itemVariants} className="p-3 bg-[#111] border border-[#222] rounded-none">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-sans font-bold text-white text-xs">{item.title}</h4>
                  <RatingIndicator rating={item.significance} type="negative" />
                </div>
                <p className="text-[11px] text-white/50 mt-1 leading-relaxed font-sans">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Opportunities */}
        <div className="space-y-3 bg-[#0D0D0D] p-5 border border-[#222] rounded-none">
          <div className="flex items-center gap-2 pb-2 border-b border-[#222]">
            <span className="w-6 h-6 bg-white text-black flex items-center justify-center font-display font-black text-xs">O</span>
            <h3 className="font-mono text-xs uppercase tracking-widest text-white">Opportunities</h3>
            <span className="text-[9px] text-[#666] ml-auto font-mono uppercase tracking-widest">External trends</span>
          </div>
          <div className="space-y-2.5">
            {data.opportunities.map((item, idx) => (
              <motion.div key={idx} variants={itemVariants} className="p-3 bg-[#111] border border-[#222] rounded-none">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-sans font-bold text-white text-xs">{item.title}</h4>
                  <RatingIndicator rating={item.significance} type="neutral" />
                </div>
                <p className="text-[11px] text-white/50 mt-1 leading-relaxed font-sans">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Threats */}
        <div className="space-y-3 bg-[#0D0D0D] p-5 border border-[#222] rounded-none">
          <div className="flex items-center gap-2 pb-2 border-b border-[#222]">
            <span className="w-6 h-6 bg-amber-500 text-black flex items-center justify-center font-display font-black text-xs">T</span>
            <h3 className="font-mono text-xs uppercase tracking-widest text-white">Threats</h3>
            <span className="text-[9px] text-[#666] ml-auto font-mono uppercase tracking-widest">External obstacles</span>
          </div>
          <div className="space-y-2.5">
            {data.threats.map((item, idx) => (
              <motion.div key={idx} variants={itemVariants} className="p-3 bg-[#111] border border-[#222] rounded-none">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-sans font-bold text-white text-xs">{item.title}</h4>
                  <RatingIndicator rating={item.significance} type="neutral" />
                </div>
                <p className="text-[11px] text-white/50 mt-1 leading-relaxed font-sans">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Dilemma Header Display */}
      <div className="p-6 bg-[#0D0D0D] border border-[#2A2A2A] text-white rounded-none flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#666] font-bold">Evaluating Dilemma</span>
          <h2 className="text-xl md:text-2xl font-serif italic text-white mt-1 leading-relaxed">
            "{topic}"
          </h2>
        </div>
        <div className="px-3 py-1 bg-[#111] border border-[#222] text-[#00FF41] font-mono text-[10px] uppercase font-bold tracking-widest rounded-none flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 animate-pulse" /> Analyzed Live
        </div>
      </div>

      {/* TIEBREAKER VERDICT PANEL */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden bg-[#0D0D0D] border-2 border-[#00FF41] rounded-none p-6 md:p-8 flex flex-col md:flex-row gap-6 md:gap-8 items-center"
      >
        {/* Glow effect */}
        <div className="absolute -right-20 -top-20 w-48 h-48 bg-[#00FF41]/5 rounded-full blur-2xl pointer-events-none" />

        {/* Confidence Circle */}
        <div className="relative flex flex-col items-center justify-center shrink-0">
          <div className="w-24 h-24 rounded-full border border-[#2A2A2A] flex items-center justify-center relative">
            <svg className="w-full h-full absolute transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="42"
                stroke="#00FF41"
                strokeWidth="3"
                fill="transparent"
                strokeDasharray="264"
                strokeDashoffset={264 - (264 * (result.confidenceScore || 75)) / 100}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="text-center">
              <span className="text-xl font-mono font-black text-white">
                {result.confidenceScore || 80}%
              </span>
              <span className="block text-[8px] font-mono uppercase tracking-widest text-[#666]">
                Certainty
              </span>
            </div>
          </div>
        </div>

        {/* Verdict Content */}
        <div className="flex-1 text-center md:text-left space-y-3">
          <div className="bg-[#00FF41] text-black text-[10px] font-black uppercase tracking-widest px-2.5 py-1 mb-2 inline-block rounded-none font-mono">
            <Award className="w-3.5 h-3.5 inline mr-1" />
            Final Recommendation
          </div>

          <h3 className="text-3xl md:text-4xl font-black uppercase tracking-tighter leading-none italic text-[#00FF41]">
            {result.verdict}
          </h3>

          <p className="text-white/85 text-sm leading-relaxed font-serif italic pl-4 border-l border-[#222]">
            "{result.verdictReason}"
          </p>
        </div>
      </motion.div>

      {/* EXECUTIVE SUMMARY */}
      {result.summary && (
        <motion.div
          variants={itemVariants}
          className="p-5 bg-[#0F0F0F] border border-[#2A2A2A] rounded-none"
        >
          <h3 className="font-mono text-xs uppercase tracking-widest text-white/50 flex items-center gap-1.5">
            <Milestone className="w-4 h-4 text-[#00FF41]" /> Evaluation Summary
          </h3>
          <p className="text-white/80 text-xs font-sans mt-3.5 leading-relaxed">
            {result.summary}
          </p>
        </motion.div>
      )}

      {/* MAIN ANALYSIS CONTENT */}
      <motion.div variants={itemVariants} className="space-y-6 pt-4">
        <h3 className="font-mono text-[11px] text-[#666] uppercase tracking-widest text-center border-b border-[#222] pb-2">
          Dilemma Breakdown Matrix
        </h3>

        {mode === "pros-cons" && renderProsCons()}
        {mode === "comparison" && renderComparison()}
        {mode === "swot" && renderSWOT()}
      </motion.div>
    </motion.div>
  );
}
