export interface ProConItem {
  title: string;
  description: string;
  impact: number; // 1 to 5
}

export interface ProsConsAnalysis {
  decision: string;
  summary: string;
  verdict: string;
  verdictReason: string;
  confidenceScore: number; // 0 to 100
  pros: ProConItem[];
  cons: ProConItem[];
}

export interface ComparisonCriterion {
  criterion: string;
  description: string;
  optionA_value: string;
  optionA_rating: number; // 1 to 5
  optionB_value: string;
  optionB_rating: number; // 1 to 5
}

export interface ComparisonAnalysis {
  topic: string;
  optionA: string;
  optionB: string;
  verdict: string;
  verdictReason: string;
  confidenceScore: number; // 0 to 100
  comparisonCriteria: ComparisonCriterion[];
}

export interface SWOTItem {
  title: string;
  description: string;
  significance: number; // 1 to 5
}

export interface SWOTAnalysis {
  topic: string;
  summary: string;
  verdict: string;
  verdictReason: string;
  confidenceScore: number; // 0 to 100
  strengths: SWOTItem[];
  weaknesses: SWOTItem[];
  opportunities: SWOTItem[];
  threats: SWOTItem[];
}

export type AnalysisMode = 'pros-cons' | 'comparison' | 'swot';

export interface DecisionRequest {
  mode: AnalysisMode;
  topic: string;
  optionA?: string;
  optionB?: string;
  customContext?: string;
}

export interface SavedDecision {
  id: string;
  createdAt: string;
  mode: AnalysisMode;
  topic: string;
  optionA?: string;
  optionB?: string;
  customContext?: string;
  result: any;
}
