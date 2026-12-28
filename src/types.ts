export type NavSection =
  | 'dashboard'
  | 'paths'
  | 'materials'
  | 'cli'
  | 'lab'
  | 'subnetting'
  | 'routing'
  | 'troubleshooting'
  | 'tutor'
  | 'exam'
  | 'flashcards'
  | 'progress'
  | 'settings';

export type CertLevel = 'CCNA' | 'CCNP_ENCOR' | 'CCNP_ENARSI' | 'CCIE';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type DomainCategory =
  | 'Fundamentals'
  | 'Switching'
  | 'Routing'
  | 'Services'
  | 'Security'
  | 'Automation'
  | 'Design'
  | 'Troubleshooting';

export interface ReferenceSource {
  title: string;
  url: string;
  version?: string;
  updatedAt: string;
  topics: string;
}

export interface LessonQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopologyNodeVisual {
  id: string;
  label: string;
  type: 'router' | 'l2switch' | 'l3switch' | 'pc' | 'server' | 'firewall' | 'cloud' | 'ap';
  x: number;
  y: number;
  sublabel?: string;
}

export interface TopologyLinkVisual {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
  highlight?: boolean;
}

export interface Lesson {
  id: string;
  moduleId: string;
  cert: CertLevel;
  domain: DomainCategory;
  title: string;
  durationMin: number;
  skillLevel: SkillLevel;
  platformNote: string;
  objectives: string[];
  theory: string[];
  technicalExplanation: string;
  diagram?: {
    title: string;
    caption: string;
    nodes: TopologyNodeVisual[];
    links: TopologyLinkVisual[];
  };
  configuration?: {
    label: string;
    platform: string;
    code: string;
  };
  simulatedOutput?: {
    command: string;
    output: string;
    note: string;
  };
  verificationCommands: string[];
  troubleshootingTips: string[];
  practicalTask: string;
  quiz: LessonQuizQuestion[];
  references: ReferenceSource[];
}

export interface CurriculumModule {
  id: string;
  cert: CertLevel;
  code: string;
  title: string;
  weightPercent: string;
  description: string;
  prerequisiteModuleId?: string;
  lessons: Lesson[];
}

export interface ExamQuestion {
  id: string;
  cert: CertLevel;
  domain: DomainCategory;
  type: 'single' | 'multi' | 'scenario';
  difficulty: SkillLevel;
  prompt: string;
  cliSnippet?: string;
  options: string[];
  correctIndices: number[];
  explanation: string;
  reference: string;
}

export interface Flashcard {
  id: string;
  cert: CertLevel;
  domain: DomainCategory;
  front: string;
  back: string;
  commandExample?: string;
}

export interface SRSRecord {
  cardId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: number;
}

export interface ExamResultRecord {
  id: string;
  cert: CertLevel;
  date: number;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  passingScore: number;
  passed: boolean;
  durationSec: number;
  domainBreakdown: Record<string, { total: number; correct: number }>;
}

export interface CliScenario {
  id: string;
  cert: CertLevel;
  title: string;
  difficulty: SkillLevel;
  initialHostname: string;
  description: string;
  goals: string[];
  expectedChecks: {
    id: string;
    label: string;
    matchType: 'config' | 'command';
    pattern: string;
    hint: string;
  }[];
  solution: string[];
}

export interface TroubleshootTicket {
  id: string;
  cert: CertLevel;
  title: string;
  severity: 'High' | 'Medium' | 'Critical';
  domain: DomainCategory;
  symptom: string;
  topologySummary: string;
  nodes: TopologyNodeVisual[];
  links: TopologyLinkVisual[];
  diagnosticCommands: {
    cmd: string;
    output: string;
    clue?: string;
  }[];
  rootCauseOptions: string[];
  correctRootCauseIndex: number;
  fixCommands: string[];
  fixValidator: string[];
  verificationOutput: string;
  explanation: string;
}

