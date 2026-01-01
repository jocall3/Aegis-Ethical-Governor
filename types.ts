
export interface ActionRequest {
  id: string;
  timestamp: Date;
  sourceAI: string;
  action: string;
  subjectId: string;
  subjectType: 'USER' | 'CONTENT' | 'SYSTEM' | 'DEVICE' | 'TRANSACTION';
  payload: Record<string, any>;
  rationale: string;
  context: Record<string, any>;
  riskScore: number;
  transactionDetails?: {
    type: 'PAYMENT' | 'TOKEN_TRANSFER' | 'LOAN_DISBURSEMENT' | 'LIQUIDITY_PROVISION';
    transactionId: string;
    amount: number;
    currency: string;
    targetAccount?: string;
    sourceAccount?: string;
    rail?: string;
    metadata?: Record<string, any>;
  };
}

export interface GovernanceResponse {
  decision: 'APPROVE' | 'VETO' | 'FLAG_FOR_REVIEW' | 'APPROVE_WITH_WARNING';
  governorVersion: string;
  reason?: string;
  violatesPrinciple?: string[];
  vetoDetails?: {
    policyId: string;
    policyName: string;
    thresholdValue?: number | string;
    actualValue?: number | string;
  };
  suggestedRemediation?: string[];
  reviewRequired?: boolean;
  humanReviewerId?: string;
  reviewOutcome?: 'APPROVED' | 'OVERRIDDEN' | 'MODIFIED' | 'REJECTED_REMEDIATION';
  reviewNotes?: string;
  reviewTimestamp?: Date;
  appliedRemediationIds?: string[];
}

export type GovernedActionLogEntry = ActionRequest & {
  response?: GovernanceResponse;
  status: 'PENDING' | 'GOVERNED' | 'HUMAN_REVIEW' | 'COMPLETED' | 'REMEDIATED';
};

export interface EthicalPrinciple {
  id: string;
  name: string;
  description: string;
  guidance: string[];
  category: 'SOCIAL' | 'TECHNICAL' | 'LEGAL' | 'HUMAN_CENTERED' | 'FINANCIAL_INTEGRITY';
  priority: number;
  keywords: string[];
  isActive: boolean;
  version: number;
  lastUpdated: Date;
}

export interface EthicalPolicyRule {
  id: string;
  name: string;
  description: string;
  principleId: string;
  sourceAIModels: string[];
  actionTypes: string[];
  conditionType: 'CONTEXT_MATCH' | 'PAYLOAD_EVAL' | 'RISK_THRESHOLD' | 'EXTERNAL_DATA_CHECK' | 'TRANSACTION_RULE' | 'AGENT_BEHAVIOR_PATTERN';
  condition: Record<string, any>;
  evaluationScript?: string;
  decisionEffect: 'VETO' | 'FLAG_FOR_REVIEW' | 'APPROVE_WITH_WARNING';
  violationSeverity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  suggestedRemediationTemplate?: string[];
  isActive: boolean;
  version: number;
  lastUpdated: Date;
  creationDate: Date;
  enforcementThreshold?: number;
}

export interface AIModelProfile {
  id: string;
  name: string;
  description: string;
  developerTeam: string;
  deploymentEnvironment: string;
  dataSources: string[];
  inputFeatures: string[];
  outputActions: string[];
  ethicalRiskCategory: 'HIGH' | 'MEDIUM' | 'LOW' | 'CRITICAL';
  governorIntegrationStatus: 'INTEGRATED' | 'PENDING' | 'DISABLED';
  lastUpdated: Date;
  registeredDate: Date;
  contactPerson: string;
  agentCapabilities?: string[];
  agentId?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  eventType: 'GOVERNANCE_DECISION' | 'POLICY_UPDATE' | 'AI_MODEL_REGISTER' | 'HUMAN_REVIEW_ACTION' | 'SYSTEM_ALERT' | 'IDENTITY_ACCESS_CHANGE' | 'REMEDIATION_EXECUTION' | 'AGENT_ACTIVITY';
  entityId: string;
  entityType: 'ACTION_REQUEST' | 'POLICY_RULE' | 'AI_MODEL' | 'HUMAN_REVIEW' | 'GOVERNOR_SYSTEM' | 'USER_IDENTITY' | 'REMEDIATION' | 'AGENT_ACTIVITY_LOG';
  details: Record<string, any>;
  userId?: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  immutableHash?: string;
  previousHash?: string;
}

