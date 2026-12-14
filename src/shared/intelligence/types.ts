import type {
  AssignedWorkItem,
  DataMode,
  DevelopmentArtifact,
  EvidenceReference,
  EvidenceSourceType,
  GraphQueryTrace,
  RelationshipKind,
  WorkItemContext,
} from '../schemas';

export type RiskRuleId =
  | 'DIRECT_BLOCKED_BY'
  | 'DOWNSTREAM_BLAST_RADIUS'
  | 'UNASSIGNED_BLOCKER'
  | 'STALE_BLOCKER'
  | 'OVERDUE_WORK'
  | 'PR_WAITING_REVIEW'
  | 'MISSING_DEPENDENCY_CONTEXT'
  | 'INCOMPLETE_GRAPH_COVERAGE';

export type RiskSeverity = 'critical' | 'high' | 'medium' | 'low' | 'unknown';

export type SignalAvailability = 'available' | 'partial' | 'unavailable';

export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'unavailable';

export type CoverageStatus = 'complete' | 'partial' | 'permission_denied' | 'failed' | 'unscanned';

export type ConfidenceDegradationReason =
  | 'UNSCANNED_CONTEXT'
  | 'PERMISSION_DENIED'
  | 'QUERY_FAILED'
  | 'PARTIAL_PAGINATION'
  | 'TRAVERSAL_TRUNCATED'
  | 'MISSING_REQUIRED_METADATA'
  | 'EMPTY_UNVERIFIED_COVERAGE'
  | 'INCOMPLETE_PROVENANCE';

export interface RegisteredEvidence {
  id: string;
  reference: EvidenceReference;
}

export interface EvidenceRegistry {
  byId: Record<string, RegisteredEvidence>;
  order: string[];
}

export interface EvidenceValidationResult {
  valid: boolean;
  missingIds: string[];
  malformedIds: string[];
  resolved: RegisteredEvidence[];
}

export interface ProvenanceSummary {
  origins: EvidenceSourceType[];
  synthetic: boolean;
  replay: boolean;
  live: boolean;
  mixed: boolean;
}

export interface ConfidenceAssessment {
  level: ConfidenceLevel;
  coverageStatus: CoverageStatus;
  reasons: string[];
  degradedBy: ConfidenceDegradationReason[];
}

export interface DependencyEdge {
  fromId: string;
  toId: string;
  kind: Extract<RelationshipKind, 'BLOCKED_BY' | 'BLOCKS'>;
  evidenceIds: string[];
}

export interface HierarchyEdge {
  fromId: string;
  toId: string;
  kind: Extract<RelationshipKind, 'PARENT' | 'CHILD'>;
  evidenceIds: string[];
}

export interface DependencyGraph {
  nodesById: Record<string, AssignedWorkItem>;
  /** Blocker -> Blocked adjacency (only BLOCKS / BLOCKED_BY). */
  downstreamByBlocker: Record<string, string[]>;
  /** Blocked -> Blocker adjacency (only BLOCKS / BLOCKED_BY). */
  upstreamByBlocked: Record<string, string[]>;
  /** Canonical edge evidence keyed by `${blockerId}->${blockedId}`. */
  dependencyEdgesByPair: Record<string, DependencyEdge[]>;
  /** Separate hierarchy adjacency (PARENT / CHILD) — never treated as blockers. */
  parentsByChild: Record<string, string[]>;
  childrenByParent: Record<string, string[]>;
  hierarchyEdges: HierarchyEdge[];
  artifactsByItemId: Record<string, DevelopmentArtifact[]>;
}

export interface DependencyTraversalOptions {
  maxDepth?: number;
  maxNodes?: number;
}

export interface TraversedHopNode {
  itemId: string;
  item: AssignedWorkItem;
  hop: number;
  path: string[];
  edgeEvidenceIds: string[];
}

export interface DependencyPath {
  nodes: string[];
  evidenceIds: string[];
}

export interface CycleDetection {
  fromId: string;
  toId: string;
  path: string[];
  evidenceIds: string[];
}

export interface SharedBlockerInfo {
  blockerId: string;
  blocker: AssignedWorkItem;
  downstreamItemIds: string[];
  downstreamCount: number;
  evidenceIds: string[];
}

export type TruncationReason = 'DEPTH_LIMIT_REACHED' | 'NODE_LIMIT_REACHED';

export interface DependencyTraversalResult {
  rootId: string;
  rootItem: AssignedWorkItem | null;
  upstreamBlockers: TraversedHopNode[];
  downstreamImpacted: TraversedHopNode[];
  upstreamPaths: DependencyPath[];
  downstreamPaths: DependencyPath[];
  /** Strictly non-blocking hierarchy context kept separate from dependency paths. */
  hierarchyContext: {
    parentIds: string[];
    childIds: string[];
    evidenceIds: string[];
  };
  sharedBlockers: SharedBlockerInfo[];
  cyclesDetected: CycleDetection[];
  truncated: boolean;
  truncationReasons: TruncationReason[];
  evidenceIds: string[];
}

