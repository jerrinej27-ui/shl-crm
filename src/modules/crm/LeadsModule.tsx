import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightCircle,
  Download,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useNexus } from '../../context/NexusContext';
import { exportToCsv, parseCsvLeads } from '../../lib/shlAssets';
import { LeadRecord } from '../../types/nexus';

const LEAD_STATUSES: LeadRecord['status'][] = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Converted',
  'Disqualified',
];

export function LeadsModule() {
  const {
    leads,
    createRecord,
    updateRecord,
    deleteRecord,
    scoreLeadWithAi,
    convertLeadToOpportunity,
    setQuickCreateType,
    logAudit,
    pushToast,
  } = useNexus();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [personaFilter, setPersonaFilter] = useState<string>('All');
  const [showDuplicatesOnly, setShowDuplicatesOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [scoringId, setScoringId] = useState<string | null>(null);
  const [bulkStatus, setBulkStatus] = useState<LeadRecord['status']>('Contacted');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [activeLeadDetail, setActiveLeadDetail] = useState<LeadRecord | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Duplicate Detection Map by normalized duplicateKey / email
  const duplicateKeys = useMemo(() => {
    const counts = new Map<string, number>();
    leads.forEach((l) => {
      const k = (l.duplicateKey || l.email || '').trim().toLowerCase();
      if (k) counts.set(k, (counts.get(k) || 0) + 1);
    });
    const dupSet = new Set<string>();
    counts.forEach((v, k) => {
      if (v > 1) dupSet.add(k);
    });
    return dupSet;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads
      .filter((l) => {
        if (statusFilter !== 'All' && l.status !== statusFilter) return false;
        if (personaFilter !== 'All' && l.persona !== personaFilter) return false;
        if (showDuplicatesOnly && !duplicateKeys.has((l.duplicateKey || l.email).toLowerCase())) return false;
        if (
          q &&
          !l.name.toLowerCase().includes(q) &&
          !l.email.toLowerCase().includes(q) &&
          !(l.organization || '').toLowerCase().includes(q) &&
          !l.programInterest.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0));
  }, [leads, search, statusFilter, personaFilter, showDuplicatesOnly, duplicateKeys]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAiScore = async (lead: LeadRecord) => {
    setScoringId(lead.id);
    try {
      await scoreLeadWithAi(lead);
    } finally {
      setScoringId(null);
    }
  };

  const handleBulkStatusApply = async () => {
    for (const id of selectedIds) {
      await updateRecord('leads', id, { status: bulkStatus });
    }
    await logAudit('Bulk Lead Status Update', 'Leads', `Updated ${selectedIds.length} leads to ${bulkStatus}`);
    pushToast('Bulk Update Complete', `${selectedIds.length} leads updated to ${bulkStatus}.`, 'success');
    setSelectedIds([]);
  };

  const handleBulkDelete = async () => {
    for (const id of selectedIds) {
      await deleteRecord('leads', id);
    }
    await logAudit('Bulk Lead Delete', 'Leads', `Removed ${selectedIds.length} selected lead records`);
    pushToast('Leads Removed', `${selectedIds.length} leads deleted.`, 'info');
    setSelectedIds([]);
    setConfirmDeleteOpen(false);
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseCsvLeads(text);
    if (!parsed.length) {
      pushToast('CSV Import Empty', 'Include headers: name, email, phone, organization, persona, program, source.', 'warning');
      return;
    }
    for (const row of parsed.slice(0, 20)) {
      await createRecord('leads', {
        ...row,
        status: 'New',
        duplicateKey: row.email.toLowerCase(),
        aiScore: 60,
        aiTier: 'Warm',
        aiRationale: 'Imported via CSV — click Score with AI for live qualification.',
        aiNextAction: 'Run AI lead scoring and verify duplicate status.',
        assignedTo: 'Rohan Kapoor',
        notes: 'Imported from CSV batch upload.',
      });
    }
    await logAudit('CSV Lead Import', 'Leads', `Imported ${Math.min(20, parsed.length)} leads from ${file.name}`);
    pushToast('CSV Imported', `${Math.min(20, parsed.length)} leads added to NEXUS.`, 'success');
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Lead Intelligence & Qualification
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Score prospective students, parents, and institutions live with Gemini AI, resolve duplicates, and convert to deals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileInputRef} type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F5F6F8] text-xs font-medium text-[#080E1B] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#394A9A]" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={() => exportToCsv('shl-nexus-leads.csv', filteredLeads as unknown as Record<string, unknown>[])}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F5F6F8] text-xs font-medium text-[#080E1B] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#394A9A]" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setQuickCreateType('lead')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* Duplicate Alert Strip */}
      {duplicateKeys.size > 0 && (
        <div className="bg-[#FEF7E0] border border-[#F2B528]/50 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-[#080E1B]">
            <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0" />
            <span>
              <strong>Duplicate Detection:</strong> Found {duplicateKeys.size} email signature(s) with multiple lead entries. Merge or remove duplicates to protect outreach continuity.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowDuplicatesOnly((p) => !p)}
            className="px-3 py-1.5 rounded-lg bg-[#080E1B] text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            {showDuplicatesOnly ? 'Show All Leads' : 'Inspect Duplicates'}
          </button>
        </div>
      )}

      {/* Search, Filter & Bulk Actions Bar */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lead name, email, school, or program..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-[#E5E7EB] rounded-lg bg-white text-[#080E1B]"
          >
            <option value="All">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={personaFilter}
            onChange={(e) => setPersonaFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium border border-[#E5E7EB] rounded-lg bg-white text-[#080E1B]"
          >
            <option value="All">All Personas</option>
            <option value="Student">Student</option>
            <option value="Parent">Parent</option>
            <option value="School / College">School / College</option>
            <option value="Corporate / NGO">Corporate / NGO</option>
          </select>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E5E7EB]">
            <span className="text-xs font-semibold text-[#394A9A] tabular-data">
              {selectedIds.length} selected
            </span>
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value as LeadRecord['status'])}
              className="px-2.5 py-1.5 text-xs border border-[#E5E7EB] rounded-lg bg-white"
            >
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  Set {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleBulkStatusApply}
              className="px-3 py-1.5 rounded-lg bg-[#394A9A] text-white text-xs font-medium cursor-pointer"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-red-50 text-[#B91C1C] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Leads Data Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F5F6F8] text-xs font-semibold text-[#526075]">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all leads"
                    checked={filteredLeads.length > 0 && selectedIds.length === filteredLeads.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? filteredLeads.map((l) => l.id) : [])
                    }
                  />
                </th>
                <th className="py-3 px-4">Lead & Institution</th>
                <th className="py-3 px-4">Program & Source</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">AI Score</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-[#526075]">
                    No leads match your current filter. Try clearing filters or capture a new lead.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const isDup = duplicateKeys.has((lead.duplicateKey || lead.email).toLowerCase());
                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-[#F5F6F8]/70 transition-colors align-top"
                    >
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(lead.id)}
                          onChange={() => toggleSelect(lead.id)}
                          aria-label={`Select ${lead.name}`}
                        />
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => setActiveLeadDetail(lead)}
                          className="text-left group cursor-pointer"
                        >
                          <p className="font-semibold text-[#080E1B] group-hover:text-[#394A9A] transition-colors">
                            {lead.name}
                          </p>
                          <p className="text-xs text-[#526075] mt-0.5">
                            {lead.email} · {lead.organization || 'Independent'}
                          </p>
                          {isDup && (
                            <p className="text-[11px] font-semibold text-[#B45309] mt-1">
                              Duplicate signature detected
                            </p>
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-sm text-[#080E1B]">{lead.programInterest}</p>
                        <p className="text-xs text-[#526075] mt-0.5">
                          {lead.persona} · {lead.source} · Owner: {lead.assignedTo}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            void updateRecord('leads', lead.id, { status: e.target.value })
                          }
                          className="text-xs font-medium border border-[#E5E7EB] rounded-md px-2 py-1 bg-white text-[#080E1B]"
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <p className="tabular-data font-semibold text-[#080E1B]">{lead.aiScore}/100</p>
                        <p
                          className={`text-xs font-medium mt-0.5 ${
                            lead.aiScore >= 80
                              ? 'text-[#15803D]'
                              : lead.aiScore >= 55
                              ? 'text-[#B45309]'
                              : 'text-[#526075]'
                          }`}
                        >
                          {lead.aiTier || (lead.aiScore >= 80 ? 'Hot' : 'Warm')}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={scoringId === lead.id}
                            onClick={() => void handleAiScore(lead)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEF1FA] hover:bg-[#394A9A] text-[#394A9A] hover:text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                          >
                            {scoringId === lead.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            )}
                            AI Score
                          </button>
                          {lead.status !== 'Converted' && (
                            <button
                              type="button"
                              onClick={() => void convertLeadToOpportunity(lead)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <ArrowRightCircle className="w-3.5 h-3.5" />
                              Convert
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead AI Detail Inspector Drawer */}
      {activeLeadDetail && (
        <div
          className="fixed inset-0 z-50 bg-[#080E1B]/45 flex justify-end"
          onClick={() => setActiveLeadDetail(null)}
        >
          <div
            className="max-w-md w-full bg-white h-full shadow-2xl border-l border-[#E5E7EB] p-6 overflow-y-auto flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-[#394A9A]">Lead Intelligence Brief</p>
                <h2 className="font-editorial text-2xl font-semibold text-[#080E1B] mt-1">
                  {activeLeadDetail.name}
                </h2>
                <p className="text-xs text-[#526075] mt-1">
                  {activeLeadDetail.email} · {activeLeadDetail.phone || 'No phone recorded'}
                </p>
              </div>

              <div className="bg-[#080E1B] text-white rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#F2B528] font-semibold">Gemini AI Qualification</span>
                  <span className="tabular-data text-lg font-bold text-white">
                    {activeLeadDetail.aiScore}/100 · {activeLeadDetail.aiTier || 'Warm'}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {activeLeadDetail.aiRationale || 'Click Re-Score with Gemini AI for live analysis.'}
                </p>
                {activeLeadDetail.aiNextAction && (
                  <p className="text-xs text-[#F2B528] pt-1 border-t border-white/10">
                    Recommended Action: {activeLeadDetail.aiNextAction}
                  </p>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <p className="text-xs font-semibold text-[#526075]">Program & Context</p>
                <p className="text-[#080E1B] font-medium">{activeLeadDetail.programInterest}</p>
                <p className="text-xs text-[#526075]">
                  {activeLeadDetail.organization || 'Independent'} · {activeLeadDetail.persona} · Source: {activeLeadDetail.source}
                </p>
                <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg p-3 text-xs text-[#334155] mt-2 leading-relaxed">
                  {activeLeadDetail.notes || 'No counselor notes recorded yet.'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-5 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setActiveLeadDetail(null)}
                className="px-4 py-2 text-xs font-medium text-[#526075] cursor-pointer"
              >
                Close
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleAiScore(activeLeadDetail)}
                  className="px-3.5 py-2 rounded-lg bg-[#394A9A] text-white text-xs font-semibold cursor-pointer"
                >
                  Re-Score with AI
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void convertLeadToOpportunity(activeLeadDetail);
                    setActiveLeadDetail(null);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#F2B528] text-[#080E1B] text-xs font-semibold cursor-pointer"
                >
                  Convert to Deal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Dialog */}
      {confirmDeleteOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#080E1B]/50 flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteOpen(false)}
        >
          <div
            className="max-w-sm w-full bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-editorial text-lg font-semibold text-[#080E1B]">
              Delete {selectedIds.length} lead(s)?
            </h3>
            <p className="text-xs text-[#526075] leading-relaxed">
              This permanently removes the selected lead records from Firestore. Converted contacts and deals will remain intact.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="px-3.5 py-2 text-xs font-medium text-[#526075] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleBulkDelete()}
                className="px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
