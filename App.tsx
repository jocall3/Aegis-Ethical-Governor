
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Layout } from './components/Layout';
import { Card, Badge, Button } from './components/UI';
import { GovernedActionLogEntry, AnomalyAlert, HumanReviewTask, SystemStatus, AuditLogEntry } from './types';
import { governanceService } from './services/governanceService';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [actions, setActions] = useState<GovernedActionLogEntry[]>([]);
  const [anomalies, setAnomalies] = useState<AnomalyAlert[]>([]);
  const [tasks, setTasks] = useState<HumanReviewTask[]>([]);
  const [health, setHealth] = useState<SystemStatus[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Gemini opinion storage
  const [opinion, setOpinion] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const fetchData = useCallback(async () => {
    // Initial data load simulation
    await governanceService.addAuditLog('SYSTEM_ALERT', 'gov-sys', 'GOVERNOR_SYSTEM', { msg: 'Admin session started' });
    
    // Fetching from service
    const [act, anom, tsk, hlth, lgs] = await Promise.all([
      governanceService.getGovernedActions(),
      governanceService.getAnomalies(),
      governanceService.getReviewTasks(),
      governanceService.getSystemStatus(),
      governanceService.getAuditLogs()
    ]);

    setActions(act);
    setAnomalies(anom);
    setTasks(tsk);
    setHealth(hlth);
    setLogs(lgs);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    // Simulate real-time updates
    const timer = setInterval(fetchData, 10000);
    return () => clearInterval(timer);
  }, [fetchData]);

  const handleAnalyzeWithGemini = async (action: GovernedActionLogEntry) => {
    if (!action.response) return;
    setAnalyzing(true);
    const result = await geminiService.getEthicalOpinion(action, action.response);
    setOpinion(result || "Analysis failed.");
    setAnalyzing(false);
  };

  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: '⚡' },
    { id: 'actions', label: 'Action Stream', icon: '📡' },
    { id: 'policies', label: 'Ethics Policies', icon: '📜' },
    { id: 'review', label: 'Review Queue', icon: '⚖️', count: tasks.length },
    { id: 'audit', label: 'Audit Chain', icon: '🔗' },
    { id: 'anomalies', label: 'Risk Alerts', icon: '🚨', count: anomalies.length },
    { id: 'settings', label: 'Node Config', icon: '⚙️' },
  ];

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} navItems={navItems}>
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Feed */}
          <div className="xl:col-span-2 space-y-6">
            <Card title="Live Decision Engine" subtitle="Real-time AI action stream & governance outcomes">
              <div className="overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] text-slate-500 border-b border-slate-800 uppercase tracking-widest font-bold">
                      <th className="pb-3 font-semibold">Timestamp</th>
                      <th className="pb-3 font-semibold">Model</th>
                      <th className="pb-3 font-semibold">Action</th>
                      <th className="pb-3 font-semibold">Outcome</th>
                      <th className="pb-3 font-semibold text-right">Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {actions.slice(0, 8).map(action => (
                      <tr key={action.id} className="group hover:bg-slate-800/20 transition-colors">
                        <td className="py-4 text-[10px] font-mono text-slate-500">
                          {new Date(action.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-4 font-semibold text-xs text-slate-300">
                          {action.sourceAI}
                        </td>
                        <td className="py-4 text-xs text-slate-400">
                          {action.action}
                        </td>
                        <td className="py-4">
                          <Badge variant={
                            action.response?.decision === 'APPROVE' ? 'success' :
                            action.response?.decision === 'VETO' ? 'danger' : 'warning'
                          }>
                            {action.response?.decision}
                          </Badge>
                        </td>
                        <td className="py-4 text-right">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded ${
                            action.riskScore > 75 ? 'text-rose-400 bg-rose-500/10' : 'text-emerald-400 bg-emerald-500/10'
                          }`}>
                            {action.riskScore}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Pending Human Reviews" subtitle="High-stakes decisions awaiting sign-off">
                <div className="space-y-4">
                  {tasks.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-4">All clear. No pending reviews.</p>
                  ) : (
                    tasks.map(task => (
                      <div key={task.id} className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/50 flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-white">{task.reviewType}</h4>
                          <Badge variant={task.priority === 'CRITICAL' ? 'danger' : 'warning'}>{task.priority}</Badge>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">{task.contextSummary}</p>
                        <Button onClick={() => setActiveTab('review')} variant="secondary" className="w-full text-[10px] py-1">Examine Case</Button>
                      </div>
                    ))
                  )}
                </div>
              </Card>
              
              <Card title="Agent Activity Log" subtitle="Cryptographically chained operations">
                 <div className="space-y-4">
                    {actions.slice(0, 4).map(action => (
                      <div key={action.id + '-log'} className="flex gap-4 items-start relative group">
                        <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                        <div className="flex-1">
                          <p className="text-[10px] font-mono text-slate-500">{new Date(action.timestamp).toISOString()}</p>
                          <p className="text-xs text-slate-300 font-medium">Executing {action.action} for {action.subjectId}</p>
                          <p className="text-[9px] font-mono text-indigo-400/50 mt-1 overflow-hidden whitespace-nowrap text-ellipsis">
                            HASH: 0x{action.id.substring(0, 16)}...
                          </p>
                        </div>
                      </div>
                    ))}
                 </div>
              </Card>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <Card title="Infrastructure Health">
              <div className="space-y-4">
                {health.map(comp => (
                  <div key={comp.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">{comp.component}</p>
                      <p className="text-[10px] text-slate-500">{comp.message}</p>
                    </div>
                    <Badge variant={comp.health === 'OPERATIONAL' ? 'success' : 'danger'}>{comp.health}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Active Risk Alerts" className="border-rose-500/20 bg-rose-500/5">
               <div className="space-y-4">
                {anomalies.map(alert => (
                  <div key={alert.id} className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-rose-400">🚨</span>
                      <h4 className="text-[10px] font-bold text-rose-300 uppercase tracking-tight">{alert.type}</h4>
                    </div>
                    <p className="text-[10px] text-rose-100/70">{alert.description}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Ethical Rationale Analysis" subtitle="Powered by Gemini Reasoning Engine">
               <div className="space-y-4">
                  {actions.length > 0 && !opinion && (
                    <div className="text-center py-4">
                      <p className="text-[10px] text-slate-500 mb-3">Select a recent decision to generate a deep ethical analysis.</p>
                      <Button 
                        onClick={() => handleAnalyzeWithGemini(actions[0])} 
                        variant="primary" 
                        className="w-full"
                        disabled={analyzing}
                      >
                        {analyzing ? 'Analyzing Decision Chain...' : 'Analyze Latest Veto'}
                      </Button>
                    </div>
                  )}
                  {opinion && (
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-indigo-500/20 shadow-inner">
                      <p className="text-[10px] text-indigo-400 font-bold uppercase mb-2">Gemini Analysis v3.0</p>
                      <div className="text-[11px] text-slate-300 leading-relaxed space-y-2 prose prose-invert italic">
                        {opinion}
                      </div>
                      <Button onClick={() => setOpinion(null)} variant="secondary" className="mt-4 w-full py-1 text-[10px]">Clear Opinion</Button>
                    </div>
                  )}
               </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <Card title="Cryptographic Audit Trail" subtitle="Immutable ledger of all governance events">
          <div className="space-y-4">
            {logs.map(log => (
              <div key={log.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl group hover:border-indigo-500/30 transition-all">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <Badge variant={log.severity === 'CRITICAL' ? 'danger' : 'info'}>{log.severity}</Badge>
                    <span className="text-[10px] text-slate-500 font-mono">{log.id}</span>
                  </div>
                  <span className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
                <h4 className="text-xs font-bold text-white mb-1">{log.eventType}</h4>
                <p className="text-[11px] text-slate-400 mb-3">{JSON.stringify(log.details)}</p>
                <div className="flex items-center justify-between border-t border-slate-800 pt-3 mt-3">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-4 bg-indigo-500/30 rounded-full"></div>
                    <span className="text-[9px] font-mono text-indigo-400/70">IMMUTABLE_HASH: {log.immutableHash?.substring(0, 32)}...</span>
                  </div>
                  <span className="text-[9px] text-slate-600">PREV_LINK: {log.previousHash?.substring(0, 8)}...</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Placeholder content for other tabs */}
      {['actions', 'policies', 'review', 'anomalies', 'settings'].includes(activeTab) && (
        <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
          <div className="text-6xl mb-6">🛠️</div>
          <h3 className="text-xl font-bold text-white">Advanced Interface Under Simulation</h3>
          <p className="text-slate-500 max-w-md mt-2">
            This module of the Aegis Ethical Governor is currently processing background simulations. 
            Real-time data visualization is restricted to the Command Center in this development iteration.
          </p>
        </div>
      )}
    </Layout>
  );
};

export default App;