export interface RiskAssessmentConfig {
  referenceNowIso: string;
  staleBlockerThresholdDays?: number;
  maxDepth?: number;
  maxNodes?: number;
}

export interface RiskSignal {
  ruleId: RiskRuleId;
  title: string;
  severity: RiskSeverity;
  availability: SignalAvailability;
  explanation: string;
  detectionRule: string;
  affectedItemIds: string[];
  evidenceIds: string[];
  confidence: ConfidenceAssessment;
  provenance: ProvenanceSummary;
}

export interface ItemRiskAssessment {
  itemId: string;
  itemKey: string | null;
  summary: string;
  overallSeverity: RiskSeverity;
  coverageStatus: CoverageStatus;
  signals: RiskSignal[];
  directBlockerIds: string[];
  downstreamCount: number;
  unassignedBlockerIds: string[];
  confidence: ConfidenceAssessment;
  provenance: ProvenanceSummary;
  evidenceIds: string[];
  uncertaintyNotes: string[];
}

export interface ScenarioInput {
  blockerId: string;
  delayDays: number;
  assumeSerialPropagation?: boolean;
  referenceNowIso: string;
  graph: DependencyGraph;
  registry: EvidenceRegistry;
  traces?: GraphQueryTrace[];
  maxDepth?: number;
  maxNodes?: number;
}

export interface ScenarioAffectedItem {
  itemId: string;
  key: string | null;
  summary: string;
  status: string | null;
  dueDate: string | null;
  hopDepth: number;
  path: string[];
  evidenceIds: string[];
}

export interface ScenarioResult {
  valid: boolean;
  status: 'simulated' | 'invalid_input' | 'blocker_not_found' | 'no_downstream_dependencies';
  blockerId: string;
  selectedBlocker: AssignedWorkItem | null;
  delayDays: number;
  assumeSerialPropagation: boolean;
  referenceNowIso: string;
  reachableDownstream: ScenarioAffectedItem[];
  dependencyPaths: DependencyPath[];
  maxHopDepth: number;
  /** Always null unless explicit task durations and schedules exist in input. */
  projectedReleaseDate: null;
  assumptions: string[];
  limitations: string[];
  cyclesDetected: CycleDetection[];
  truncated: boolean;
  evidenceIds: string[];
  confidence: ConfidenceAssessment;
  provenance: ProvenanceSummary;
}

export type RecoveryActionCategory =
  | 'RESOLVE_CENTRAL_BLOCKER'
  | 'REVIEW_BLOCKING_PR'
  | 'REASSIGN_UNOWNED_BLOCKER'
  | 'REQUEST_MISSING_DECISION'
  | 'RECHECK_DOWNSTREAM_WORK';

export type RecoveryPriority = 'P0' | 'P1' | 'P2';

export interface RecoveryAction {
  id: string;
  rank: number;
  priority: RecoveryPriority;
  category: RecoveryActionCategory;
  action: string;
  reason: string;
  affectedItemIds: string[];
  evidenceIds: string[];
  confidence: ConfidenceAssessment;
  assumptions: string[];
  readOnly: true;
}

export interface RecoveryPlan {
  targetId: string;
  generatedReferenceIso: string;
  readOnly: true;
  actions: RecoveryAction[];
  evidenceIds: string[];
  confidence: ConfidenceAssessment;
  provenance: ProvenanceSummary;
}

export interface WorkspaceSnapshotInput {
  assignedWorkItems: AssignedWorkItem[];
  contexts: WorkItemContext[];
  traces?: GraphQueryTrace[];
  modesObserved?: DataMode[];
  config: RiskAssessmentConfig;
}

export interface WorkspaceBlockerSummary {
  blockerId: string;
  key: string | null;
  summary: string;
  downstreamCount: number;
  downstreamItemIds: string[];
  assigneeKnown: boolean;
  unassigned: boolean;
  evidenceIds: string[];
}

export interface WorkspaceRiskSnapshot {
  referenceNowIso: string;
  assessmentsByIssue: Record<string, ItemRiskAssessment>;
  centralBlockers: WorkspaceBlockerSummary[];
  downstreamCounts: Record<string, number>;
  unassignedBlockerIds: string[];
  coverage: {
    totalAssigned: number;
    scanned: number;
    unscanned: number;
    partial: number;
    permissionDenied: number;
    failed: number;
  };
  incompleteReasons: string[];
  evidenceRegistry: EvidenceRegistry;
  provenance: ProvenanceSummary;
}
