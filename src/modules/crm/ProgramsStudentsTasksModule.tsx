import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar as CalendarIcon,
  CheckCircle2,
  ListTodo,
  MapPin,
  Plus,
  QrCode,
  Users,
} from 'lucide-react';
import { useNexus } from '../../context/NexusContext';
import { SHL_IMAGES } from '../../lib/shlAssets';
import { SmartImage } from '../../components/ShlBrandMark';
import { ProgramRecord, RegistrationRecord, TaskAppointmentRecord } from '../../types/nexus';

export function StudentsModule() {
  const { registrations, achievements, updateRecord, createRecord, logAudit, pushToast } = useNexus();
  const [issuingFor, setIssuingFor] = useState<string | null>(null);

  const handleIssueCertificate = async (reg: RegistrationRecord) => {
    setIssuingFor(reg.id);
    try {
      const code = `SHL-CERT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      await createRecord('achievements', {
        studentName: reg.studentName,
        title: `Verified Completion — ${reg.programName}`.slice(0, 155),
        kind: 'certificate',
        issuerOrMentor: 'Social House Learning · Academic Council',
        credentialCode: code,
        issuedDate: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        status: 'Verified',
        description: `Awarded to ${reg.studentName} for completing ${reg.programName} under mentor ${reg.mentorName || 'SHL Faculty'}.`,
      });
      await updateRecord('registrations', reg.id, { progressPercent: 100, checkInStatus: 'Completed' });
      await logAudit('Issued Digital Certificate', 'Students', `${reg.studentName} — ${code}`);
      pushToast('Certificate Issued', `Credential ${code} is now live in the Student Portal.`, 'success');
    } finally {
      setIssuingFor(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Student Progress & Achievements
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Monitor active scholars, update cohort progress, manage mentor links, and issue verified digital certificates.
          </p>
        </div>
        <div className="text-xs text-[#526075] tabular-data">
          {registrations.length} enrolled scholars · {achievements.filter((a) => a.kind === 'certificate').length} certificates issued
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F5F6F8] text-xs font-semibold text-[#526075]">
                <th className="py-3 px-4">Student & Institution</th>
                <th className="py-3 px-4">Program & Ticket</th>
                <th className="py-3 px-4">Mentor & Attendance</th>
                <th className="py-3 px-4 w-48">Progress</th>
                <th className="py-3 px-4 text-right">Credentials</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {registrations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-[#526075]">
                    No student registrations yet. Register from the Customer Portal or add a program.
                  </td>
                </tr>
              ) : (
                registrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-[#F5F6F8]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#080E1B]">{reg.studentName}</p>
                      <p className="text-xs text-[#526075] mt-0.5">
                        {reg.orgName || 'Independent'} · {reg.studentEmail}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#080E1B]">{reg.programName}</p>
                      <p className="text-xs text-[#394A9A] tabular-data mt-0.5">{reg.ticketCode}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs text-[#080E1B]">{reg.mentorName || 'SHL Faculty'}</p>
                      <select
                        value={reg.checkInStatus}
                        onChange={(e) => void updateRecord('registrations', reg.id, { checkInStatus: e.target.value })}
                        className="mt-1 text-xs border border-[#E5E7EB] rounded px-2 py-0.5 bg-white"
                      >
                        <option value="Not Checked In">Not Checked In</option>
                        <option value="Checked In">Checked In</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-[#526075]">Cohort Completion</span>
                        <span className="tabular-data font-semibold text-[#080E1B]">{reg.progressPercent}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={reg.progressPercent}
                        onChange={(e) =>
                          void updateRecord('registrations', reg.id, { progressPercent: Number(e.target.value) })
                        }
                        className="w-full accent-[#394A9A] cursor-pointer"
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        disabled={issuingFor === reg.id}
                        onClick={() => void handleIssueCertificate(reg)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <Award className="w-3.5 h-3.5" />
                        {issuingFor === reg.id ? 'Issuing...' : 'Issue Certificate'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mentor Connection Requests */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
        <h2 className="font-editorial text-lg font-semibold text-[#080E1B] mb-3">
          Active Certificates & Mentor Connections
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {achievements.map((a) => (
            <div key={a.id} className="border border-[#E5E7EB] rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#394A9A] capitalize">{a.kind}</span>
                <span className="tabular-data text-[#526075]">{a.credentialCode}</span>
              </div>
              <p className="font-semibold text-sm text-[#080E1B]">{a.title}</p>
              <p className="text-xs text-[#526075]">
                {a.studentName} · {a.issuerOrMentor}
              </p>
              {a.status === 'Requested' && (
                <button
                  type="button"
                  onClick={() => void updateRecord('achievements', a.id, { status: 'Connected' })}
                  className="mt-1 px-3 py-1.5 rounded-md bg-[#080E1B] text-white text-xs font-semibold cursor-pointer"
                >
                  Approve Mentor Match
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProgramsEventsModule() {
  const { programs, registrations, createRecord, updateRecord, logAudit, pushToast } = useNexus();
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProgramRecord['category']>('Global Summit');
  const [location, setLocation] = useState('London, UK');
  const [dateRange, setDateRange] = useState('10–15 Aug 2026');
  const [fee, setFee] = useState('350');
  const [capacity, setCapacity] = useState('120');
  const [mentorName, setMentorName] = useState('Sahil Chopra');
  const [summary, setSummary] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const img =
      category === 'Global Summit'
        ? SHL_IMAGES.londonSummit
        : category === 'Institutional Program'
        ? SHL_IMAGES.partnerCampus
        : SHL_IMAGES.leadershipWorkshop;
    await createRecord('programs', {
      isPublic: true,
      title: title.trim(),
      category,
      location: location.trim(),
      dateRange: dateRange.trim(),
      fee: Number(fee) || 0,
      currency: 'USD',
      capacity: Math.max(1, Number(capacity) || 100),
      enrolledCount: 0,
      mentorName: mentorName.trim(),
      imageUrl: img,
      summary: summary.trim() || 'Experiential leadership and policy program hosted by Social House Learning.',
      status: 'Open',
    });
    await logAudit('Published SHL Program', 'Programs & Events', title.trim());
    pushToast('Program Published', `${title.trim()} is now live in the Student Opportunity Hub.`, 'success');
    setTitle('');
    setSummary('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Programs, Summits & Events
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Publish Global Youth Summits, Libre by SHL fellowships, and workshops directly to the Customer Opportunity Hub.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((p) => !p)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" /> Publish Program
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E5E7EB] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-[#526075] mb-1">Program Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Singapore Global Policy Summit" className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as ProgramRecord['category'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
              <option value="Global Summit">Global Summit</option>
              <option value="Workshop">Workshop</option>
              <option value="Libre by SHL">Libre by SHL</option>
              <option value="Institutional Program">Institutional Program</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Location *</label>
            <input required value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Dates *</label>
            <input required value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Fee (USD)</label>
            <input type="number" min={0} value={fee} onChange={(e) => setFee(e.target.value)} className="w-full px-3 py-2 text-sm tabular-data border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Seat Capacity</label>
            <input type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full px-3 py-2 text-sm tabular-data border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Lead Mentor</label>
            <input value={mentorName} onChange={(e) => setMentorName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div className="lg:col-span-3">
            <label className="block text-xs font-medium text-[#526075] mb-1">Program Overview</label>
            <input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Describe learning outcomes, university exposure, or policy simulations..." className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div className="flex items-end">
            <button type="submit" className="w-full px-4 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer h-[38px]">
              Publish to Portal
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {programs.map((p) => {
          const pct = Math.min(100, Math.round((p.enrolledCount / Math.max(1, p.capacity)) * 100));
          const linkedRegs = registrations.filter((r) => r.programId === p.id);
          return (
            <div key={p.id} className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col">
              <div className="h-44 relative overflow-hidden">
                <SmartImage src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" fallbackTitle={p.title} />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#394A9A]">
                    {p.category} · {p.status}
                  </p>
                  <h3 className="font-editorial text-lg font-semibold text-[#080E1B] mt-1">{p.title}</h3>
                  <p className="text-xs text-[#526075] mt-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D98A16] shrink-0" />
                    {p.location} · {p.dateRange}
                  </p>
                  <p className="text-xs text-[#334155] mt-2.5 leading-relaxed line-clamp-2">{p.summary}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#E5E7EB]">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-[#526075] inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Capacity Fill
                      </span>
                      <span className="tabular-data font-semibold text-[#080E1B]">
                        {p.enrolledCount} / {p.capacity} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                      <div className="h-full bg-[#394A9A]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="tabular-data font-semibold text-[#080E1B]">
                      ${p.fee.toLocaleString()} {p.currency || 'USD'}
                    </span>
                    <span className="text-[#526075] inline-flex items-center gap-1">
                      <QrCode className="w-3.5 h-3.5 text-[#394A9A]" /> {linkedRegs.length} portal tickets
                    </span>
                  </div>

                  <select
                    value={p.status}
                    onChange={(e) => void updateRecord('programs', p.id, { status: e.target.value })}
                    className="w-full text-xs border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 bg-[#F5F6F8] font-medium"
                  >
                    <option value="Open">Status: Open for Registration</option>
                    <option value="Filling Fast">Status: Filling Fast</option>
                    <option value="Upcoming">Status: Upcoming</option>
                    <option value="Completed">Status: Completed</option>
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TasksCalendarModule() {
  const { tasks, enquiries, updateRecord, setQuickCreateType, pushToast } = useNexus();
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [kindFilter, setKindFilter] = useState<string>('All');

  const filtered = useMemo(
    () => tasks.filter((t) => kindFilter === 'All' || t.kind === kindFilter),
    [tasks, kindFilter]
  );

  // Build simple 30-day calendar matrix for Nov/Dec 2026
  const calendarDays = useMemo(() => {
    const days: Array<{ date: string; label: string; items: TaskAppointmentRecord[] }> = [];
    const base = new Date('2026-11-24T00:00:00Z');
    for (let i = 0; i < 21; i++) {
      const d = new Date(base.getTime() + i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        date: iso,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        items: tasks.filter((t) => t.dueDate === iso),
      });
    }
    return days;
  }, [tasks]);

  const fulfillEnquiryPromise = async (enquiryId: string) => {
    await updateRecord('enquiries', enquiryId, { promiseFulfilled: true, status: 'Resolved' });
    pushToast('SHL Promise Fulfilled', 'Customer enquiry timeline updated automatically.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Tasks, SHL Promises & Calendar
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Honor every student and partner commitment on time. Customer portal appointments sync directly into this calendar.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white border border-[#E5E7EB] rounded-lg">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                view === 'list' ? 'bg-[#080E1B] text-white' : 'text-[#526075]'
              }`}
            >
              <ListTodo className="w-3.5 h-3.5" /> Action Queue
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                view === 'calendar' ? 'bg-[#080E1B] text-white' : 'text-[#526075]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Schedule Grid
            </button>
          </div>
          <button
            type="button"
            onClick={() => setQuickCreateType('task')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Task / Promise
          </button>
        </div>
      </div>

      {/* Enquiry Commitments Strip */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
        <h2 className="font-editorial text-lg font-semibold text-[#080E1B] mb-3">
          Active Customer Promises (Linked to Portal Enquiries)
        </h2>
        <div className="divide-y divide-[#E5E7EB]">
          {enquiries.filter((e) => e.promiseText).map((e) => (
            <div key={e.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#080E1B]">{e.promiseText}</p>
                <p className="text-xs text-[#526075] mt-0.5">
                  Customer: {e.customerName} · {e.programName} · Due <span className="tabular-data">{e.promiseDueDate}</span>
                </p>
              </div>
              {e.promiseFulfilled ? (
                <span className="text-xs font-semibold text-[#15803D] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Fulfilled
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void fulfillEnquiryPromise(e.id)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer self-start sm:self-auto"
                >
                  Mark Promise Fulfilled
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {view === 'list' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] p-1 rounded-lg w-fit">
            {[
              { id: 'All', label: 'All Items' },
              { id: 'promise', label: 'SHL Promises' },
              { id: 'appointment', label: 'Portal Appointments' },
              { id: 'task', label: 'Internal Tasks' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setKindFilter(f.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  kindFilter === f.id ? 'bg-[#EEF1FA] text-[#394A9A] font-semibold' : 'text-[#526075]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl divide-y divide-[#E5E7EB]">
            {filtered.map((item) => (
              <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#080E1B]">{item.title}</p>
                  <p className="text-xs text-[#526075] mt-0.5">
                    {item.kind.toUpperCase()} · {item.customerName || 'Internal'} · Assignee: {item.assigneeName} ·{' '}
                    <span className="tabular-data">
                      {item.dueDate} {item.timeSlot || ''}
                    </span>
                  </p>
                  {item.description && <p className="text-xs text-[#334155] mt-1">{item.description}</p>}
                </div>
                <select
                  value={item.status}
                  onChange={(e) => void updateRecord('tasks_appointments', item.id, { status: e.target.value })}
                  className="text-xs font-medium border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 bg-white self-start sm:self-auto"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {calendarDays.map((day) => (
            <div key={day.date} className="bg-white border border-[#E5E7EB] rounded-xl p-3 min-h-[120px] flex flex-col">
              <p className="text-xs font-semibold text-[#080E1B] tabular-data border-b border-[#E5E7EB] pb-1.5 mb-2">
                {day.label}
              </p>
              <div className="space-y-1.5 flex-1">
                {day.items.map((it) => (
                  <div key={it.id} className="bg-[#EEF1FA] text-[#080E1B] rounded-md p-2 text-[11px]">
                    <p className="font-semibold line-clamp-2">{it.title}</p>
                    <p className="text-[#394A9A] tabular-data mt-0.5">{it.timeSlot || it.kind}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
