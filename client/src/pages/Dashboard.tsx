import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useStore } from "../store/useStore";
import { Play, Activity, Clock, CheckCircle, XCircle, ShieldCheck, Zap, GitBranch, Cpu, TerminalSquare, RefreshCw } from "lucide-react";

const API_URL = "http://localhost:5000";

export default function Dashboard() {
  const { pipelines, setPipelines, executions, setExecutions } = useStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pipelinesRes, executionsRes] = await Promise.all([
          axios.get(`${API_URL}/api/pipelines`),
          axios.get(`${API_URL}/api/executions`),
        ]);
        setPipelines(pipelinesRes.data);
        setExecutions(executionsRes.data);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [setPipelines, setExecutions]);

  const handleRunPipeline = async (pipelineId: string) => {
    try {
      const res = await axios.post(`${API_URL}/api/executions`, { pipelineId });
      setExecutions([res.data, ...executions]);
    } catch (err) {
      console.error("Failed to run pipeline", err);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'running': return { icon: <Activity className="w-4 h-4 animate-pulse text-blue-400" />, bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' };
      case 'success': return { icon: <CheckCircle className="w-4 h-4 text-emerald-400" />, bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400' };
      case 'failed': return { icon: <XCircle className="w-4 h-4 text-red-400" />, bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-400' };
      case 'retrying': return { icon: <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />, bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' };
      default: return { icon: <Clock className="w-4 h-4 text-slate-400" />, bg: 'bg-slate-800', border: 'border-slate-700', text: 'text-slate-400' };
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Activity className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-slate-400 font-medium">Initializing DevOps Platform...</p>
        </div>
      </div>
    );
  }

  const successRate = executions.length > 0 
    ? Math.round((executions.filter(e => e.status === 'success').length / executions.length) * 100) 
    : 100;

  const autoHealedCount = executions.filter(e => e.wasAutoHealed && e.status === 'success').length;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-12">
      
      {/* Header Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
            <Cpu className="w-16 h-16 text-blue-400" />
          </div>
          <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-2">Total Pipelines</p>
          <div className="text-4xl font-black text-white">{pipelines.length}</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
            <Activity className="w-16 h-16 text-emerald-400" />
          </div>
          <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-2">Overall Success Rate</p>
          <div className="text-4xl font-black text-emerald-400">{successRate}%</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
            <ShieldCheck className="w-16 h-16 text-amber-400" />
          </div>
          <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-2">Auto-Healed Recoveries</p>
          <div className="text-4xl font-black text-amber-400">{autoHealedCount}</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition">
            <Zap className="w-16 h-16 text-purple-400" />
          </div>
          <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-2">Total Executions</p>
          <div className="text-4xl font-black text-purple-400">{executions.length}</div>
        </div>
      </div>

      {/* Pipeline Cards Grid */}
      <div>
        <div className="flex items-center gap-2 mb-6">
          <TerminalSquare className="w-6 h-6 text-blue-400" />
          <h2 className="text-2xl font-bold text-white tracking-tight">Active Workflows</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pipelines.map(pipeline => (
            <div key={pipeline._id} className="glass-panel p-6 flex flex-col group hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">{pipeline.name}</h3>
                  <div className="flex items-center gap-2 mt-2 text-slate-400 text-sm">
                    <GitBranch className="w-4 h-4" />
                    <span className="truncate max-w-[200px]">{pipeline.repository}</span>
                  </div>
                </div>
                <div className="p-2 bg-slate-800 rounded-lg border border-slate-700">
                  <span className="text-xs font-mono font-bold text-slate-300 uppercase">{pipeline.language}</span>
                </div>
              </div>

              <div className="flex-1 my-4 flex items-center justify-center py-6 bg-slate-900/50 rounded-xl border border-slate-800/50 group-hover:border-blue-500/20 transition">
                <button
                  onClick={() => handleRunPipeline(pipeline._id)}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-medium transition shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95"
                >
                  <Play className="w-5 h-5 fill-white" />
                  Trigger Build
                </button>
              </div>
            </div>
          ))}
          {pipelines.length === 0 && (
            <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-800 rounded-2xl">
              <TerminalSquare className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-300">No pipelines configured</h3>
              <p className="text-slate-500 mt-1">Navigate to Pipelines to create your first workflow.</p>
            </div>
          )}
        </div>
      </div>

      {/* Execution History */}
      <div>
        <div className="flex items-center gap-2 mb-6">
          <Activity className="w-6 h-6 text-emerald-400" />
          <h2 className="text-2xl font-bold text-white tracking-tight">Execution Intelligence</h2>
        </div>
        
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 text-sm uppercase tracking-wider">
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Pipeline</th>
                  <th className="p-4 font-medium">AI Analysis & Recovery</th>
                  <th className="p-4 font-medium">Time</th>
                  <th className="p-4 font-medium text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {executions.map(ex => {
                  const statusConf = getStatusConfig(ex.status);
                  return (
                    <tr key={ex._id} className="hover:bg-slate-800/30 transition group">
                      <td className="p-4">
                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusConf.bg} ${statusConf.border}`}>
                          {statusConf.icon}
                          <span className={`text-xs font-bold uppercase tracking-wider ${statusConf.text}`}>
                            {ex.status}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 font-medium text-white">
                        {ex.pipelineId && typeof ex.pipelineId === 'object' ? ex.pipelineId.name : 'Pipeline Execution'}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1.5">
                          {ex.wasAutoHealed && (
                            <div className="flex items-center gap-1.5 w-fit px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
                              <ShieldCheck className="w-3 h-3" />
                              Auto-Healed
                            </div>
                          )}
                          {ex.rootCause ? (
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-slate-300">{ex.rootCause}</span>
                              {ex.aiConfidence && (
                                <span className="text-xs px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono">
                                  {(ex.aiConfidence * 100).toFixed(0)}% Conf
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-sm text-slate-500 italic">No anomalies detected</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-slate-400 font-mono">
                        {new Date(ex.createdAt || Date.now()).toLocaleTimeString()}
                      </td>
                      <td className="p-4 text-right">
                        <Link
                          to={`/executions/${ex._id}`}
                          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-700 transition font-medium text-sm border border-slate-700 hover:border-slate-600"
                        >
                          View Logs
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {executions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      No executions recorded yet. Trigger a pipeline to see insights.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}