export type Difficulty = 'Junior' | 'Mid-Level' | 'Senior';
export type CodingDifficulty = 'Easy' | 'Medium' | 'Hard';
export type ProgressStatus = 'unseen' | 'review' | 'mastered';
export type TargetRole =
  | 'Junior Java Dev'
  | 'Mid-Level Backend'
  | 'Senior Java Engineer'
  | 'Staff / Architect';

export type ConceptId =
  | 'core-java'
  | 'collections'
  | 'concurrency'
  | 'streams'
  | 'spring-boot'
  | 'jpa-database'
  | 'microservices'
  | 'system-design';

export interface ConceptMeta {
  id: ConceptId;
  index: string;
  title: string;
  shortTitle: string;
  summary: string;
  subtopics: string[];
  questionCount: number;
}

export interface ConceptQuestion {
  id: string;
  number: number;
  conceptId: ConceptId;
  subtopic: string;
  difficulty: Difficulty;
  question: string;
  answer: string;
  interviewTip: string;
  codeSnippet?: string;
}

export type CodingCategory =
  | 'Arrays & Pointers'
  | 'Strings & Sliding Window'
  | 'Hashing & Maps'
  | 'Linked Lists & Stacks'
  | 'Trees & Graphs'
  | 'Dynamic Programming'
  | 'Java Streams'
  | 'Concurrency'
  | 'Backend Design';

export interface CodingQuestion {
  id: string;
  number: number;
  title: string;
  category: CodingCategory;
  difficulty: CodingDifficulty;
  prompt: string;
  exampleInput: string;
  exampleOutput: string;
  constraints: string;
  hint: string;
  starterCode: string;
  solutionCode: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface ProgressRecord {
  itemId: string;
  kind: 'concept' | 'coding';
  conceptId: string;
  status: ProgressStatus;
  bookmarked: boolean;
  notes: string;
  userCode: string;
  updatedAt?: number;
}

export interface UserStudyProfile {
  uid: string;
  displayName: string;
  targetRole: TargetRole;
  dailyGoal: number;
}

export type AppSection = 'overview' | 'concepts' | 'coding' | 'bookmarks';
