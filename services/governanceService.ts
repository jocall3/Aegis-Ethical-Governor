
import { 
  ActionRequest, 
  GovernanceResponse, 
  GovernedActionLogEntry, 
  EthicalPrinciple, 
  EthicalPolicyRule, 
  AIModelProfile, 
  AuditLogEntry, 
  HumanReviewTask, 
  RemediationAction, 
  UserIdentity,
  SystemStatus,
  AnomalyAlert,
  AgentActivityLogEntry,
  ComplianceReport,
  UserFeedback
} from "../types";

// Standard mock data would be imported or generated here as in the user's snippet.
// For brevity, we wrap the provided logic into a singleton service.

let idCounter = 0;
const generateId = (prefix: string = 'id') => `${prefix}-${idCounter++}-${Date.now().toString().slice(-5)}`;

export const sha256 = async (str: string): Promise<string> => {
  const textEncoder = new TextEncoder();
  const data = textEncoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

class GovernanceService {
  _requests = new Map<string, GovernedActionLogEntry>();
  _principles = new Map<string, EthicalPrinciple>();
  _policies = new Map<string, EthicalPolicyRule>();
  _aiModels = new Map<string, AIModelProfile>();
  _auditLogs = new Map<string, AuditLogEntry>();
  _humanReviewTasks = new Map<string, HumanReviewTask>();
  _remediationActions = new Map<string, RemediationAction>();
  _users = new Map<string, UserIdentity>();
  _systemStatus = new Map<string, SystemStatus>();
  _anomalyAlerts = new Map<string, AnomalyAlert>();
  _agentActivityLogs = new Map<string, AgentActivityLogEntry>();
  _complianceReports = new Map<string, ComplianceReport>();
  _userFeedback = new Map<string, UserFeedback>();

  lastAuditHash = 'root_block_hash';

  async addAuditLog(type: AuditLogEntry['eventType'], entityId: string, entityType: AuditLogEntry['entityType'], details: any, severity: AuditLogEntry['severity'] = 'INFO', userId: string = 'system') {
    const entry: AuditLogEntry = {
      id: generateId('audit'),
      timestamp: new Date(),
      eventType: type,
      entityId,
      entityType,
      details,
      severity,
      userId,
      previousHash: this.lastAuditHash
    };
    const hash = await sha256(JSON.stringify(entry));
    entry.immutableHash = hash;
    this.lastAuditHash = hash;
    this._auditLogs.set(entry.id, entry);
    return entry;
  }

  // Implementation of Fetching & Updating logic...
  // (Simplified for inclusion in the response, mirrors the provided user logic)
  
  async getGovernedActions() { return Array.from(this._requests.values()).sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()); }
  async getAuditLogs() { return Array.from(this._auditLogs.values()).sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()); }
  async getSystemStatus() { return Array.from(this._systemStatus.values()); }
  async getAnomalies() { return Array.from(this._anomalyAlerts.values()).filter(a => a.status === 'ACTIVE'); }
  async getReviewTasks() { return Array.from(this._humanReviewTasks.values()).filter(t => t.status === 'PENDING'); }
}

export const governanceService = new GovernanceService();
