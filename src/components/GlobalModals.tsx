import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Search, X, AlertCircle, AlertTriangle } from 'lucide-react';
import { useNexus } from '../context/NexusContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useNexus();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const Icon =
          t.variant === 'error'
            ? AlertCircle
            : t.variant === 'warning'
            ? AlertTriangle
            : t.variant === 'info'
            ? Info
            : CheckCircle2;
        const iconColor =
          t.variant === 'error'
            ? 'text-[#B91C1C]'
            : t.variant === 'warning'
            ? 'text-[#B45309]'
            : t.variant === 'info'
            ? 'text-[#394A9A]'
            : 'text-[#15803D]';
        return (
          <div
            key={t.id}
            className="pointer-events-auto bg-white border border-[#E5E7EB] shadow-lg rounded-xl px-4 py-3 flex items-start gap-3"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#080E1B]">{t.title}</p>
              {t.detail && <p className="text-xs text-[#526075] mt-0.5 line-clamp-2">{t.detail}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-[#526075] hover:text-[#080E1B] cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function GlobalSearchModal() {
  const {
    globalSearchOpen,
    setGlobalSearchOpen,
    portalMode,
    leads,
    contacts,
    organizations,
    programs,
    enquiries,
    tickets,
    setActiveCrmModule,
    setActivePortalModule,
    setSelectedContact360,
  } = useNexus();
  const [term, setTerm] = useState('');

  const results = useMemo(() => {
    const q = term.trim().toLowerCase();
    const list: Array<{ category: string; title: string; subtitle: string; onSelect: () => void }> = [];

    programs
      .filter((p) => !q || p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((p) => {
        list.push({
          category: 'Program',
          title: p.title,
          subtitle: `${p.category} · ${p.location}`,
          onSelect: () => {
            if (portalMode === 'crm') setActiveCrmModule('programs');
            else setActivePortalModule('discover');
            setGlobalSearchOpen(false);
          },
        });
      });

    enquiries
      .filter((e) => !q || e.subject.toLowerCase().includes(q) || e.programName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((e) => {
        list.push({
          category: 'Enquiry',
          title: e.subject,
          subtitle: `${e.customerName} · ${e.status}`,
          onSelect: () => {
            if (portalMode === 'crm') setActiveCrmModule('leads');
            else setActivePortalModule('enquiries');
            setGlobalSearchOpen(false);
          },
        });
      });

    if (portalMode === 'crm') {
      leads
        .filter((l) => !q || l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((l) => {
          list.push({
            category: 'Lead',
            title: l.name,
            subtitle: `${l.programInterest} · AI Score ${l.aiScore}`,
            onSelect: () => {
              setActiveCrmModule('leads');
              setGlobalSearchOpen(false);
            },
          });
        });

      contacts
        .filter((c) => !q || c.name.toLowerCase().includes(q) || (c.orgName || '').toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((c) => {
          list.push({
            category: 'Contact 360°',
            title: c.name,
            subtitle: `${c.roleType} · ${c.orgName || 'Independent'}`,
            onSelect: () => {
              setSelectedContact360(c);
              setActiveCrmModule('contacts');
              setGlobalSearchOpen(false);
            },
          });
        });

      organizations
        .filter((o) => !q || o.name.toLowerCase().includes(q) || o.city.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((o) => {
          list.push({
            category: 'Organization',
            title: o.name,
            subtitle: `${o.type} · ${o.city}, ${o.country}`,
            onSelect: () => {
              setActiveCrmModule('organizations');
              setGlobalSearchOpen(false);
            },
          });
        });
    }

    tickets
      .filter((t) => !q || t.subject.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((t) => {
        list.push({
          category: 'Support',
          title: t.subject,
          subtitle: `${t.category} · ${t.status}`,
          onSelect: () => {
            if (portalMode === 'crm') setActiveCrmModule('support');
            else setActivePortalModule('support');
            setGlobalSearchOpen(false);
          },
        });
      });

    return list;
  }, [
    term,
    portalMode,
    programs,
    enquiries,
    leads,
    contacts,
    organizations,
    tickets,
    setActiveCrmModule,
    setActivePortalModule,
    setSelectedContact360,
    setGlobalSearchOpen,
  ]);

  if (!globalSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#080E1B]/50 flex items-start justify-center pt-20 px-4"
      onClick={() => setGlobalSearchOpen(false)}
    >
      <div
        className="max-w-xl w-full bg-white border border-[#E5E7EB] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E5E7EB]">
          <Search className="w-4 h-4 text-[#394A9A]" />
          <input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search programs, leads, contacts, organizations, enquiries..."
            className="flex-1 text-sm text-[#080E1B] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setGlobalSearchOpen(false)}
            className="text-xs text-[#526075] hover:text-[#080E1B] cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-[#E5E7EB]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#526075]">
              No matching records found for “{term}”.
            </div>
          ) : (
            results.map((r, idx) => (
              <button
                key={`${r.category}-${idx}`}
                type="button"
                onClick={r.onSelect}
                className="w-full text-left px-4 py-3 hover:bg-[#F5F6F8] flex items-center justify-between gap-4 cursor-pointer transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#080E1B] truncate">{r.title}</p>
                  <p className="text-xs text-[#526075] truncate mt-0.5">
                    {r.category} · {r.subtitle}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function QuickCreateModal() {
  const {
    quickCreateType,
    setQuickCreateType,
    portalMode,
    programs,
    createRecord,
    submitCustomerEnquiry,
    logAudit,
    pushToast,
    userProfile,
  } = useNexus();

  const [tab, setTab] = useState<string>(quickCreateType || 'lead');
  const [saving, setSaving] = useState(false);

  // Shared Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [org, setOrg] = useState('');
  const [program, setProgram] = useState(programs[0]?.title || 'London Global Youth Summit 2026');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10));
  const [dealValue, setDealValue] = useState('4500');

  React.useEffect(() => {
    if (quickCreateType) setTab(quickCreateType);
  }, [quickCreateType]);

  if (!quickCreateType) return null;

  const resetAndClose = () => {
    setName('');
    setEmail('');
    setPhone('');
    setOrg('');
    setSubject('');
    setNotes('');
    setQuickCreateType(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (tab === 'enquiry') {
        await submitCustomerEnquiry({
          programName: program,
          subject: subject || `Enquiry about ${program}`,
          message: notes || 'Requesting program syllabus, eligibility, and next steps.',
          organization: org || userProfile?.organization,
        });
      } else if (tab === 'lead') {
        await createRecord('leads', {
          name: name.trim() || 'New Prospect',
          email: email.trim() || 'prospect@example.com',
          phone: phone.trim(),
          organization: org.trim() || 'Independent',
          persona: 'Student',
          programInterest: program,
          source: 'Manual Quick Create',
          status: 'New',
          duplicateKey: (email.trim() || name.trim()).toLowerCase(),
          aiScore: 65,
          aiTier: 'Warm',
          aiRationale: 'Newly captured lead awaiting live Gemini AI qualification.',
          aiNextAction: 'Run AI Lead Score and schedule introductory call.',
          assignedTo: 'Rohan Kapoor',
          notes: notes.trim(),
        });
        await logAudit('Created Lead', 'Leads', `${name.trim()} (${program})`);
        pushToast('Lead Created', `${name.trim()} added to SHL Leads pipeline.`, 'success');
      } else if (tab === 'task') {
        await createRecord('tasks_appointments', {
          kind: 'promise',
          title: subject.trim() || 'SHL Follow-Up Commitment',
          description: notes.trim(),
          dueDate,
          timeSlot: '15:00 IST',
          assigneeName: userProfile?.displayName || 'Rohan Kapoor',
          customerName: name.trim() || 'Prospective Delegate',
          priority: 'High',
          status: 'Scheduled',
        });
        await logAudit('Logged SHL Promise', 'Tasks & Calendar', subject.trim());
        pushToast('Promise / Task Logged', `Scheduled for ${dueDate}.`, 'success');
      } else if (tab === 'opportunity') {
        await createRecord('opportunities', {
          title: subject.trim() || `${org || name} — ${program}`,
          stage: 'Discovery',
          value: Number(dealValue) || 2500,
          probability: 50,
          contactName: name.trim() || 'Decision Maker',
          orgName: org.trim() || 'Partner Institution',
          programName: program,
          expectedCloseDate: dueDate,
          assignedTo: 'Priya Nair',
          status: 'Open',
        });
        await logAudit('Created Opportunity', 'Opportunities', subject.trim() || program);
        pushToast('Opportunity Created', 'Added to Discovery stage in your pipeline.', 'success');
      }
      resetAndClose();
    } catch (err) {
      pushToast('Action Failed', err instanceof Error ? err.message : 'Unable to save record.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const tabs =
    portalMode === 'crm'
      ? [
          { id: 'lead', label: 'New Lead' },
          { id: 'opportunity', label: 'New Deal' },
          { id: 'task', label: 'Log Promise / Task' },
        ]
      : [{ id: 'enquiry', label: 'Submit SHL Enquiry' }];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#080E1B]/50 flex items-center justify-center p-4"
      onClick={resetAndClose}
    >
      <div
        className="max-w-lg w-full bg-white border border-[#E5E7EB] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#080E1B] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-lg font-semibold">
              {portalMode === 'crm' ? 'Quick Create in NEXUS' : 'Connect with Social House Learning'}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Changes sync immediately across the SHL CRM and Customer Portal.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {tabs.length > 1 && (
          <div className="px-6 pt-4 flex items-center gap-1 border-b border-[#E5E7EB]">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'border-[#F2B528] text-[#080E1B]'
                    : 'border-transparent text-[#526075] hover:text-[#080E1B]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {tab !== 'enquiry' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#526075] mb-1">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Riya Malhotra"
                  className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
                />
              </div>
              {tab === 'lead' ? (
                <div>
                  <label className="block text-xs font-medium text-[#526075] mb-1">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="riya@school.edu"
                    className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
                  />
                </div>
              ) : tab === 'opportunity' ? (
                <div>
                  <label className="block text-xs font-medium text-[#526075] mb-1">Deal Value (USD)</label>
                  <input
                    type="number"
                    min="0"
                    value={dealValue}
                    onChange={(e) => setDealValue(e.target.value)}
                    className="w-full px-3 py-2 text-sm tabular-data border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-[#526075] mb-1">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
                  />
                </div>
              )}
            </div>
          )}

          {tab !== 'task' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#526075] mb-1">SHL Program</label>
                <select
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:border-[#394A9A]"
                >
                  {programs.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                  {programs.length === 0 && (
                    <option value="London Global Youth Summit 2026">London Global Youth Summit 2026</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526075] mb-1">School / Organization</label>
                <input
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  placeholder="e.g. DPS R.K. Puram"
                  className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
                />
              </div>
            </div>
          )}

          {(tab === 'enquiry' || tab === 'task' || tab === 'opportunity') && (
            <div>
              <label className="block text-xs font-medium text-[#526075] mb-1">
                {tab === 'enquiry' ? 'Enquiry Subject *' : tab === 'task' ? 'Promise / Task Title *' : 'Opportunity Title *'}
              </label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={
                  tab === 'enquiry'
                    ? 'e.g. Merit scholarship eligibility & travel itinerary'
                    : tab === 'task'
                    ? 'e.g. Send Oxford Summit delegate guide before 5 PM'
                    : 'e.g. Spring Institutional Delegation (25 Students)'
                }
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
              />
            </div>
          )}

          {tab === 'lead' && (
            <div>
              <label className="block text-xs font-medium text-[#526075] mb-1">Phone / WhatsApp</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98110 00000"
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">
              {tab === 'enquiry' ? 'How can SHL help you? *' : 'Context & Continuity Notes'}
            </label>
            <textarea
              required={tab === 'enquiry'}
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Share key goals, timelines, or questions so our counselors preserve your full context..."
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-4 py-2 text-sm font-medium text-[#526075] hover:text-[#080E1B] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : tab === 'enquiry' ? 'Submit Enquiry' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
