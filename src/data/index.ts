import { CONCEPTS_META } from './conceptsMeta';
import { CORE_JAVA_QUESTIONS } from './concepts/coreJava';
import { COLLECTIONS_QUESTIONS } from './concepts/collections';
import { CONCURRENCY_QUESTIONS } from './concepts/concurrency';
import { STREAMS_QUESTIONS } from './concepts/streams';
import { SPRING_BOOT_QUESTIONS } from './concepts/springBoot';
import { JPA_DATABASE_QUESTIONS } from './concepts/jpaDatabase';
import { MICROSERVICES_QUESTIONS } from './concepts/microservices';
import { SYSTEM_DESIGN_QUESTIONS } from './concepts/systemDesign';
import { CODING_QUESTIONS_PART_1 } from './coding/codingPart1';
import { CODING_QUESTIONS_PART_2 } from './coding/codingPart2';
import type { CodingCategory, CodingQuestion, ConceptId, ConceptMeta, ConceptQuestion } from '../types/interview';

export const CONCEPT_QUESTIONS_BY_ID: Record<ConceptId, ConceptQuestion[]> = {
  'core-java': CORE_JAVA_QUESTIONS,
  collections: COLLECTIONS_QUESTIONS,
  concurrency: CONCURRENCY_QUESTIONS,
  streams: STREAMS_QUESTIONS,
  'spring-boot': SPRING_BOOT_QUESTIONS,
  'jpa-database': JPA_DATABASE_QUESTIONS,
  microservices: MICROSERVICES_QUESTIONS,
  'system-design': SYSTEM_DESIGN_QUESTIONS,
};

export const ALL_CONCEPT_QUESTIONS: ConceptQuestion[] = CONCEPTS_META.flatMap(
  (meta) => CONCEPT_QUESTIONS_BY_ID[meta.id]
);

export const ALL_CODING_QUESTIONS: CodingQuestion[] = [
  ...CODING_QUESTIONS_PART_1,
  ...CODING_QUESTIONS_PART_2,
];

export const CODING_CATEGORIES: CodingCategory[] = [
  'Arrays & Pointers',
  'Strings & Sliding Window',
  'Hashing & Maps',
  'Linked Lists & Stacks',
  'Trees & Graphs',
  'Dynamic Programming',
  'Java Streams',
  'Concurrency',
  'Backend Design',
];

export const CONCEPT_META_BY_ID: Record<ConceptId, ConceptMeta> = CONCEPTS_META.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ConceptId, ConceptMeta>
);

export const TOTAL_QUESTIONS_COUNT = ALL_CONCEPT_QUESTIONS.length + ALL_CODING_QUESTIONS.length;

export { CONCEPTS_META };
