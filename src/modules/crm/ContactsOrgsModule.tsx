import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileText,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Shield,
  X,
} from 'lucide-react';
import { useNexus } from '../../context/NexusContext';
import { ContactRecord, OrganizationRecord } from '../../types/nexus';

export function ContactsModule() {
  const {
    contacts,
    enquiries,
    registrations,
    messages,
    documents,
    createRecord,
    updateRecord,
    selectedContact360,
    setSelectedContact360,
    logAudit,
    pushToast,
  } = useNexus();

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newRole, setNewRole] = useState<ContactRecord['roleType']>('Student');
  const [noteDraft, setNoteDraft] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (stageFilter !== 'All' && c.lifecycleStage !== stageFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.email.toLowerCase().includes(q) &&
        !(c.orgName || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [contacts, search, stageFilter]);

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecord('contacts', {
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim(),
      roleType: newRole,
      orgName: newOrg.trim() || 'Independent',
      lifecycleStage: 'Discovery',
      consentEmail: true,
      consentWhatsapp: true,
      loyaltyPoints: 50,
      referralCode: `SHL-${newName.replace(/[^A-Za-z]/g, '').slice(0, 5).toUpperCase()}26`,
      notes: 'Added via Contacts directory.',
      lastInteraction: 'Profile created today',
    });
    await logAudit('Added Contact', 'Contacts', `${newName.trim()} (${newRole})`);
    pushToast('Contact Created', `${newName.trim()} is ready in Customer 360°.`, 'success');
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewOrg('');
    setShowAdd(false);
  };

  const handleSave360Note = async () => {
    if (!selectedContact360 || !noteDraft.trim()) return;
    const updatedNotes = `${selectedContact360.notes || ''}\n[${new Date().toISOString().slice(0, 10)}] ${noteDraft.trim()}`.trim();
    await updateRecord('contacts', selectedContact360.id, {
      notes: updatedNotes.slice(0, 1950),
      lastInteraction: `Counselor note logged · ${new Date().toLocaleDateString()}`,
    });
    setSelectedContact360({ ...selectedContact360, notes: updatedNotes });
    setNoteDraft('');
    pushToast('Note Appended', 'Customer 360° continuity notes updated.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Contacts & Customer 360° Profiles
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Inspect full interaction timelines, lifecycle stages, privacy consent, and continuity notes for every student, parent, and faculty coordinator.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((p) => !p)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          New Contact
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddContact}
          className="bg-white border border-[#E5E7EB] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Full Name *</label>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Email *</label>
            <input
              required
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Institution</label>
            <input
              value={newOrg}
              onChange={(e) => setNewOrg(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Role Type</label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as ContactRecord['roleType'])}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white"
            >
              <option value="Student">Student</option>
              <option value="Parent">Parent</option>
              <option value="Faculty Coordinator">Faculty Coordinator</option>
              <option value="Partner Lead">Partner Lead</option>
            </select>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer h-[38px]"
          >
            Save Contact
          </button>
        </form>
      )}

      {/* Search & Lifecycle Filter */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts by name, email, or school..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
          />
        </div>
        <div className="flex items-center gap-1 bg-[#F5F6F8] p-1 rounded-lg overflow-x-auto">
          {['All', 'Discovery', 'Enquiry', 'Applicant', 'Enrolled', 'Alumni', 'Advocate'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                stageFilter === st ? 'bg-white text-[#080E1B] shadow-xs font-semibold' : 'text-[#526075]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F5F6F8] text-xs font-semibold text-[#526075]">
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Role & Institution</th>
                <th className="py-3 px-4">Lifecycle Stage</th>
                <th className="py-3 px-4">Consent Channels</th>
                <th className="py-3 px-4 text-right">Loyalty Pts</th>
                <th className="py-3 px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F5F6F8]/60">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#080E1B]">{c.name}</p>
                    <p className="text-xs text-[#526075] mt-0.5">
                      {c.email} {c.phone ? `· ${c.phone}` : ''}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-sm text-[#080E1B]">{c.orgName || 'Independent'}</p>
                    <p className="text-xs text-[#526075]">{c.roleType}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={c.lifecycleStage}
                      onChange={(e) =>
                        void updateRecord('contacts', c.id, { lifecycleStage: e.target.value })
                      }
                      className="text-xs font-medium border border-[#E5E7EB] rounded-md px-2 py-1 bg-white"
                    >
                      {['Discovery', 'Enquiry', 'Applicant', 'Enrolled', 'Alumni', 'Advocate'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#526075]">
                    {c.consentEmail !== false ? 'Email Opt-in' : 'Email Off'} ·{' '}
                    <span className={c.consentWhatsapp === false ? 'text-[#B45309] font-medium' : ''}>
                      {c.consentWhatsapp !== false ? 'WhatsApp Opt-in' : 'WhatsApp Opt-out'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-data font-semibold text-[#080E1B]">
                    {c.loyaltyPoints || 0}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedContact360(c)}
                      className="px-3 py-1.5 rounded-lg bg-[#EEF1FA] hover:bg-[#394A9A] text-[#394A9A] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Open 360°
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer 360° Slide-Over Drawer */}
      {selectedContact360 && (
        <div
          className="fixed inset-0 z-50 bg-[#080E1B]/50 flex justify-end"
          onClick={() => setSelectedContact360(null)}
        >
          <div
            className="max-w-xl w-full bg-white h-full shadow-2xl border-l border-[#E5E7EB] overflow-y-auto flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#080E1B] text-white p-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#F2B528] font-medium">Customer 360° Continuity Record</p>
                <h2 className="font-editorial text-2xl font-semibold mt-1">{selectedContact360.name}</h2>
                <p className="text-xs text-slate-300 mt-1">
                  {selectedContact360.roleType} · {selectedContact360.orgName || 'Independent'} · Stage: {selectedContact360.lifecycleStage}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedContact360(null)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              {/* Contact Metadata & Consent */}
              <div className="grid grid-cols-2 gap-4 text-xs border-b border-[#E5E7EB] pb-5">
                <div>
                  <p className="text-[#526075] mb-1">Direct Channels</p>
                  <p className="font-medium text-[#080E1B] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#394A9A]" /> {selectedContact360.email}
                  </p>
                  <p className="text-[#526075] mt-1">{selectedContact360.phone || 'Phone not set'}</p>
                </div>
                <div>
                  <p className="text-[#526075] mb-1">Consent & Loyalty</p>
                  <p className="font-medium text-[#080E1B] flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#15803D]" />
                    Email: {selectedContact360.consentEmail !== false ? 'Yes' : 'No'} · WhatsApp: {selectedContact360.consentWhatsapp !== false ? 'Yes' : 'No'}
                  </p>
                  <p className="text-[#526075] mt-1 tabular-data">
                    Code: {selectedContact360.referralCode || 'SHL-MEMBER'} · {selectedContact360.loyaltyPoints || 0} pts
                  </p>
                </div>
              </div>

              {/* Linked Registrations & Enquiries */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-[#526075]">Linked SHL Registrations & Enquiries</h3>
                <div className="space-y-2">
                  {registrations.slice(0, 2).map((r) => (
                    <div key={r.id} className="border border-[#E5E7EB] rounded-lg p-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-[#080E1B]">{r.programName}</p>
                        <p className="text-[#526075] mt-0.5 tabular-data">Ticket {r.ticketCode} · Progress {r.progressPercent}%</p>
                      </div>
                      <span className="text-[#15803D] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {r.status}
                      </span>
                    </div>
                  ))}
                  {enquiries.slice(0, 2).map((eq) => (
                    <div key={eq.id} className="border border-[#E5E7EB] rounded-lg p-3 text-xs">
                      <p className="font-semibold text-[#080E1B]">{eq.subject}</p>
                      <p className="text-[#526075] mt-0.5">{eq.continuitySummary || eq.message}</p>
                      {eq.promiseText && (
                        <p className="text-[#394A9A] font-medium mt-1">
                          SHL Promise: {eq.promiseText} ({eq.promiseFulfilled ? 'Fulfilled' : `Due ${eq.promiseDueDate}`})
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Communications & Documents */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-[#E5E7EB] rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-[#080E1B] flex items-center gap-1.5 mb-2">
                    <MessageSquare className="w-3.5 h-3.5 text-[#394A9A]" /> Recent Messages ({messages.length})
                  </p>
                  <p className="text-xs text-[#526075] line-clamp-3">
                    {messages[0]?.body || 'No messages logged yet.'}
                  </p>
                </div>
                <div className="border border-[#E5E7EB] rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-[#080E1B] flex items-center gap-1.5 mb-2">
                    <FileText className="w-3.5 h-3.5 text-[#394A9A]" /> Wallet Documents ({documents.length})
                  </p>
                  <p className="text-xs text-[#526075] line-clamp-3">
                    {documents[0] ? `${documents[0].title} (${documents[0].verificationStatus})` : 'No documents uploaded.'}
                  </p>
                </div>
              </div>

              {/* Continuity Notes Editor */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#526075]">Internal Continuity Notes</h3>
                <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg p-3 text-xs text-[#334155] whitespace-pre-line leading-relaxed">
                  {selectedContact360.notes || 'No notes yet.'}
                </div>
                <div className="flex gap-2">
                  <input
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Add counselor handoff note..."
                    className="flex-1 px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSave360Note()}
                    className="px-3.5 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer"
                  >
                    Append Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function OrganizationsModule() {
  const { organizations, createRecord, updateRecord, logAudit, pushToast } = useNexus();
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<OrganizationRecord['type']>('School');
  const [tier, setTier] = useState<OrganizationRecord['tier']>('Institutional');
  const [city, setCity] = useState('New Delhi');
  const [country, setCountry] = useState('India');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return organizations.filter(
      (o) =>
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.type.toLowerCase().includes(q)
    );
  }, [organizations, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecord('organizations', {
      name: name.trim(),
      type,
      tier,
      city: city.trim(),
      country: country.trim(),
      primaryContactName: contactName.trim(),
      primaryContactEmail: contactEmail.trim(),
      activeStudentsCount: 0,
      partnershipStatus: 'Onboarding',
      notes: 'Added to SHL Institutional Partner Registry.',
    });
    await logAudit('Added Partner Organization', 'Organizations', `${name.trim()} (${city})`);
    pushToast('Organization Added', `${name.trim()} registered as an SHL partner.`, 'success');
    setName('');
    setContactName('');
    setContactEmail('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Organizations & Institutional Partners
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Manage partner schools, colleges, universities, NGOs, and corporate alliances across SHL delegations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((p) => !p)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Partner Institution
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#E5E7EB] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Institution Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as OrganizationRecord['type'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
              <option value="School">School</option>
              <option value="College / University">College / University</option>
              <option value="Corporate">Corporate</option>
              <option value="NGO / Foundation">NGO / Foundation</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Tier</label>
            <select value={tier} onChange={(e) => setTier(e.target.value as OrganizationRecord['tier'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
              <option value="Strategic">Strategic</option>
              <option value="Institutional">Institutional</option>
              <option value="Associate">Associate</option>
              <option value="Prospect">Prospect</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">City & Country</label>
            <div className="flex gap-2">
              <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-1/2 px-2.5 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
              <input required value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" className="w-1/2 px-2.5 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Primary Coordinator</label>
            <input value={contactName} onChange={(e) => setContactName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Coordinator Email</label>
            <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer h-[38px]">
            Save Partner
          </button>
        </form>
      )}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter partner schools, universities, or cities..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#394A9A]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((org) => (
          <div key={org.id} className="bg-white border border-[#E5E7EB] rounded-xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-5 h-5 text-[#394A9A] shrink-0" />
                  <div>
                    <h3 className="font-editorial text-lg font-semibold text-[#080E1B]">{org.name}</h3>
                    <p className="text-xs text-[#526075]">
                      {org.type} · {org.tier} Tier · {org.city}, {org.country}
                    </p>
                  </div>
                </div>
                <select
                  value={org.partnershipStatus}
                  onChange={(e) => void updateRecord('organizations', org.id, { partnershipStatus: e.target.value })}
                  className="text-xs font-medium border border-[#E5E7EB] rounded-md px-2 py-1 bg-white"
                >
                  {['Active', 'Onboarding', 'Renewal', 'Prospect'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-[#334155] mt-3 leading-relaxed">{org.notes}</p>
            </div>
            <div className="border-t border-[#E5E7EB] pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#526075]">
              <span>
                Lead Contact: <strong className="text-[#080E1B]">{org.primaryContactName || 'Unassigned'}</strong>
              </span>
              <span className="tabular-data font-semibold text-[#394A9A]">
                {org.activeStudentsCount || 0} active SHL students
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
