import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { X, Trash2, Calendar, LayoutList, Columns, FileText, ChevronRight } from "lucide-react";
import { SavedDecision, AnalysisMode } from "../types";

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  savedDecisions: SavedDecision[];
  onSelectDecision: (decision: SavedDecision) => void;
  onDeleteDecision: (id: string) => void;
  onClearAll: () => void;
  activeId?: string;
}

const modeIcons: Record<AnalysisMode, React.ReactNode> = {
  "pros-cons": <LayoutList className="w-4 h-4 text-[#00FF41]" />,
  "comparison": <Columns className="w-4 h-4 text-white" />,
  "swot": <FileText className="w-4 h-4 text-amber-500" />,
};

const modeLabels: Record<AnalysisMode, string> = {
  "pros-cons": "Pros & Cons",
  "comparison": "Comparison",
  "swot": "SWOT Analysis",
};

export default function HistorySidebar({
  isOpen,
  onClose,
  savedDecisions,
  onSelectDecision,
  onDeleteDecision,
  onClearAll,
  activeId,
}: HistorySidebarProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 z-40 backdrop-blur-xs"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#0D0D0D] border-l border-[#2A2A2A] z-50 flex flex-col h-full text-[#F0F0F0]"
          >
            {/* Header */}
            <div className="p-5 border-b border-[#2A2A2A] flex items-center justify-between bg-[#0A0A0A]">
              <div>
                <h3 className="font-mono font-black uppercase tracking-widest text-sm text-white">Decision Vault</h3>
                <p className="text-[10px] text-[#666] font-mono uppercase tracking-wider mt-1">Revisit and evaluate past dilemmas</p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-[#1A1A1A] text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {savedDecisions.length === 0 ? (
                <div className="text-center py-16 px-6">
                  <div className="w-12 h-12 bg-[#111] border border-[#222] flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-5 h-5 text-[#666]" />
                  </div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-white/55">No decisions saved</h4>
                  <p className="text-[10px] text-[#555] font-sans mt-2 max-w-xs mx-auto">
                    Evaluate any dilemma in the main window. Results are logged here automatically.
                  </p>
                </div>
              ) : (
                savedDecisions.map((item) => {
                  const dateStr = new Date(item.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  });
                  const isActive = item.id === activeId;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`group relative p-3.5 border rounded-none transition-all flex items-start gap-3 cursor-pointer ${
                        isActive
                          ? "border-[#00FF41] bg-[#00FF41]/5"
                          : "border-[#222] hover:border-[#444] bg-[#0A0A0A]"
                      }`}
                      onClick={() => {
                        onSelectDecision(item);
                        onClose();
                      }}
                    >
                      {/* Left icon for mode */}
                      <div className="mt-1 p-2 bg-[#111] border border-[#222] rounded-none">
                        {modeIcons[item.mode]}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0 pr-8">
                        <span className="inline-block text-[9px] font-mono text-[#666] uppercase tracking-wider">
                          {modeLabels[item.mode]}
                        </span>
                        <h4 className="font-sans font-bold text-white text-xs line-clamp-2 leading-snug mt-0.5">
                          {item.topic}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-[#444] font-mono mt-2.5">
                          <Calendar className="w-3.5 h-3.5 text-[#666]" />
                          <span>{dateStr}</span>
                        </div>
                      </div>

                      {/* Trash action */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteDecision(item.id);
                        }}
                        className="absolute right-2 top-2 p-1.5 text-[#444] hover:text-rose-500 hover:bg-rose-500/10 rounded-none transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Delete decision"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <ChevronRight className="w-4 h-4 text-[#333] absolute right-3 bottom-3 group-hover:text-white transition-colors" />
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer Actions */}
            {savedDecisions.length > 0 && (
              <div className="p-4 border-t border-[#222] bg-[#0A0A0A] flex gap-3">
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to clear your decision vault? This cannot be undone.")) {
                      onClearAll();
                    }
                  }}
                  className="w-full py-2.5 text-[10px] font-mono uppercase tracking-widest text-[#666] hover:text-rose-500 border border-[#222] hover:border-rose-500/50 bg-[#111] hover:bg-[#1C1C1C] rounded-none transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Decision Vault
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
