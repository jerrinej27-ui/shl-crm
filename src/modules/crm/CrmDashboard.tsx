import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNexus } from '../../context/NexusContext';
import { formatFirestoreTimestamp } from '../../lib/firebase';
import { SHL_IMAGES } from '../../lib/shlAssets';
import { SmartImage } from '../../components/ShlBrandMark';

export function CrmDashboard() {
  const {
    leads,
    contacts,
    organizations,
    opportunities,
    programs,
    enquiries,
    registrations,
    tasks,
    tickets,
    auditLogs,
    setActiveCrmModule,
    setQuickCreateType,
    userProfile,
    previewRole,
  } = useNexus();

  const totalPipelineValue = useMemo(
    () => opportunities.filter((o) => o.status !== 'Lost').reduce((sum, o) => sum + (o.value || 0), 0),
    [opportunities]
  );

  const weightedForecast = useMemo(
    () =>
      opportunities
        .filter((o) => o.status === 'Open')
        .reduce((sum, o) => sum + Math.round((o.value || 0) * ((o.probability || 50) / 100)), 0),
    [opportunities]
  );

  const avgAiScore = useMemo(() => {
    if (!leads.length) return 0;
    return Math.round(leads.reduce((acc, l) => acc + (l.aiScore || 0), 0) / leads.length);
  }, [leads]);

  const promiseMetrics = useMemo(() => {
    const withPromise = enquiries.filter((e) => Boolean(e.promiseText));
    const fulfilled = withPromise.filter((e) => e.promiseFulfilled).length;
    const rate = withPromise.length ? Math.round((fulfilled / withPromise.length) * 100) : 100;
    return { total: withPromise.length, fulfilled, pending: withPromise.length - fulfilled, rate };
  }, [enquiries]);

  const stageChartData = useMemo(() => {
    const map = new Map<string, { stage: string; value: number; deals: number }>();
    ['Discovery', 'Proposal Sent', 'Negotiation', 'Closed Won'].forEach((s) =>
      map.set(s, { stage: s, value: 0, deals: 0 })
    );
    opportunities.forEach((o) => {
      const entry = map.get(o.stage) || { stage: o.stage, value: 0, deals: 0 };
      entry.value += o.value || 0;
      entry.deals += 1;
      map.set(o.stage, entry);
    });
    return Array.from(map.values());
  }, [opportunities]);

  const programFillData = useMemo(
    () =>
      programs.slice(0, 5).map((p) => ({
        name: p.title.split(':')[0].split(' ').slice(0, 3).join(' '),
        enrolled: p.enrolledCount,
        capacity: p.capacity,
      })),
    [programs]
  );

  const priorityLeads = useMemo(
    () => [...leads].sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0)).slice(0, 4),
    [leads]
  );

  const openPromises = useMemo(
    () => tasks.filter((t) => t.status !== 'Completed').slice(0, 4),
    [tasks]
  );

  const escalatedCount = tickets.filter((t) => t.status === 'Escalated' || t.escalationLevel > 0).length;

  return (
    <div className="space-y-6">
      {/* Selective Dark Deep Navy Welcome Command Banner */}
      <section className="bg-[#080E1B] text-white rounded-2xl overflow-hidden border border-[#080E1B] relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#F2B528] mb-2">
                Social House Learning · {previewRole === 'staff' ? 'Program Counselor Desk' : 'Executive Operations Command'}
              </p>
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-white leading-tight">
                Good day, {userProfile?.displayName?.split(' ')[0] || 'Leader'}. Here is your SHL relationship pulse.
              </h1>
              <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
                Track active summit cohorts, institutional partner delegations, Gemini AI lead priorities, and customer commitments across all 14 connected CRM modules.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setQuickCreateType('lead')}
                className="px-4 py-2.5 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Capture New Lead
              </button>
              <button
                type="button"
                onClick={() => setActiveCrmModule('leads')}
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
              >
                Review AI-Scored Leads ({leads.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCrmModule('support')}
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/15 transition-colors cursor-pointer whitespace-nowrap"
              >
                Support Escalations ({escalatedCount})
              </button>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4 relative min-h-[210px]">
            <SmartImage
              src={SHL_IMAGES.delhiForum}
              alt="SHL Global Youth Summit Auditorium"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080E1B] via-[#080E1B]/45 to-transparent" />
            <div className="absolute bottom-4 right-4 left-6 text-right">
              <p className="text-[11px] text-[#F2B528] font-medium">Next Flagship Event</p>
              <p className="font-editorial text-sm font-semibold text-white">
                {programs[0]?.title || 'London Global Youth Summit 2026'}
              </p>
              <p className="text-xs text-slate-200 tabular-data mt-0.5">
                {programs[0] ? `${programs[0].enrolledCount} / ${programs[0].capacity} delegates confirmed` : ''}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Structured 4-Column KPI Row (Crisp White Surfaces, Hairline Borders, Tabular Figures) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveCrmModule('opportunities')}
          className="text-left bg-white border border-[#E5E7EB] hover:border-[#394A9A]/40 rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#526075] mb-2">
            <span>Active Pipeline Value</span>
            <TrendingUp className="w-4 h-4 text-[#394A9A]" />
          </div>
          <p className="text-2xl font-semibold text-[#080E1B] tabular-data">
            ${totalPipelineValue.toLocaleString()}
          </p>
          <p className="text-xs text-[#526075] mt-1.5">
            Weighted forecast <span className="tabular-data font-medium text-[#394A9A]">${weightedForecast.toLocaleString()}</span> · {opportunities.length} deals
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveCrmModule('leads')}
          className="text-left bg-white border border-[#E5E7EB] hover:border-[#394A9A]/40 rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#526075] mb-2">
            <span>AI Lead Intelligence</span>
            <Sparkles className="w-4 h-4 text-[#D98A16]" />
          </div>
          <p className="text-2xl font-semibold text-[#080E1B] tabular-data">
            {avgAiScore}<span className="text-sm text-[#526075] font-normal">/100 avg</span>
          </p>
          <p className="text-xs text-[#526075] mt-1.5">
            {leads.filter((l) => l.aiScore >= 80).length} high-intent leads · {enquiries.length} live enquiries
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveCrmModule('programs')}
          className="text-left bg-white border border-[#E5E7EB] hover:border-[#394A9A]/40 rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#526075] mb-2">
            <span>Programs & Delegations</span>
            <Users className="w-4 h-4 text-[#394A9A]" />
          </div>
          <p className="text-2xl font-semibold text-[#080E1B] tabular-data">
            {programs.reduce((s, p) => s + p.enrolledCount, 0)}
          </p>
          <p className="text-xs text-[#526075] mt-1.5">
            {organizations.length} partner institutions · {registrations.length} portal tickets
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveCrmModule('tasks')}
          className="text-left bg-white border border-[#E5E7EB] hover:border-[#394A9A]/40 rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#526075] mb-2">
            <span>SHL Commitment Tracking</span>
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
          </div>
          <p className="text-2xl font-semibold text-[#080E1B] tabular-data">
            {promiseMetrics.rate}%
          </p>
          <p className="text-xs text-[#526075] mt-1.5">
            {promiseMetrics.pending} active promise due · {contacts.length} Customer 360° profiles
          </p>
        </button>
      </section>

      {/* Interactive Recharts Analytics Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">
                Pipeline Revenue by Stage
              </h2>
              <p className="text-xs text-[#526075] mt-0.5">
                Institutional alliances & summit delegation value (USD)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveCrmModule('opportunities')}
              className="text-xs font-semibold text-[#394A9A] hover:text-[#080E1B] inline-flex items-center gap-1 cursor-pointer"
            >
              Open Pipeline <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#526075' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#526075' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#080E1B',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" name="Deal Value ($)" fill="#394A9A" radius={[6, 6, 0, 0]} maxBarSize={52} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">
                Program Seat Utilization
              </h2>
              <p className="text-xs text-[#526075] mt-0.5">Enrolled delegates vs. cohort capacity</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveCrmModule('programs')}
              className="text-xs font-semibold text-[#394A9A] hover:text-[#080E1B] inline-flex items-center gap-1 cursor-pointer"
            >
              Programs <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={programFillData} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#526075' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={105}
                  tick={{ fontSize: 11, fill: '#080E1B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#080E1B',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="enrolled" name="Enrolled" fill="#F2B528" radius={[0, 4, 4, 0]} barSize={14} />
                <Bar dataKey="capacity" name="Capacity" fill="#E5E7EB" radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Bottom Operational Grid: AI Priority Leads + Promises & Appointments + Audit Timeline */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Top AI-Prioritized Leads</h2>
            <button
              type="button"
              onClick={() => setActiveCrmModule('leads')}
              className="text-xs font-semibold text-[#394A9A] hover:text-[#080E1B] cursor-pointer"
            >
              Manage all
            </button>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {priorityLeads.length === 0 ? (
              <p className="text-sm text-[#526075] py-6">No leads captured yet.</p>
            ) : (
              priorityLeads.map((lead) => (
                <div key={lead.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#080E1B] truncate">{lead.name}</p>
                      <p className="text-xs text-[#526075] truncate mt-0.5">
                        {lead.persona} · {lead.programInterest}
                      </p>
                    </div>
                    <span className="tabular-data text-xs font-semibold text-[#080E1B] shrink-0">
                      {lead.aiScore}/100 · {lead.aiTier || 'Warm'}
                    </span>
                  </div>
                  {lead.aiNextAction && (
                    <p className="text-xs text-[#394A9A] mt-1.5 line-clamp-1">
                      Next action: {lead.aiNextAction}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Upcoming Promises & Calls</h2>
            <button
              type="button"
              onClick={() => setActiveCrmModule('tasks')}
              className="text-xs font-semibold text-[#394A9A] hover:text-[#080E1B] cursor-pointer"
            >
              Calendar
            </button>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {openPromises.length === 0 ? (
              <p className="text-sm text-[#526075] py-6">All commitments and sessions are completed.</p>
            ) : (
              openPromises.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                  <CalendarClock className="w-4 h-4 text-[#D98A16] mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[#080E1B] line-clamp-1">{item.title}</p>
                    <p className="text-xs text-[#526075] mt-0.5">
                      {item.kind === 'promise' ? 'SHL Promise' : item.kind === 'appointment' ? 'Appointment' : 'Task'} ·{' '}
                      <span className="tabular-data">{item.dueDate}</span> · {item.assigneeName}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Activity Feed</h2>
            <button
              type="button"
              onClick={() => setActiveCrmModule('settings')}
              className="text-xs font-semibold text-[#394A9A] hover:text-[#080E1B] cursor-pointer"
            >
              Audit log
            </button>
          </div>
          <div className="space-y-3.5">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="text-xs border-b border-[#E5E7EB] pb-3 last:border-0 last:pb-0">
                <p className="font-semibold text-[#080E1B]">{log.action}</p>
                <p className="text-[#526075] mt-0.5 line-clamp-2">{log.targetSummary}</p>
                <p className="text-[11px] text-[#94A3B8] tabular-data mt-1">
                  {log.module} · {formatFirestoreTimestamp(log.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