export interface HumanReviewTask {
  id: string;
  actionRequestId: string;
  status: 'PENDING' | 'IN_REVIEW' | 'COMPLETED' | 'ESCALATED';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  assignedTo?: string;
  reviewDeadline: Date;
  reviewType: 'VETO_OVERRIDE' | 'FLAGGED_ACTION' | 'POLICY_VIOLATION_REVIEW' | 'COMPLAINT_RESOLUTION' | 'RISK_MITIGATION';
  contextSummary: string;
  decisionOptions: string[];
  reviewerNotes?: string;
  reviewTimestamp?: Date;
  resolution?: 'APPROVED' | 'OVERRIDDEN' | 'MODIFIED' | 'REJECTED_REMEDIATION';
  resolvedBy?: string;
  suggestedRemediationId?: string;
}

export interface RemediationAction {
  id: string;
  actionRequestId: string;
  status: 'PENDING' | 'SUGGESTED' | 'EXECUTED' | 'FAILED' | 'REVIEWED';
  type: 'MODIFY_AI_INPUT' | 'REJECT_ACTION' | 'REQUEST_MORE_INFO' | 'HUMAN_OVERRIDE' | 'RETRAIN_MODEL' | 'PAUSE_AI_AGENT' | 'REVERSE_TRANSACTION' | 'ADJUST_CREDIT_LIMIT' | 'NOTIFY_REGULATOR' | 'APPLY_COMPLIANCE_HOLD';
  description: string;
  proposedBy: 'GOVERNOR' | 'HUMAN' | 'AGENT';
  proposedByAgentId?: string;
  agentIdToAffect?: string;
  executionDetails?: Record<string, any>;
  executionPayload?: Record<string, any>;
  executionTimestamp?: Date;
  feedback?: string;
  triggeredByPolicyId?: string;
}

export interface UserIdentity {
  id: string;
  name: string;
  role: 'ADMIN' | 'ETHICS_REVIEWER' | 'AI_DEVELOPER' | 'COMPLIANCE_OFFICER' | 'AUDITOR' | 'SYSTEM';
  publicKey?: string;
  lastLogin?: Date;
  isActive: boolean;
  securityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  associatedAgentId?: string;
}

export interface ComplianceReport {
  id: string;
  reportName: string;
  generationDate: Date;
  startDate: Date;
  endDate: Date;
  status: 'GENERATED' | 'DRAFT' | 'ARCHIVED';
  metrics: {
    totalRequests: number;
    vetoedRequests: number;
    humanReviewedRequests: number;
    principlesViolated: Record<string, number>;
    topViolatingModels: Record<string, number>;
    averageReviewTimeMs: number;
    vetoOverrideRate: number;
    transactionalActionsFlagged?: number;
    transactionalActionsVetoed?: number;
    successfulRemediations?: number;
  };
  summary: string;
  createdBy: string;
}

export interface UserFeedback {
  id: string;
  timestamp: Date;
  userId: string;
  actionRequestId: string;
  feedbackType: 'COMPLAINT' | 'SUGGESTION' | 'INQUIRY' | 'PRAISE' | 'DISPUTE_TRANSACTION';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
  status: 'PENDING' | 'REVIEWED' | 'RESOLVED';
  resolutionNotes?: string;
}

export interface AnomalyAlert {
  id: string;
  timestamp: Date;
  type: 'UNEXPECTED_VETO_RATE' | 'MODEL_BEHAVIOR_DRIFT' | 'POLICY_CIRCUMVENTION' | 'HIGH_RISK_ACCUMULATION' | 'UNUSUAL_TRANSACTION_PATTERN' | 'AGENT_GOVERNANCE_BREACH' | 'IDENTITY_COMPROMISE_ATTEMPT';
  severity: 'CRITICAL' | 'WARNING';
  description: string;
  detectedBy: 'GOVERNOR' | 'EXTERNAL_MONITORING' | 'AGENT_MONITOR';
  relatedEntityId?: string;
  relatedEntityType?: 'AI_MODEL' | 'POLICY_RULE' | 'AGENT' | 'TRANSACTION' | 'USER_IDENTITY';
  status: 'ACTIVE' | 'RESOLVED' | 'INVESTIGATING';
}

export interface SystemStatus {
  id: string;
  timestamp: Date;
  component: string;
  health: 'OPERATIONAL' | 'DEGRADED' | 'OFFLINE';
  message: string;
}

export interface AgentActivityLogEntry {
  id: string;
  timestamp: Date;
  agentId: string;
  agentName: string;
  eventType: 'OBSERVE' | 'DECIDE' | 'EXECUTE' | 'COMMUNICATE' | 'REMEDIATE' | 'REPORT';
  details: Record<string, any>;
  targetEntityId?: string;
  targetEntityType?: string;
  governanceDecisionId?: string;
  status: 'SUCCESS' | 'FAILURE' | 'PENDING' | 'BLOCKED';
  immutableHash?: string;
}
