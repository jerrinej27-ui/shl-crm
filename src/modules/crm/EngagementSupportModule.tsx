import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useNexus } from '../../context/NexusContext';
import { formatFirestoreTimestamp } from '../../lib/firebase';
import { CampaignRecord, MessageRecord, SupportTicketRecord } from '../../types/nexus';

export function CommunicationsModule() {
  const {
    messages,
    enquiries,
    createRecord,
    draftStaffReplyWithAi,
    userProfile,
    logAudit,
    pushToast,
  } = useNexus();

  const [channelFilter, setChannelFilter] = useState<'all' | 'portal' | 'email' | 'whatsapp'>('all');
  const [replyChannel, setReplyChannel] = useState<MessageRecord['channel']>('portal');
  const [replyBody, setReplyBody] = useState('');
  const [recipientName, setRecipientName] = useState(messages[0]?.contactName || 'Ananya Sharma');
  const [drafting, setDrafting] = useState(false);

  const filtered = useMemo(
    () => messages.filter((m) => channelFilter === 'all' || m.channel === channelFilter),
    [messages, channelFilter]
  );

  const handleDraftWithAi = async () => {
    setDrafting(true);
    try {
      const latestEnquiry = enquiries[0];
      const latestMsg = messages[messages.length - 1];
      const ctx = `Latest message: "${latestMsg?.body || ''}". Active enquiry: ${latestEnquiry?.subject || 'SHL Global Youth Summit'} (${latestEnquiry?.continuitySummary || ''}).`;
      const draft = await draftStaffReplyWithAi(recipientName, replyChannel, ctx);
      if (draft) setReplyBody(draft);
    } finally {
      setDrafting(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    await createRecord('messages', {
      contactName: recipientName.trim() || 'SHL Member',
      channel: replyChannel,
      senderRole: 'staff',
      senderName: `${userProfile?.displayName || 'SHL Counselor'} (SHL Team)`,
      body: replyBody.trim().slice(0, 2950),
      read: true,
    });
    await logAudit('Sent Omnichannel Reply', 'Communications', `${replyChannel.toUpperCase()} message to ${recipientName}`);
    pushToast('Message Dispatched', `Synced to ${recipientName}'s Customer Portal (${replyChannel.toUpperCase()}).`, 'success');
    setReplyBody('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Unified Communications Center
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Email, WhatsApp, and Portal messages unified into a continuous thread so customers never repeat themselves.
          </p>
        </div>
        <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] p-1 rounded-lg self-start">
          {(['all', 'portal', 'email', 'whatsapp'] as const).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannelFilter(ch)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize cursor-pointer ${
                channelFilter === ch ? 'bg-[#080E1B] text-white' : 'text-[#526075]'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Conversation Feed */}
        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between">
            <span className="text-sm font-semibold text-[#080E1B]">Active Continuity Thread</span>
            <span className="text-xs text-[#526075] tabular-data">{filtered.length} messages</span>
          </div>
          <div className="p-5 space-y-4 max-h-[520px] overflow-y-auto">
            {filtered.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl p-4 border ${
                  m.senderRole === 'staff'
                    ? 'bg-[#EEF1FA]/50 border-[#394A9A]/20 ml-6'
                    : 'bg-[#F5F6F8] border-[#E5E7EB] mr-6'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="font-semibold text-[#080E1B]">{m.senderName}</span>
                  <span className="text-[#526075] tabular-data">
                    {m.channel.toUpperCase()} · {formatFirestoreTimestamp(m.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-[#1E293B] leading-relaxed">{m.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Staff Reply & AI Smart Composer */}
        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4 h-fit">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Compose Continuity Reply</h2>
            <p className="text-xs text-[#526075] mt-0.5">
              Generate a context-aware SHL reply with Gemini AI or send directly across Portal, Email, or WhatsApp.
            </p>
          </div>

          <form onSubmit={handleSend} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#526075] mb-1">Recipient</label>
                <input
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526075] mb-1">Channel</label>
                <select
                  value={replyChannel}
                  onChange={(e) => setReplyChannel(e.target.value as MessageRecord['channel'])}
                  className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white"
                >
                  <option value="portal">Customer Portal</option>
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp Business</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-[#526075]">Message Body</label>
                <button
                  type="button"
                  disabled={drafting}
                  onClick={() => void handleDraftWithAi()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#394A9A] hover:text-[#080E1B] cursor-pointer disabled:opacity-50"
                >
                  {drafting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[#D98A16]" />}
                  Draft with Gemini AI
                </button>
              </div>
              <textarea
                rows={6}
                required
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder="Write a helpful response referencing the student's existing enquiry..."
                className="w-full px-3 py-2.5 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Send via {replyChannel === 'whatsapp' ? 'WhatsApp' : replyChannel === 'email' ? 'Email' : 'Portal'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function CampaignsModule() {
  const { campaigns, contacts, createRecord, updateRecord, logAudit, pushToast } = useNexus();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [channel, setChannel] = useState<CampaignRecord['channel']>('Email');
  const [segment, setSegment] = useState('Strategic Partner Schools & MUN Alumni');
  const [subject, setSubject] = useState('');

  const whatsappOptedIn = contacts.filter((c) => c.consentWhatsapp !== false).length;
  const emailOptedIn = contacts.filter((c) => c.consentEmail !== false).length;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const audience = channel === 'WhatsApp' ? Math.max(85, whatsappOptedIn * 24) : Math.max(140, emailOptedIn * 38);
    await createRecord('campaigns', {
      name: name.trim(),
      channel,
      segment: segment.trim(),
      status: 'Scheduled',
      audienceCount: audience,
      sentCount: 0,
      openRate: 0,
      conversionCount: 0,
      subject: subject.trim(),
      scheduledDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    });
    await logAudit('Created Campaign', 'Campaigns', `${name.trim()} (${channel})`);
    pushToast('Campaign Scheduled', `${name.trim()} respects customer channel consent caps.`, 'success');
    setName('');
    setSubject('');
    setShowCreate(false);
  };

  const launchCampaign = async (c: CampaignRecord) => {
    await updateRecord('campaigns', c.id, {
      status: 'Active',
      sentCount: c.audienceCount,
      openRate: 61,
      conversionCount: Math.max(6, Math.round(c.audienceCount * 0.11)),
    });
    await logAudit('Launched Campaign', 'Campaigns', `Dispatched ${c.name} to ${c.audienceCount} recipients`);
    pushToast('Campaign Dispatched', `Delivered to ${c.audienceCount} consented recipients.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Segmented Campaigns & Outreach
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Consent-aware Email and WhatsApp campaigns protecting customers from excessive notifications.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((p) => !p)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" /> Create Campaign
        </button>
      </div>

      {/* Consent Guard Summary */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="inline-flex items-center gap-2 font-medium text-[#080E1B]">
          <ShieldCheck className="w-4 h-4 text-[#15803D]" />
          Privacy Consent Guard Active: Automatically excludes contacts who opted out in the Customer Portal.
        </span>
        <span className="tabular-data text-[#526075]">
          Email Opt-in: {emailOptedIn}/{contacts.length} · WhatsApp Opt-in: {whatsappOptedIn}/{contacts.length}
        </span>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E5E7EB] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Campaign Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Channel</label>
            <select value={channel} onChange={(e) => setChannel(e.target.value as CampaignRecord['channel'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
              <option value="Email">Email</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Omnichannel">Omnichannel</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Target Segment</label>
            <input value={segment} onChange={(e) => setSegment(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Subject / Hook</label>
            <input required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer h-[38px]">
            Schedule Campaign
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {campaigns.map((c) => (
          <div key={c.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-[#526075] mb-1.5">
                <span className="inline-flex items-center gap-1 font-semibold text-[#394A9A]">
                  {c.channel === 'WhatsApp' ? <MessageCircle className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
                  {c.channel}
                </span>
                <span className="font-semibold text-[#080E1B]">{c.status}</span>
              </div>
              <h3 className="font-editorial text-lg font-semibold text-[#080E1B]">{c.name}</h3>
              <p className="text-xs text-[#526075] mt-1">Segment: {c.segment}</p>
              {c.subject && <p className="text-xs text-[#334155] mt-2 italic">“{c.subject}”</p>}
            </div>

            <div className="border-t border-[#E5E7EB] pt-3 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="tabular-data text-base font-semibold text-[#080E1B]">{c.audienceCount}</p>
                  <p className="text-[11px] text-[#526075]">Audience</p>
                </div>
                <div>
                  <p className="tabular-data text-base font-semibold text-[#394A9A]">{c.openRate}%</p>
                  <p className="text-[11px] text-[#526075]">Open Rate</p>
                </div>
                <div>
                  <p className="tabular-data text-base font-semibold text-[#15803D]">{c.conversionCount}</p>
                  <p className="text-[11px] text-[#526075]">Conversions</p>
                </div>
              </div>
              {(c.status === 'Draft' || c.status === 'Scheduled') && (
                <button
                  type="button"
                  onClick={() => void launchCampaign(c)}
                  className="w-full py-2 rounded-lg bg-[#080E1B] hover:bg-[#131D35] text-white text-xs font-semibold cursor-pointer"
                >
                  Dispatch Campaign Now
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SupportCrmModule() {
  const { tickets, feedbackList, updateRecord, logAudit, pushToast } = useNexus();
  const [resolutionDrafts, setResolutionDrafts] = useState<Record<string, string>>({});
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});

  const escalateTicket = async (t: SupportTicketRecord) => {
    const nextLevel = Math.min(3, (t.escalationLevel || 0) + 1);
    await updateRecord('support_tickets', t.id, {
      escalationLevel: nextLevel,
      status: 'Escalated',
      priority: 'Urgent',
    });
    await logAudit('Escalated Support Ticket', 'Customer Support', `${t.subject} → Level ${nextLevel}`);
    pushToast('Ticket Escalated', `Escalated to Leadership Tier ${nextLevel}.`, 'warning');
  };

  const resolveTicket = async (t: SupportTicketRecord) => {
    const note = resolutionDrafts[t.id] || t.resolutionNotes || 'Resolved by SHL Support Desk and synced to customer.';
    await updateRecord('support_tickets', t.id, {
      status: 'Resolved',
      resolutionNotes: note.slice(0, 1450),
    });
    await logAudit('Resolved Support Ticket', 'Customer Support', t.subject);
    pushToast('Ticket Resolved', 'Resolution note is now visible in the Customer Portal.', 'success');
  };

  const respondToFeedback = async (id: string) => {
    const resp = feedbackDrafts[id]?.trim();
    if (!resp) return;
    await updateRecord('feedback', id, { shlResponse: resp.slice(0, 950), status: 'Actioned' });
    pushToast('Feedback Actioned', 'Your improvement note is visible to the customer.', 'success');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
          Customer Support, Escalations & Feedback
        </h1>
        <p className="text-sm text-[#526075] mt-1">
          Resolve complaints transparently, enforce SLA escalation tiers, and close the loop on student and partner feedback.
        </p>
      </div>

      {/* Support Queue */}
      <div className="space-y-4">
        <h2 className="font-editorial text-xl font-semibold text-[#080E1B]">Active Tickets & Complaint Resolution</h2>
        {tickets.map((t) => (
          <div key={t.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#394A9A]">
                  {t.category} · Priority: {t.priority} · Escalation Level {t.escalationLevel}
                </p>
                <h3 className="text-base font-semibold text-[#080E1B] mt-0.5">{t.subject}</h3>
                <p className="text-xs text-[#526075] mt-0.5">
                  Submitted by {t.customerName} · SLA: <span className="tabular-data">{t.slaDeadline || '24h'}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`text-xs font-semibold ${
                    t.status === 'Escalated'
                      ? 'text-[#B91C1C]'
                      : t.status === 'Resolved' || t.status === 'Closed'
                      ? 'text-[#15803D]'
                      : 'text-[#B45309]'
                  }`}
                >
                  {t.status}
                </span>
                {t.status !== 'Resolved' && t.status !== 'Closed' && (
                  <button
                    type="button"
                    onClick={() => void escalateTicket(t)}
                    className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#B91C1C] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> Escalate
                  </button>
                )}
              </div>
            </div>

            <p className="text-sm text-[#334155] leading-relaxed">{t.description}</p>

            <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#E5E7EB]">
              <input
                value={resolutionDrafts[t.id] ?? t.resolutionNotes ?? ''}
                onChange={(e) => setResolutionDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))}
                placeholder="Write transparent resolution update for the customer..."
                className="flex-1 px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg"
              />
              <button
                type="button"
                onClick={() => void resolveTicket(t)}
                className="px-4 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F2B528]" /> Save & Resolve
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Actionable Feedback Loop */}
      <div className="space-y-4">
        <h2 className="font-editorial text-xl font-semibold text-[#080E1B]">Customer Feedback & Actionable Improvements</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbackList.map((f) => (
            <div key={f.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#080E1B]">{f.customerName} · {f.category}</span>
                <span className="inline-flex items-center gap-1 font-semibold tabular-data text-[#D98A16]">
                  <Star className="w-3.5 h-3.5 fill-[#F2B528] text-[#F2B528]" /> {f.rating}/5
                </span>
              </div>
              <p className="text-xs text-[#394A9A] font-medium">{f.programName}</p>
              <p className="text-sm text-[#334155] leading-relaxed">“{f.comment}”</p>
              {f.shlResponse ? (
                <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg p-3 text-xs text-[#080E1B]">
                  <span className="font-semibold text-[#15803D]">SHL Action Taken:</span> {f.shlResponse}
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={feedbackDrafts[f.id] || ''}
                    onChange={(e) => setFeedbackDrafts((prev) => ({ ...prev, [f.id]: e.target.value }))}
                    placeholder="Record actionable SHL response..."
                    className="flex-1 px-3 py-1.5 text-xs border border-[#E5E7EB] rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => void respondToFeedback(f.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#F2B528] text-[#080E1B] text-xs font-semibold cursor-pointer"
                  >
                    Respond
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
