
export interface User {
  id: string;
  email?: string;
  name?: string;
  provider: 'google' | 'email' | 'anonymous';
  createdAt: string;
}

export interface AppState {
  activeTab: AppTab;
  lastUpdated: string;
  hasSeenWelcome?: boolean;
}

export interface AIContext {
  sessionId: string;
  memorySummary: string;
  updatedAt: string;
  interactionCount: number;
}

export interface GroundingLink {
  uri: string;
  title: string;
}

export type PartType = 'CPU' | 'GPU' | 'RAM' | 'Storage' | 'PSU' | 'Motherboard' | 'Case' | 'Cooler';

export interface PCPart {
  id: string;
  type: PartType;
  name: string;
  specs: string;
  price: number;
  performanceTier: 'Entry' | 'Mid' | 'High' | 'Ultra';
  socket?: string;
  formFactor?: string;
  wattage?: number;
}

export interface PCBuild {
  parts: {
    [K in PartType]?: PCPart;
  };
  totalPrice: number;
  compatibility: {
    isCompatible: boolean;
    issues: string[];
    warnings: string[];
    summary: string;
  };
}

export interface PCModel {
  id: string;
  brand: string;
  model: string;
  type: 'Laptop' | 'Desktop';
  price: number;
  specs: {
    cpu: string;
    gpu: string;
    ram: string;
    storage: string;
    screen?: string;
  };
  suitabilityScore: number;
  reasoning: string;
  isBestChoice?: boolean;
  purchaseUrl?: string;
}

export interface PCConfiguration {
  id: string;
  name: string;
  description: string;
  parts: {
    cpu: string;
    gpu: string;
    ram: string;
    storage: string;
    psu: string;
  };
  totalPrice: number;
  compatibilityScore: number;
  pros: string[];
  cons: string[];
  purchaseUrl?: string;
}

export interface UserNeeds {
  intent: string;
  usageType: string;
  budget: number;
  preferredType: 'Laptop' | 'Desktop' | 'Any';
  priority: 'Performance' | 'Value' | 'Portability' | 'Aesthetics';
  software: string[];
}

export interface ExpertReasoning {
  whatMattersMost: string;
  whyThisSetup: string;
  tradeOffs: string;
}

export interface PCRecommendationResponse {
  id: string;
  userId?: string;
  analyzedNeeds: UserNeeds;
  minSpecs: string;
  recSpecs: string;
  configurations: PCConfiguration[];
  prebuiltMatches: PCModel[];
  explanation: string;
  expertReasoning: ExpertReasoning;
  isSaved?: boolean;
  needsClarification?: boolean;
  clarificationQuestion?: string;
  groundingLinks?: GroundingLink[];
  thinkingProcess?: string;
}

export interface DiagnosisStep {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Professional';
  isCompleted?: boolean;
}

export interface DiagnosisSession {
  id: string;
  userId?: string;
  problemDescription: string;
  probableCause: string;
  currentStepIndex: number;
  steps: DiagnosisStep[];
  status: 'active' | 'solved' | 'unsolved';
  requiresProfessional: boolean;
  symptomsAnalyzed: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
  thinkingProcess?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  RECOMMENDATION = 'recommendation',
  DIAGNOSIS = 'diagnosis',
  BUILDER = 'builder',
  UPGRADE = 'upgrade',
  PERFORMANCE = 'performance',
  IMAGELAB = 'imagelab',
  PROFILE = 'profile'
}
