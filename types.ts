
export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR',
  LOCKED = 'LOCKED' // New status for password protection
}

export interface SimulatedQuery {
  query: string;
  llmResponseSummary: string;
  brandMentioned: boolean;
  sentiment: 'Positive' | 'Neutral' | 'Negative' | 'Not Mentioned';
  rankPosition: number; // 0 if not ranked/listed
}

export interface Recommendation {
  category: 'Content' | 'Technical' | 'Authority' | 'Data';
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
}

export interface CompetitorComparison {
  name: string;
  visibilityScore: number; // 0-100
  sentimentScore: number; // 0-100
}

export interface RoadmapTask {
  pillar: 'LLM Content Optimization' | 'AI Citation Building' | 'AI Chat Platform Ranking' | 'Knowledge Graph Enhancement' | 'SGE Optimization' | 'Strategic Community Seeding';
  specificAction: string;
  status?: 'pending' | 'in-progress' | 'completed'; // For tracking work
}

export interface BlogPost {
  type: 'Owned' | 'Guest';
  title: string;
  targetKeywords: string[];
  outline: string[];
}

export interface SocialPost {
  platform: 'LinkedIn_Company' | 'LinkedIn_Personal';
  content: string;
}

export interface Directory {
  name: string;
  url: string;
  authority: string;
}

export interface CommunityStrategy {
  platform: 'Reddit' | 'Quora';
  strategy: string;
}

export interface ContentStrategy {
  blogs: BlogPost[];
  socialPosts: SocialPost[];
  directories: Directory[];
  communityStrategies: CommunityStrategy[];
}

// New Types for 3-Month Makeover Plan
export interface WeeklyTask {
  week: number;
  taskType: 'Blog' | 'Guest_Post' | 'Directory_Submission' | 'LinkedIn_Strategy' | 'Community_Reply';
  title: string;
  description: string;
  actionableContext: string; // Used to pre-fill the generator
  isCompleted?: boolean; // For tracking work
}

export interface MonthlyFocus {
  month: number;
  theme: string;
  tasks: WeeklyTask[];
}

export interface PillarScore {
  criteria: string;
  brandScore: number;
  industryAvg: number;
  explanation: string;
}

export interface AnalysisResult {
  brandName: string;
  industry: string;
  overallVisibilityScore: number; // 0-100
  shareOfVoice: number; // Percentage
  queries: SimulatedQuery[];
  competitors: CompetitorComparison[];
  pillarScores: PillarScore[]; // New for Radar Chart
  recommendations: Recommendation[];
  roadmap: RoadmapTask[];
  summary: string;
  contentStrategy: ContentStrategy;
  makeoverPlan: MonthlyFocus[]; // New field
}

export interface AuditFormData {
  brandName: string;
  websiteUrl: string;
  industry: string;
  competitors: string; // Comma separated
  description: string;
}
