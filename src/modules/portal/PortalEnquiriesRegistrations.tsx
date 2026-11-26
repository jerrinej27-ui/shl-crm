import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Plus, Printer, QrCode, UserCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useNexus } from '../../context/NexusContext';
import { formatFirestoreTimestamp } from '../../lib/firebase';
import { RegistrationRecord } from '../../types/nexus';

export function PortalEnquiries() {
  const { enquiries, programs, submitCustomerEnquiry } = useNexus();
  const [showForm, setShowForm] = useState(false);
  const [programName, setProgramName] = useState(programs[0]?.title || 'London Global Youth Summit 2026');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitCustomerEnquiry({ programName, subject, message });
      setSubject('');
      setMessage('');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            My Enquiries & Application Tracking
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Track real-time status, assigned SHL counselors, and commitment promises without ever repeating your requirements.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((p) => !p)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-3.5 h-3.5" /> Submit New Enquiry
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#526075] mb-1">Select SHL Program</label>
              <select
                value={programName}
                onChange={(e) => setProgramName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white"
              >
                {programs.map((p) => (
                  <option key={p.id} value={p.title}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526075] mb-1">Subject *</label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Institutional delegation scholarship or visa guidance"
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Details & Questions *</label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your goals, timeline, and grade/institution so our counselor keeps your context across every channel."
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-[#526075] cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {enquiries.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-10 text-center space-y-3">
            <h3 className="font-editorial text-lg font-semibold text-[#080E1B]">No enquiries yet</h3>
            <p className="text-sm text-[#526075]">Submit your first question about an SHL summit, workshop, or school partnership.</p>
          </div>
        ) : (
          enquiries.map((e) => (
            <div key={e.id} className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#394A9A]">{e.programName}</p>
                  <h3 className="font-editorial text-lg font-semibold text-[#080E1B] mt-0.5">{e.subject}</h3>
                  <p className="text-xs text-[#526075] mt-0.5 tabular-data">
                    Counselor: {e.assignedTo || 'SHL Admissions Desk'} · Logged {formatFirestoreTimestamp(e.createdAt)}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#080E1B] bg-[#EEF1FA] text-[#394A9A] px-3 py-1 rounded-md self-start">
                  {e.status}
                </span>
              </div>

              <p className="text-sm text-[#334155] leading-relaxed">{e.message}</p>

              {e.continuitySummary && (
                <div className="bg-[#F5F6F8] border border-[#E5E7EB] rounded-lg p-3.5 text-xs">
                  <p className="font-semibold text-[#080E1B] mb-0.5">Saved Continuity Context (No Need to Repeat)</p>
                  <p className="text-[#526075]">{e.continuitySummary}</p>
                </div>
              )}

              {e.promiseText && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E7EB] text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#080E1B]">
                    {e.promiseFulfilled ? (
                      <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                    ) : (
                      <Clock className="w-4 h-4 text-[#D98A16]" />
                    )}
                    SHL Promise: {e.promiseText}
                  </span>
                  <span className="tabular-data text-[#526075]">
                    {e.promiseFulfilled ? 'Fulfilled' : `Target Date: ${e.promiseDueDate}`}
                  </span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function PortalRegistrations() {
  const { registrations, setActivePortalModule } = useNexus();
  const [selectedTicket, setSelectedTicket] = useState<RegistrationRecord | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Registrations & Digital Event Tickets
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Access your verified QR delegate passes, check-in status, mentors, and live cohort progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePortalModule('discover')}
          className="px-4 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start"
        >
          Discover More Programs
        </button>
      </div>

      {registrations.length === 0 ? (
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-10 text-center space-y-3">
          <h3 className="font-editorial text-lg font-semibold text-[#080E1B]">No active registrations yet</h3>
          <p className="text-sm text-[#526075]">Register for an SHL summit or workshop to unlock your instant QR digital ticket.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {registrations.map((reg) => (
            <div key={reg.id} className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
              <div className="bg-[#080E1B] text-white px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#F2B528] tabular-data">{reg.ticketCode}</p>
                  <h3 className="font-editorial text-lg font-semibold mt-0.5">{reg.programName}</h3>
                </div>
                <span className="text-xs font-semibold text-[#F2B528] shrink-0">{reg.status}</span>
              </div>

              <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div className="space-y-2 text-xs text-[#526075] flex-1">
                  <p className="text-sm font-semibold text-[#080E1B]">{reg.studentName}</p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#394A9A]" /> {reg.location || 'SHL Venue'} · {reg.dateRange || 'Scheduled'}
                  </p>
                  <p>Mentor: <strong className="text-[#080E1B]">{reg.mentorName || 'SHL Academic Faculty'}</strong></p>
                  <p>Check-In Status: <strong className="text-[#15803D]">{reg.checkInStatus}</strong></p>

                  <div className="pt-2">
                    <div className="flex justify-between mb-1">
                      <span>Program Progress</span>
                      <span className="tabular-data font-semibold text-[#080E1B]">{reg.progressPercent}%</span>
                    </div>
                    <div className="h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                      <div className="h-full bg-[#394A9A]" style={{ width: `${reg.progressPercent}%` }} />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 shrink-0 bg-[#F5F6F8] border border-[#E5E7EB] rounded-xl p-3">
                  <QRCodeSVG
                    value={`SHL-NEXUS-TICKET:${reg.ticketCode}:${reg.studentEmail}`}
                    size={96}
                    fgColor="#080E1B"
                    bgColor="#FFFFFF"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(reg)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#394A9A] hover:text-[#080E1B] cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" /> Full Pass
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Printable Digital Ticket Pass Modal */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 bg-[#080E1B]/60 flex items-center justify-center p-4"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="max-w-md w-full bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#080E1B] text-white p-6 text-center">
              <p className="text-xs text-[#F2B528] font-semibold tracking-wider">SOCIAL HOUSE LEARNING · OFFICIAL DELEGATE PASS</p>
              <h3 className="font-editorial text-2xl font-semibold mt-2">{selectedTicket.programName}</h3>
              <p className="text-xs text-slate-300 mt-1">{selectedTicket.location} · {selectedTicket.dateRange}</p>
            </div>
            <div className="p-6 flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl">
                <QRCodeSVG
                  value={`SHL-NEXUS-TICKET:${selectedTicket.ticketCode}:${selectedTicket.studentEmail}`}
                  size={168}
                  fgColor="#080E1B"
                />
              </div>
              <div>
                <p className="tabular-data text-base font-bold text-[#080E1B]">{selectedTicket.ticketCode}</p>
                <p className="text-sm font-medium text-[#394A9A] mt-0.5">{selectedTicket.studentName}</p>
                <p className="text-xs text-[#526075]">{selectedTicket.orgName || 'Independent Scholar'}</p>
              </div>
              <div className="flex items-center gap-2 w-full pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-lg bg-[#F2B528] text-[#080E1B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2.5 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#526075] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PortalAppointments() {
  const { tasks, createRecord, updateRecord, userProfile, logAudit, pushToast } = useNexus();
  const [topic, setTopic] = useState('London Summit & Oxford Track Counseling');
  const [advisor, setAdvisor] = useState('Rohan Kapoor (Senior Admissions Counselor)');
  const [date, setDate] = useState('2026-12-03');
  const [slot, setSlot] = useState('17:00 IST');
  const [notes, setNotes] = useState('');
  const [booking, setBooking] = useState(false);

  const myAppointments = tasks.filter((t) => t.kind === 'appointment');

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBooking(true);
    try {
      await createRecord('tasks_appointments', {
        kind: 'appointment',
        title: topic.trim(),
        description: notes.trim() || 'Booked via SHL Customer Portal.',
        dueDate: date,
        timeSlot: slot,
        assigneeName: advisor,
        customerName: userProfile?.displayName || 'SHL Member',
        priority: 'Medium',
        status: 'Scheduled',
      });
      await logAudit('Booked Portal Appointment', 'Appointments', `${topic} on ${date} ${slot}`);
      pushToast('Appointment Confirmed', `Booked with ${advisor} for ${date} at ${slot}.`, 'success');
      setNotes('');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
          Counselor & Mentor Appointments
        </h1>
        <p className="text-sm text-[#526075] mt-1">
          Reserve a 1:1 session with SHL program counselors or institutional alliance leads. Bookings sync directly to our team calendar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleBook} className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4 h-fit">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Book a Self-Service Slot</h2>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Consultation Topic</label>
            <input
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">SHL Specialist</label>
            <select
              value={advisor}
              onChange={(e) => setAdvisor(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white"
            >
              <option>Rohan Kapoor (Senior Admissions Counselor)</option>
              <option>Aditi Rao (Libre by SHL & Parent Advisor)</option>
              <option>Priya Nair (Head of Institutional Alliances)</option>
              <option>Dr. Eleanor Vance Desk (Global Summit Mentorship)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#526075] mb-1">Preferred Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526075] mb-1">Time Slot</label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white"
              >
                <option>11:00 IST</option>
                <option>14:30 IST</option>
                <option>17:00 IST</option>
                <option>18:30 IST</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Agenda / Questions</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context so your counselor prepares ahead of time..."
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={booking}
            className="w-full py-2.5 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {booking ? 'Confirming Slot...' : 'Confirm Appointment'}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Your Scheduled Sessions</h2>
          <div className="divide-y divide-[#E5E7EB]">
            {myAppointments.length === 0 ? (
              <p className="text-sm text-[#526075] py-6">No upcoming appointments booked yet.</p>
            ) : (
              myAppointments.map((appt) => (
                <div key={appt.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#080E1B]">{appt.title}</p>
                    <p className="text-xs text-[#526075] mt-1 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-[#394A9A]" /> {appt.assigneeName}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 tabular-data">
                        <Calendar className="w-3.5 h-3.5 text-[#D98A16]" /> {appt.dueDate} {appt.timeSlot}
                      </span>
                    </p>
                    {appt.description && <p className="text-xs text-[#334155] mt-1">{appt.description}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold text-[#394A9A]">{appt.status}</span>
                    {appt.status === 'Scheduled' && (
                      <button
                        type="button"
                        onClick={() => void updateRecord('tasks_appointments', appt.id, { status: 'Cancelled' })}
                        className="px-2.5 py-1 rounded border border-[#E5E7EB] text-xs text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
