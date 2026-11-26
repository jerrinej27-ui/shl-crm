import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid, Plus, Table2 } from 'lucide-react';
import { useNexus } from '../../context/NexusContext';
import { OpportunityRecord } from '../../types/nexus';

export function OpportunitiesModule() {
  const { opportunities, pipelineStages, updateRecord, setQuickCreateType, logAudit, pushToast } = useNexus();
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');

  const totalOpen = useMemo(
    () => opportunities.filter((o) => o.status === 'Open').reduce((s, o) => s + o.value, 0),
    [opportunities]
  );
  const wonValue = useMemo(
    () => opportunities.filter((o) => o.status === 'Won').reduce((s, o) => s + o.value, 0),
    [opportunities]
  );

  const moveStage = async (opp: OpportunityRecord, direction: -1 | 1) => {
    const idx = pipelineStages.indexOf(opp.stage);
    const nextIdx = Math.max(0, Math.min(pipelineStages.length - 1, (idx === -1 ? 0 : idx) + direction));
    const nextStage = pipelineStages[nextIdx];
    const nextStatus: OpportunityRecord['status'] =
      nextStage === 'Closed Won' ? 'Won' : nextStage === 'Closed Lost' ? 'Lost' : 'Open';
    const nextProb =
      nextStage === 'Closed Won'
        ? 100
        : nextStage === 'Closed Lost'
        ? 0
        : Math.min(95, Math.max(25, Math.round(((nextIdx + 1) / pipelineStages.length) * 100)));

    await updateRecord('opportunities', opp.id, {
      stage: nextStage,
      status: nextStatus,
      probability: nextProb,
    });
    await logAudit('Moved Pipeline Deal', 'Opportunities', `${opp.title} → ${nextStage}`);
    pushToast('Pipeline Updated', `${opp.title} moved to ${nextStage}.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Sales & Partnership Pipeline
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Open pipeline <span className="tabular-data font-semibold text-[#080E1B]">${totalOpen.toLocaleString()}</span> · Closed Won{' '}
            <span className="tabular-data font-semibold text-[#15803D]">${wonValue.toLocaleString()}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white border border-[#E5E7EB] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'kanban' ? 'bg-[#080E1B] text-white' : 'text-[#526075]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'table' ? 'bg-[#080E1B] text-white' : 'text-[#526075]'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" /> Table
            </button>
          </div>
          <button
            type="button"
            onClick={() => setQuickCreateType('opportunity')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New Deal
          </button>
        </div>
      </div>

      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {pipelineStages.map((stage) => {
            const stageDeals = opportunities.filter((o) => o.stage === stage);
            const stageTotal = stageDeals.reduce((s, o) => s + o.value, 0);
            return (
              <div key={stage} className="bg-white border border-[#E5E7EB] rounded-xl p-4 space-y-3">
                <div className="border-b border-[#E5E7EB] pb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#080E1B]">{stage}</span>
                  <span className="tabular-data text-xs font-semibold text-[#394A9A]">
                    ${stageTotal.toLocaleString()}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {stageDeals.length === 0 ? (
                    <p className="text-xs text-[#94A3B8] py-4 text-center">No deals in stage</p>
                  ) : (
                    stageDeals.map((opp) => (
                      <div key={opp.id} className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg p-3.5 space-y-2">
                        <p className="text-sm font-semibold text-[#080E1B] leading-snug">{opp.title}</p>
                        <p className="text-xs text-[#526075]">
                          {opp.orgName || opp.contactName}
                        </p>
                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="tabular-data font-semibold text-[#080E1B]">
                            ${opp.value.toLocaleString()}
                          </span>
                          <span className="tabular-data text-[#526075]">{opp.probability}% prob</span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
                          <button
                            type="button"
                            disabled={pipelineStages.indexOf(opp.stage) <= 0}
                            onClick={() => void moveStage(opp, -1)}
                            className="p-1 rounded hover:bg-white text-[#526075] disabled:opacity-30 cursor-pointer"
                            aria-label="Move to previous stage"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-[11px] text-[#526075] tabular-data">
                            {opp.expectedCloseDate || 'TBD'}
                          </span>
                          <button
                            type="button"
                            disabled={pipelineStages.indexOf(opp.stage) >= pipelineStages.length - 1}
                            onClick={() => void moveStage(opp, 1)}
                            className="p-1 rounded hover:bg-white text-[#394A9A] disabled:opacity-30 cursor-pointer"
                            aria-label="Advance to next stage"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F5F6F8] text-xs font-semibold text-[#526075]">
                  <th className="py-3 px-4">Opportunity</th>
                  <th className="py-3 px-4">Partner / Contact</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4 text-right">Value</th>
                  <th className="py-3 px-4 text-right">Probability</th>
                  <th className="py-3 px-4 text-right">Target Close</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] text-sm">
                {opportunities.map((opp) => (
                  <tr key={opp.id} className="hover:bg-[#F5F6F8]/60">
                    <td className="py-3.5 px-4 font-semibold text-[#080E1B]">{opp.title}</td>
                    <td className="py-3.5 px-4 text-xs text-[#526075]">
                      {opp.orgName || 'Independent'} · {opp.contactName}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={opp.stage}
                        onChange={(e) => {
                          const s = e.target.value;
                          void updateRecord('opportunities', opp.id, {
                            stage: s,
                            status: s === 'Closed Won' ? 'Won' : s === 'Closed Lost' ? 'Lost' : 'Open',
                          });
                        }}
                        className="text-xs border border-[#E5E7EB] rounded-md px-2 py-1 bg-white"
                      >
                        {pipelineStages.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-data font-semibold">
                      ${opp.value.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-data text-xs text-[#526075]">
                      {opp.probability}%
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-data text-xs text-[#526075]">
                      {opp.expectedCloseDate || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
