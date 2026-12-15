import type { ConceptId, ConceptQuestion, Difficulty } from '../../types/interview';

export type RawConceptTuple = [
  subtopic: string,
  difficulty: Difficulty,
  question: string,
  answer: string,
  interviewTip: string,
  codeSnippet?: string,
];

export function buildConceptQuestions(
  conceptId: ConceptId,
  prefix: string,
  raw: RawConceptTuple[]
): ConceptQuestion[] {
  return raw.map(([subtopic, difficulty, question, answer, interviewTip, codeSnippet], index) => {
    const number = index + 1;
    return {
      id: `${prefix}-${String(number).padStart(3, '0')}`,
      number,
      conceptId,
      subtopic,
      difficulty,
      question,
      answer,
      interviewTip,
      codeSnippet,
    };
  });
}
