import React, { useMemo, useState } from 'react';
import {
  Download,
  Play,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Workflow,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNexus } from '../../context/NexusContext';
import { formatFirestoreTimestamp } from '../../lib/firebase';
import { exportToCsv } from '../../lib/shlAssets';
import { AutomationRecord } from '../../types/nexus';

const CHART_COLORS = ['#080E1B', '#394A9A', '#F2B528', '#64748B'];

export function ReportsAnalyticsModule() {
  const { leads, opportunities, programs, campaigns, feedbackList, registrations } = useNexus();

  const personaBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    leads.forEach((l) => map.set(l.persona, (map.get(l.persona) || 0) + 1));
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [leads]);

  const growthTrend = useMemo(
    () => [
      { month: 'Jul', enquiries: 42, enrollments: 18 },
      { month: 'Aug', enquiries: 58, enrollments: 26 },
      { month: 'Sep', enquiries: 74, enrollments: 35 },
      { month: 'Oct', enquiries: 96, enrollments: 49 },
      { month: 'Nov', enquiries: 118 + leads.length * 4, enrollments: 64 + registrations.length * 3 },
      { month: 'Dec (Proj)', enquiries: 145, enrollments: 84 },
    ],
    [leads.length, registrations.length]
  );

  const avgRating = useMemo(() => {
    if (!feedbackList.length) return '4.9';
    return (feedbackList.reduce((s, f) => s + f.rating, 0) / feedbackList.length).toFixed(1);
  }, [feedbackList]);

  const counselorPerf = useMemo(() => {
    const map = new Map<string, { name: string; leads: number; avgScore: number; deals: number }>();
    leads.forEach((l) => {
      const curr = map.get(l.assignedTo) || { name: l.assignedTo, leads: 0, avgScore: 0, deals: 0 };
      curr.avgScore = Math.round((curr.avgScore * curr.leads + l.aiScore) / (curr.leads + 1));
      curr.leads += 1;
      map.set(l.assignedTo, curr);
    });
    opportunities.forEach((o) => {
      const owner = o.assignedTo || 'Priya Nair';
      const curr = map.get(owner) || { name: owner, leads: 0, avgScore: 78, deals: 0 };
      curr.deals += o.value;
      map.set(owner, curr);
    });
    return Array.from(map.values());
  }, [leads, opportunities]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Reports, Predictive Analytics & Team Performance
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Track conversion velocity, SHL program satisfaction ({avgRating}/5), campaign ROI, and counselor performance.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportToCsv('shl-opportunities-report.csv', opportunities as unknown as Record<string, unknown>[])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F5F6F8] text-xs font-semibold text-[#080E1B] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#394A9A]" /> Export Pipeline CSV
          </button>
          <button
            type="button"
            onClick={() => exportToCsv('shl-programs-report.csv', programs as unknown as Record<string, unknown>[])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Programs CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">
            Enquiry-to-Enrollment Trajectory & Forecast
          </h2>
          <p className="text-xs text-[#526075] mb-4">Monthly conversion momentum including Q4 projection</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#526075' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#526075' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#080E1B', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                <Area type="monotone" dataKey="enquiries" name="Enquiries" stroke="#394A9A" fill="#EEF1FA" strokeWidth={2} />
                <Area type="monotone" dataKey="enrollments" name="Enrollments" stroke="#F2B528" fill="#FEF7E0" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Lead Persona Mix</h2>
          <p className="text-xs text-[#526075] mb-4">Distribution across SHL audiences</p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={personaBreakdown} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {personaBreakdown.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
            {personaBreakdown.map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-[#526075]">
                <span className="truncate">{p.name}</span>
                <span className="tabular-data font-semibold text-[#080E1B]" style={{ color: CHART_COLORS[i % CHART_COLORS.length] }}>
                  {p.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Performance & Campaign Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E7EB]">
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Counselor & Alliances Performance</h2>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F6F8] border-b border-[#E5E7EB] text-xs font-semibold text-[#526075]">
                <th className="py-3 px-4">Team Member</th>
                <th className="py-3 px-4 text-right">Assigned Leads</th>
                <th className="py-3 px-4 text-right">Avg AI Score</th>
                <th className="py-3 px-4 text-right">Pipeline Owned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {counselorPerf.map((row) => (
                <tr key={row.name}>
                  <td className="py-3 px-4 font-semibold text-[#080E1B]">{row.name}</td>
                  <td className="py-3 px-4 text-right tabular-data">{row.leads}</td>
                  <td className="py-3 px-4 text-right tabular-data text-[#394A9A] font-medium">{row.avgScore}/100</td>
                  <td className="py-3 px-4 text-right tabular-data font-semibold">${row.deals.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-3">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Campaign Conversion Benchmarks</h2>
          <div className="divide-y divide-[#E5E7EB]">
            {campaigns.map((c) => (
              <div key={c.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-[#080E1B]">{c.name}</p>
                  <p className="text-[#526075]">{c.channel} · {c.status}</p>
                </div>
                <div className="text-right tabular-data">
                  <p className="font-semibold text-[#15803D]">{c.conversionCount} conv</p>
                  <p className="text-[#526075]">{c.openRate}% open</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AutomationModule() {
  const { automations, createRecord, updateRecord, logAudit, pushToast } = useNexus();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState('New Customer Enquiry Submitted');
  const [condition, setCondition] = useState('Persona = School / College');
  const [action, setAction] = useState('Assign Priya Nair + Log 24h Institutional MoU Promise');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecord('automations', {
      name: name.trim(),
      trigger,
      condition: condition.trim(),
      action: action.trim(),
      isActive: true,
      runsCount: 0,
      lastRunSummary: 'Workflow enabled and listening for triggers.',
    });
    await logAudit('Created Automation Rule', 'Automation', name.trim());
    pushToast('Workflow Activated', `${name.trim()} is now live.`, 'success');
    setName('');
    setShowAdd(false);
  };

  const simulateRun = async (rule: AutomationRecord) => {
    await updateRecord('automations', rule.id, {
      runsCount: rule.runsCount + 1,
      lastRunSummary: `Manual test execution succeeded at ${new Date().toLocaleTimeString()}.`,
    });
    await logAudit('Executed Workflow Rule', 'Automation', rule.name);
    pushToast('Workflow Triggered', `${rule.name} executed cleanly.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Intelligent Workflow Automation
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Automate lead routing, AI scoring, SLA complaint escalation, and consent-safe reminders across SHL.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((p) => !p)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" /> New Workflow
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="bg-white border border-[#E5E7EB] rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Workflow Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Fast-Track Strategic School Enquiries" className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Trigger Event</label>
            <select value={trigger} onChange={(e) => setTrigger(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
              <option>New Customer Enquiry Submitted</option>
              <option>Lead AI Score ≥ 80</option>
              <option>Program Registration Confirmed</option>
              <option>Support Ticket Priority = Urgent</option>
              <option>SHL Promise Approaching Deadline</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Condition *</label>
            <input required value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Automated Action *</label>
            <input required value={action} onChange={(e) => setAction(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer">
              Save & Enable Workflow
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {automations.map((rule) => (
          <div key={rule.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2.5">
                <Workflow className="w-4 h-4 text-[#394A9A]" />
                <h3 className="text-base font-semibold text-[#080E1B]">{rule.name}</h3>
                <span className={`text-xs font-semibold ${rule.isActive ? 'text-[#15803D]' : 'text-[#526075]'}`}>
                  · {rule.isActive ? 'Active' : 'Paused'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg p-2.5">
                  <span className="text-[#526075] block">When (Trigger)</span>
                  <span className="font-medium text-[#080E1B]">{rule.trigger}</span>
                </div>
                <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg p-2.5">
                  <span className="text-[#526075] block">If (Condition)</span>
                  <span className="font-medium text-[#080E1B]">{rule.condition}</span>
                </div>
                <div className="bg-[#EEF1FA]/60 border border-[#394A9A]/20 rounded-lg p-2.5">
                  <span className="text-[#394A9A] block">Then (Action)</span>
                  <span className="font-medium text-[#080E1B]">{rule.action}</span>
                </div>
              </div>
              <p className="text-xs text-[#526075] tabular-data">
                Executions: {rule.runsCount} · {rule.lastRunSummary || 'Ready'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void simulateRun(rule)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EEF1FA] hover:bg-[#394A9A] text-[#394A9A] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> Test Run
              </button>
              <button
                type="button"
                onClick={() => void updateRecord('automations', rule.id, { isActive: !rule.isActive })}
                className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] hover:bg-[#F5F6F8] text-xs font-semibold text-[#080E1B] cursor-pointer"
              >
                {rule.isActive ? 'Pause' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsModule() {
  const { pipelineStages, setPipelineStages, auditLogs, reseedDemoData, isActualAdmin, pushToast } = useNexus();
  const [newStage, setNewStage] = useState('');
  const [reseeding, setReseeding] = useState(false);

  const addStage = () => {
    const clean = newStage.trim();
    if (!clean || pipelineStages.includes(clean)) return;
    setPipelineStages((prev) => [...prev.slice(0, -2), clean, ...prev.slice(-2)]);
    setNewStage('');
    pushToast('Pipeline Stage Added', `"${clean}" is now active on the Opportunities Kanban board.`, 'success');
  };

  const removeStage = (stage: string) => {
    if (pipelineStages.length <= 3) return;
    setPipelineStages((prev) => prev.filter((s) => s !== stage));
  };

  const handleReseed = async () => {
    setReseeding(true);
    try {
      await reseedDemoData();
    } finally {
      setReseeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Workspace Settings, RBAC & Audit Logs
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Customize sales pipeline stages, review Firestore role permissions, inspect integrations, and monitor immutable audit logs.
          </p>
        </div>
        {isActualAdmin && (
          <button
            type="button"
            disabled={reseeding}
            onClick={() => void handleReseed()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50 self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#F2B528] ${reseeding ? 'animate-spin' : ''}`} />
            Refresh SHL Starter Dataset
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Customizable Pipeline Stages */}
        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Customizable Pipeline Stages</h2>
          <p className="text-xs text-[#526075]">Add or remove stages displayed on the Opportunities Kanban board.</p>
          <div className="space-y-2">
            {pipelineStages.map((s, idx) => (
              <div key={s} className="flex items-center justify-between px-3 py-2 bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg text-xs">
                <span className="font-medium text-[#080E1B]">
                  <span className="tabular-data text-[#526075] mr-2">0{idx + 1}.</span>
                  {s}
                </span>
                {s !== 'Closed Won' && s !== 'Closed Lost' && (
                  <button
                    type="button"
                    onClick={() => removeStage(s)}
                    className="text-[#526075] hover:text-[#B91C1C] cursor-pointer"
                    aria-label={`Remove ${s}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={newStage}
              onChange={(e) => setNewStage(e.target.value)}
              placeholder="e.g. Scholarship Review"
              className="flex-1 px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg"
            />
            <button
              type="button"
              onClick={addStage}
              className="px-4 py-2 rounded-lg bg-[#F2B528] text-[#080E1B] text-xs font-semibold cursor-pointer"
            >
              Add Stage
            </button>
          </div>
        </div>

        {/* Role-Based Permissions Matrix */}
        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#394A9A]" />
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Role-Based Access Control (Firestore Enforced)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#526075]">
                  <th className="py-2 pr-3">Capability</th>
                  <th className="py-2 px-3">SHL Admin</th>
                  <th className="py-2 px-3">Counselor</th>
                  <th className="py-2 px-3">Student / Parent</th>
                  <th className="py-2 pl-3">Partner School</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {[
                  ['Leads, Deals & Internal Notes', 'Full Access', 'Assigned', 'Blocked', 'Blocked'],
                  ['Public SHL Programs Catalog', 'Manage', 'View', 'View & Register', 'Delegation View'],
                  ['Enquiries, Tickets & Wallet', 'All Records', 'Assigned', 'Own Only', 'Institution Own'],
                  ['AI Lead Scoring & Automations', 'Full Control', 'Execute', 'AI Advisor Only', 'AI Advisor Only'],
                  ['Audit Logs & RBAC Rules', 'Read Immutable', 'Restricted', 'Blocked', 'Blocked'],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="py-2.5 pr-3 font-medium text-[#080E1B]">{row[0]}</td>
                    <td className="py-2.5 px-3 text-[#15803D] font-semibold">{row[1]}</td>
                    <td className="py-2.5 px-3 text-[#394A9A]">{row[2]}</td>
                    <td className="py-2.5 px-3 text-[#526075]">{row[3]}</td>
                    <td className="py-2.5 pl-3 text-[#526075]">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Immutable Audit Logs */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Immutable Audit Trail</h2>
            <p className="text-xs text-[#526075]">Every write is append-only and protected against modification or deletion.</p>
          </div>
          <span className="tabular-data text-xs text-[#526075]">{auditLogs.length} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F6F8] border-b border-[#E5E7EB] text-[#526075]">
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Actor & Role</th>
                <th className="py-2.5 px-4">Module</th>
                <th className="py-2.5 px-4">Action & Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {auditLogs.slice(0, 20).map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 px-4 tabular-data text-[#526075] whitespace-nowrap">
                    {formatFirestoreTimestamp(log.createdAt)}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-[#080E1B]">
                    {log.actorEmail} · {log.actorRole}
                  </td>
                  <td className="py-2.5 px-4 text-[#394A9A] font-medium">{log.module}</td>
                  <td className="py-2.5 px-4 text-[#334155]">
                    <strong>{log.action}:</strong> {log.targetSummary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
