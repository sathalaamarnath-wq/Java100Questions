import type { ConceptMeta } from '../types/interview';

export const CONCEPTS_META: ConceptMeta[] = [
  {
    id: 'core-java',
    index: '01',
    title: 'Core Java & JVM Internals',
    shortTitle: 'Core Java & JVM',
    summary:
      'Class loading, heap/metaspace architecture, garbage collectors (G1, ZGC), OOP contracts, immutability, records, sealed types, exceptions, and Java 17–21 internals.',
    subtopics: [
      'JVM Architecture',
      'Garbage Collection',
      'OOP & Language Design',
      'Strings & Immutability',
      'Modern Java (17–21)',
      'Exceptions & Serialization',
    ],
    questionCount: 100,
  },
  {
    id: 'collections',
    index: '02',
    title: 'Collections Framework & Generics',
    shortTitle: 'Collections & Generics',
    summary:
      'HashMap internals & treeification, ConcurrentHashMap striping/CAS, LinkedHashMap LRU ordering, TreeMap Red-Black trees, fail-fast iterators, and generic PECS variance.',
    subtopics: [
      'Map Internals',
      'List & Set Implementations',
      'Concurrent Collections',
      'Queues & Deques',
      'Contracts & Iterators',
      'Generics & Type Erasure',
    ],
    questionCount: 100,
  },
  {
    id: 'concurrency',
    index: '03',
    title: 'Concurrency & Multithreading',
    shortTitle: 'Concurrency & Threads',
    summary:
      'Java Memory Model, happens-before guarantees, volatile vs synchronized, Lock implementations, ThreadPoolExecutor tuning, CompletableFuture, and Project Loom Virtual Threads.',
    subtopics: [
      'Java Memory Model',
      'Locks & Synchronization',
      'Executors & Thread Pools',
      'CompletableFuture & Async',
      'Virtual Threads (Java 21)',
      'Atomics & Deadlocks',
    ],
    questionCount: 100,
  },
  {
    id: 'streams',
    index: '04',
    title: 'Streams, Lambdas & Functional Java',
    shortTitle: 'Streams & Functional',
    summary:
      'Functional interfaces, method references, lazy pipeline execution, Collectors (groupingBy, teeing, downstream), Spliterators, parallel stream pitfalls, and Optional discipline.',
    subtopics: [
      'Lambdas & Functional Interfaces',
      'Stream Pipeline Mechanics',
      'Collectors & Grouping',
      'Parallel Streams & Spliterators',
      'Optional & Null Safety',
      'Performance & Pitfalls',
    ],
    questionCount: 100,
  },
  {
    id: 'spring-boot',
    index: '05',
    title: 'Spring Core, Spring Boot & Security',
    shortTitle: 'Spring & Boot',
    summary:
      'IoC container, bean lifecycle & scopes, AOP proxies (JDK vs CGLIB), auto-configuration conditions, Spring MVC internals, Spring Security filter chain, JWT/OAuth2, and Actuator.',
    subtopics: [
      'IoC & Bean Lifecycle',
      'Spring Boot Auto-Config',
      'AOP & Proxies',
      'Spring MVC & Web',
      'Spring Security & OAuth2',
      'Configuration & Actuator',
    ],
    questionCount: 100,
  },
  {
    id: 'jpa-database',
    index: '06',
    title: 'JPA, Hibernate & SQL Databases',
    shortTitle: 'JPA & SQL Databases',
    summary:
      'Persistence context, entity lifecycle, N+1 prevention, fetching strategies, @Transactional propagation & isolation, optimistic/pessimistic locking, B-Tree indexing, MVCC, and HikariCP.',
    subtopics: [
      'Hibernate & Persistence Context',
      'Fetching & N+1 Optimization',
      'Transactions & Locking',
      'SQL Indexing & Query Plans',
      'ACID & MVCC Internals',
      'Connection Pooling & Scaling',
    ],
    questionCount: 100,
  },
  {
    id: 'microservices',
    index: '07',
    title: 'Microservices, REST & Event-Driven',
    shortTitle: 'Microservices & Kafka',
    summary:
      'REST idempotency, API gateways, Resilience4j circuit breakers & bulkheads, Saga & Outbox patterns, Apache Kafka partitions/offsets/rebalancing, Redis caching, and gRPC.',
    subtopics: [
      'REST API & Idempotency',
      'Resilience & Fault Tolerance',
      'Apache Kafka Internals',
      'Distributed Data & Sagas',
      'Caching & Redis Patterns',
      'Service Mesh & Observability',
    ],
    questionCount: 100,
  },
  {
    id: 'system-design',
    index: '08',
    title: 'System Design, Testing & Production JVM',
    shortTitle: 'System Design & Prod',
    summary:
      'CAP theorem, consistent hashing, distributed rate limiters, JUnit 5 & Testcontainers, container-aware JVM memory flags, heap/thread dump diagnostics, JFR profiling, and CI/CD.',
    subtopics: [
      'Distributed Systems Theory',
      'High-Scale Architecture',
      'Testing & Testcontainers',
      'JVM Profiling & Diagnostics',
      'Containers & Cloud Native',
      'Security & Production Ops',
    ],
    questionCount: 100,
  },
];
