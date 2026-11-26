import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  FileText,
  Loader2,
  Lock,
  Plus,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { useNexus } from '../../context/NexusContext';
import { formatFirestoreTimestamp } from '../../lib/firebase';
import { DocumentRecord, SupportTicketRecord } from '../../types/nexus';

export function PortalDocuments() {
  const { documents, programs, createRecord, updateRecord, deleteRecord, userProfile, pushToast } = useNexus();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentRecord['category']>('Academic Transcript');
  const [linkedProgram, setLinkedProgram] = useState(programs[0]?.title || 'London Global Youth Summit 2026');
  const [privacyScope, setPrivacyScope] = useState<DocumentRecord['privacyScope']>('Private to Owner & SHL');
  const [fileName, setFileName] = useState('');

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecord('documents', {
      ownerName: userProfile?.displayName || 'SHL Scholar',
      title: title.trim(),
      category,
      fileName: (fileName.trim() || `${title.trim().replace(/\s+/g, '_')}.pdf`).slice(0, 175),
      fileSize: '1.1 MB',
      verificationStatus: 'Pending Review',
      linkedProgram,
      privacyScope,
    });
    pushToast('Added to Secure Wallet', `${title.trim()} encrypted & queued for SHL verification.`, 'success');
    setTitle('');
    setFileName('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
          Secure Document Wallet
        </h1>
        <p className="text-sm text-[#526075] mt-1">
          Store passports, academic transcripts, safeguarding consent forms, and institutional MoUs with granular privacy controls.
        </p>
      </div>

      <form
        onSubmit={handleUpload}
        className="bg-white border border-[#E5E7EB] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#526075] mb-1">Document Title *</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Passport Bio Page" className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#526075] mb-1">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as DocumentRecord['category'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
            <option value="Identity">Identity</option>
            <option value="Academic Transcript">Academic Transcript</option>
            <option value="Consent Form">Consent Form</option>
            <option value="Brochure / MoU">Brochure / MoU</option>
            <option value="Certificate">Certificate</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#526075] mb-1">File Reference</label>
          <input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="document_2026.pdf" className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#526075] mb-1">Privacy Scope</label>
          <select value={privacyScope} onChange={(e) => setPrivacyScope(e.target.value as DocumentRecord['privacyScope'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
            <option value="Private to Owner & SHL">Private to Owner & SHL</option>
            <option value="Institutional Partner Shared">Institutional Partner Shared</option>
          </select>
        </div>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer h-[38px]">
          <Upload className="w-3.5 h-3.5" /> Add Document
        </button>
      </form>

      <div className="bg-white border border-[#E5E7EB] rounded-xl divide-y divide-[#E5E7EB]">
        {documents.map((d) => (
          <div key={d.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-[#394A9A] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#080E1B]">{d.title}</p>
                <p className="text-xs text-[#526075] mt-0.5">
                  {d.category} · <span className="tabular-data">{d.fileName}</span> ({d.fileSize || 'PDF'}) · {d.linkedProgram || 'General'}
                </p>
                <p className="text-xs text-[#394A9A] mt-1 inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" /> {d.privacyScope}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-center">
              <span
                className={`text-xs font-semibold ${
                  d.verificationStatus === 'Verified'
                    ? 'text-[#15803D]'
                    : d.verificationStatus === 'Action Needed'
                    ? 'text-[#B91C1C]'
                    : 'text-[#B45309]'
                }`}
              >
                {d.verificationStatus}
              </span>
              <button
                type="button"
                onClick={() =>
                  void updateRecord('documents', d.id, {
                    privacyScope:
                      d.privacyScope === 'Private to Owner & SHL'
                        ? 'Institutional Partner Shared'
                        : 'Private to Owner & SHL',
                  })
                }
                className="text-xs text-[#394A9A] hover:underline cursor-pointer"
              >
                Toggle Sharing
              </button>
              <button
                type="button"
                onClick={() => void deleteRecord('documents', d.id)}
                className="text-[#526075] hover:text-[#B91C1C] cursor-pointer"
                aria-label={`Delete ${d.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PortalMessages() {
  const { messages, createRecord, askAiAssistant, userProfile, pushToast } = useNexus();
  const [body, setBody] = useState('');
  const [askAiToo, setAskAiToo] = useState(true);
  const [sending, setSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    const text = body.trim();
    setSending(true);
    setBody('');
    try {
      await createRecord('messages', {
        contactName: userProfile?.displayName || 'SHL Member',
        channel: 'portal',
        senderRole: 'customer',
        senderName: userProfile?.displayName || 'You',
        body: text.slice(0, 2950),
        read: true,
      });

      if (askAiToo) {
        const reply = await askAiAssistant(text);
        await createRecord('messages', {
          contactName: userProfile?.displayName || 'SHL Member',
          channel: 'portal',
          senderRole: 'ai',
          senderName: 'SHL AI Advisor (Context-Aware)',
          body: reply.slice(0, 2950),
          read: false,
        });
      } else {
        pushToast('Sent to SHL Team', 'A counselor will reply in this continuous thread.', 'success');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
          Unified Messages & AI SHL Advisor
        </h1>
        <p className="text-sm text-[#526075] mt-1">
          Your Portal, Email, and WhatsApp history lives in one continuous feed—with instant answers from SHL&apos;s live Gemini AI Advisor.
        </p>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col">
        <div className="p-5 space-y-4 max-h-[460px] overflow-y-auto">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-xl p-4 border max-w-2xl ${
                m.senderRole === 'customer'
                  ? 'ml-auto bg-[#080E1B] text-white border-[#080E1B]'
                  : m.senderRole === 'ai'
                  ? 'bg-[#FEF7E0]/65 border-[#F2B528]/60 text-[#080E1B]'
                  : 'bg-[#F5F6F8] border-[#E5E7EB] text-[#080E1B]'
              }`}
            >
              <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
                <span className="font-semibold inline-flex items-center gap-1.5">
                  {m.senderRole === 'ai' && <Bot className="w-3.5 h-3.5 text-[#B45309]" />}
                  {m.senderName}
                </span>
                <span className={`tabular-data text-[11px] ${m.senderRole === 'customer' ? 'text-slate-300' : 'text-[#526075]'}`}>
                  {m.channel.toUpperCase()} · {formatFirestoreTimestamp(m.createdAt)}
                </span>
              </div>
              <p className="text-sm leading-relaxed">{m.body}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-[#E5E7EB] bg-[#F5F6F8] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-[#080E1B] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={askAiToo}
                onChange={(e) => setAskAiToo(e.target.checked)}
                className="accent-[#394A9A]"
              />
              Get instant reply from SHL Live AI Advisor (remembers your active enquiries & tickets)
            </label>
          </div>
          <div className="flex gap-2">
            <input
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Ask about London Summit visa letters, scholarships, Libre schedule, or institutional delegations..."
              className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2.5 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PortalSupport() {
  const { tickets, createRecord, updateRecord, userProfile, pushToast } = useNexus();
  const [showNew, setShowNew] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportTicketRecord['category']>('Registration');
  const [priority, setPriority] = useState<SupportTicketRecord['priority']>('Medium');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isUrgent = priority === 'Urgent' || category === 'Complaint';
    await createRecord('support_tickets', {
      customerName: userProfile?.displayName || 'SHL Member',
      subject: subject.trim(),
      category,
      description: description.trim(),
      priority,
      status: isUrgent ? 'Escalated' : 'Open',
      slaDeadline: new Date(Date.now() + 86400000).toISOString().slice(0, 10) + ' 18:00 IST',
      escalationLevel: isUrgent ? 1 : 0,
      resolutionNotes: isUrgent
        ? 'Automatically escalated to SHL Senior Resolution Desk per our customer-first SLA policy.'
        : 'Received by SHL Support Care team.',
      assignedTo: 'SHL Customer Care',
    });
    pushToast(
      isUrgent ? 'Support Ticket Auto-Escalated' : 'Support Ticket Created',
      'Track transparent resolution updates below.',
      isUrgent ? 'warning' : 'success'
    );
    setSubject('');
    setDescription('');
    setShowNew(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Support & Complaint Resolution
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Transparent SLA tracking, automated issue escalation, and direct visibility into SHL resolution progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNew((p) => !p)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" /> Raise Support Ticket
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-1">
              <label className="block text-xs font-medium text-[#526075] mb-1">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as SupportTicketRecord['category'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
                <option value="Registration">Registration</option>
                <option value="Payments">Payments</option>
                <option value="Academic / Program">Academic / Program</option>
                <option value="Technical">Technical</option>
                <option value="Complaint">Formal Complaint (Auto-Escalates)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526075] mb-1">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as SupportTicketRecord['priority'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent (Auto-Escalates)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526075] mb-1">Subject *</label>
              <input required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Description *</label>
            <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer">
              Submit Support Request
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {tickets.map((t) => (
          <div key={t.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#394A9A]">
                  {t.category} · Priority {t.priority} · Escalation Tier {t.escalationLevel}
                </p>
                <h3 className="text-base font-semibold text-[#080E1B] mt-0.5">{t.subject}</h3>
                <p className="text-xs text-[#526075] tabular-data mt-0.5">
                  SLA Target: {t.slaDeadline || 'Within 24h'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#080E1B]">{t.status}</span>
                {t.status !== 'Resolved' && t.status !== 'Closed' && t.escalationLevel < 2 && (
                  <button
                    type="button"
                    onClick={() =>
                      void updateRecord('support_tickets', t.id, {
                        escalationLevel: Math.min(3, t.escalationLevel + 1),
                        status: 'Escalated',
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-50 text-[#B91C1C] text-xs font-semibold cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> Request Escalation
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm text-[#334155]">{t.description}</p>
            {t.resolutionNotes && (
              <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg p-3 text-xs text-[#080E1B]">
                <strong>SHL Resolution Update:</strong> {t.resolutionNotes}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