export interface LabNode {
  id: string;
  name: string;
  type: 'router' | 'l2switch' | 'l3switch' | 'pc' | 'server' | 'firewall' | 'cloud' | 'ap';
  x: number;
  y: number;
  ip: string;
  mask: string;
  vlan?: number;
  gateway?: string;
  routingProtocol?: 'None' | 'Static' | 'OSPF' | 'EIGRP' | 'BGP';
  ospfArea?: string;
  asNumber?: string;
  interfaceUp: boolean;
}

export interface LabLink {
  id: string;
  from: string;
  to: string;
  fromIntf: string;
  toIntf: string;
  trunk?: boolean;
  allowedVlans?: string;
  up: boolean;
}

export interface LabTopologyPreset {
  id: string;
  name: string;
  cert: CertLevel;
  category: string;
  description: string;
  nodes: LabNode[];
  links: LabLink[];
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface StudyPlanConfig {
  dailyMinutes: 30 | 60 | 90 | 120;
  track: 'CCNA_90' | 'CCNP_180' | 'CCIE_365';
  startDate: string;
}

export interface UserProfile {
  name: string;
  email: string;
  activeCert: CertLevel;
  passingScorePercent: number;
}

export interface LabAddressRow {
  device: string;
  interfaceName: string;
  ipMask: string;
  vlanOrVrf: string;
  role: string;
}

export interface LabDeviceSpec {
  id: string;
  name: string;
  type: 'router' | 'l2switch' | 'l3switch' | 'pc' | 'server' | 'firewall' | 'cloud' | 'ap';
  platform: string;
  x: number;
  y: number;
  role: string;
  initialConfig: string[];
  faultConfigPatch?: string[];
  simulatedShowBase: Record<string, string>;
  simulatedShowPostFix?: Record<string, string>;
}

export interface LabTaskItem {
  id: string;
  title: string;
  points: number;
  deviceId: string;
  description: string;
  hint: string;
  explanation: string;
  matchType: 'config' | 'verify';
  requiredPatterns: string[];
  solutionCommands: string[];
}

export interface LabFaultInjection {
  title: string;
  symptom: string;
  affectedDeviceId: string;
  rootCause: string;
  fixHint: string;
  injectedCommand: string;
  recoveryPatterns: string[];
  solutionCommands: string[];
  faultyShowOverride: Record<string, string>;
}

export interface EnterpriseLabScenario {
  id: string;
  number: number;
  title: string;
  cert: CertLevel;
  difficulty: SkillLevel;
  durationMinExam: number;
  category: string;
  simulationDepth: 'State-Simulated' | 'Config & Logic Simulated' | 'Conceptual + Config Verified';
  simulationLimitation: string;
  summary: string;
  requirements: string[];
  devices: LabDeviceSpec[];
  links: {
    from: string;
    to: string;
    label: string;
    trunk?: boolean;
    dashed?: boolean;
    highlight?: boolean;
  }[];
  addressingTable: LabAddressRow[];
  tasks: LabTaskItem[];
  verificationCommands: { device: string; cmd: string; expectedSnippet: string }[];
  expectedResult: string[];
  fault: LabFaultInjection;
  externalNotes: {
    gns3: string;
    eveNg: string;
    cml: string;
  };
}

export interface LabAttemptRecord {
  scenarioId: string;
  mode: 'learning' | 'exam';
  score: number;
  maxScore: number;
  percent: number;
  faultResolved: boolean;
  tasksPassed: number;
  totalTasks: number;
  durationSec: number;
  completedAt: number;
}

export interface AppState {
  theme: 'dark' | 'light';
  profile: UserProfile;
  studyPlan: StudyPlanConfig;
  completedLessons: string[];
  completedLabs: string[];
  labAttempts: Record<string, LabAttemptRecord>;
  completedCli: Record<string, number>;
  completedTickets: Record<string, { score: number; solvedAt: number }>;
  examHistory: ExamResultRecord[];
  srsCards: Record<string, SRSRecord>;
  studyMinutesLogged: number;
  streakDays: number;
  lastStudyDate: string;
  tutorHistory: TutorMessage[];
  domainMastery: Record<DomainCategory, number>;
}
