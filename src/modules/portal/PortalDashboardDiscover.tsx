import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Compass,
  Loader2,
  MapPin,
  MessageSquare,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { useNexus } from '../../context/NexusContext';
import { getT } from '../../lib/i18n';
import { SHL_IMAGES } from '../../lib/shlAssets';
import { SmartImage } from '../../components/ShlBrandMark';
import { ProgramRecord } from '../../types/nexus';

export function PortalDashboard() {
  const {
    userProfile,
    previewRole,
    enquiries,
    registrations,
    tasks,
    achievements,
    programs,
    setActivePortalModule,
    setQuickCreateType,
  } = useNexus();

  const t = getT(userProfile?.language);

  // Calculate live stage along the 9-step SHL Customer Journey
  const activeStepIndex = useMemo(() => {
    if (achievements.length > 0 && registrations.length > 0) return 7;
    if (registrations.length > 0) return 5;
    if (enquiries.length > 0) return 3;
    return 1;
  }, [achievements.length, registrations.length, enquiries.length]);

  const upcomingAppointments = tasks.filter((x) => x.kind === 'appointment' && x.status !== 'Cancelled');
  const openPromises = enquiries.filter((e) => e.promiseText && !e.promiseFulfilled);

  return (
    <div className="space-y-6">
      {/* Welcoming SHL Deep Navy Banner (Selective Dark Anchor on Airy Light Canvas) */}
      <section className="bg-[#080E1B] text-white rounded-2xl overflow-hidden border border-[#080E1B]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#F2B528] mb-2">
                {previewRole === 'partner'
                  ? 'SHL Institutional Partner Portal · Schools & Colleges'
                  : 'SHL Student & Family Experience Portal'}
              </p>
              <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-white leading-tight">
                {t.welcomeBack}, {userProfile?.displayName?.split(' ')[0] || 'Scholar'}.
              </h1>
              <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
                {previewRole === 'partner'
                  ? 'Coordinate student delegations, track institutional MoU documents, manage inquiries, and monitor cohort achievements in one transparent space.'
                  : 'Explore global summits and fellowships, track your enquiries with full continuity, access your QR digital tickets, and showcase verified SHL credentials.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setActivePortalModule('discover')}
                className="px-4 py-2.5 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold transition-colors cursor-pointer"
              >
                {t.discoverCta}
              </button>
              <button
                type="button"
                onClick={() => setQuickCreateType('enquiry')}
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/15 transition-colors cursor-pointer"
              >
                {t.submitEnquiry}
              </button>
              <button
                type="button"
                onClick={() => setActivePortalModule('appointments')}
                className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/15 transition-colors cursor-pointer"
              >
                {t.bookAppointment}
              </button>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-4 relative min-h-[210px]">
            <SmartImage
              src={previewRole === 'partner' ? SHL_IMAGES.partnerCampus : SHL_IMAGES.londonSummit}
              alt="Social House Learning Global Experience"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080E1B] via-[#080E1B]/40 to-transparent" />
          </div>
        </div>
      </section>

      {/* Complete 9-Stage Customer Journey Stepper */}
      <section className="bg-white border border-[#E5E7EB] rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">{t.journeyTitle}</h2>
            <p className="text-xs text-[#526075] mt-0.5">
              Seamless continuity from discovery through lifelong SHL alumni & partner connection.
            </p>
          </div>
          <span className="tabular-data text-xs font-semibold text-[#394A9A]">
            Stage {activeStepIndex + 1} of 9
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
          {t.journeySteps.map((step, idx) => {
            const done = idx <= activeStepIndex;
            const current = idx === activeStepIndex;
            return (
              <div
                key={step}
                className={`rounded-lg p-2.5 border text-center transition-colors ${
                  current
                    ? 'bg-[#FEF7E0] border-[#F2B528] text-[#080E1B]'
                    : done
                    ? 'bg-[#EEF1FA]/60 border-[#394A9A]/25 text-[#080E1B]'
                    : 'bg-[#F5F6F8] border-[#E5E7EB] text-[#526075]'
                }`}
              >
                <p className="tabular-data text-[11px] font-semibold text-[#394A9A] mb-1">0{idx + 1}</p>
                <p className="text-[11px] font-medium leading-tight">{step}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActivePortalModule('registrations')}
          className="text-left bg-white border border-[#E5E7EB] hover:border-[#394A9A]/40 rounded-xl p-5 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#526075] mb-2">
            <span>{t.registrations}</span>
            <Ticket className="w-4 h-4 text-[#394A9A]" />
          </div>
          <p className="text-2xl font-semibold text-[#080E1B] tabular-data">{registrations.length}</p>
          <p className="text-xs text-[#526075] mt-1">QR digital passes ready</p>
        </button>

        <button
          type="button"
          onClick={() => setActivePortalModule('enquiries')}
          className="text-left bg-white border border-[#E5E7EB] hover:border-[#394A9A]/40 rounded-xl p-5 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#526075] mb-2">
            <span>{t.activeEnquiries}</span>
            <Compass className="w-4 h-4 text-[#D98A16]" />
          </div>
          <p className="text-2xl font-semibold text-[#080E1B] tabular-data">{enquiries.length}</p>
          <p className="text-xs text-[#526075] mt-1">{openPromises.length} active SHL response promise</p>
        </button>

        <button
          type="button"
          onClick={() => setActivePortalModule('appointments')}
          className="text-left bg-white border border-[#E5E7EB] hover:border-[#394A9A]/40 rounded-xl p-5 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#526075] mb-2">
            <span>Counselor Sessions</span>
            <Calendar className="w-4 h-4 text-[#394A9A]" />
          </div>
          <p className="text-2xl font-semibold text-[#080E1B] tabular-data">{upcomingAppointments.length}</p>
          <p className="text-xs text-[#526075] mt-1">
            {upcomingAppointments[0] ? `Next: ${upcomingAppointments[0].dueDate}` : 'Book a 1:1 session'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivePortalModule('achievements')}
          className="text-left bg-white border border-[#E5E7EB] hover:border-[#394A9A]/40 rounded-xl p-5 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-[#526075] mb-2">
            <span>{t.achievements}</span>
            <Award className="w-4 h-4 text-[#D98A16]" />
          </div>
          <p className="text-2xl font-semibold text-[#080E1B] tabular-data">{achievements.length}</p>
          <p className="text-xs text-[#526075] mt-1">
            Loyalty balance: <span className="tabular-data font-medium text-[#080E1B]">{userProfile?.loyaltyPoints || 250} pts</span>
          </p>
        </button>
      </section>

      {/* Active Promises & Featured Opportunities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">SHL Commitments & Continuity</h2>
            <button
              type="button"
              onClick={() => setActivePortalModule('messages')}
              className="text-xs font-semibold text-[#394A9A] inline-flex items-center gap-1 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Open Messages
            </button>
          </div>
          <div className="divide-y divide-[#E5E7EB]">
            {enquiries.slice(0, 3).map((e) => (
              <div key={e.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#080E1B]">{e.subject}</span>
                  <span className="text-[#394A9A] font-medium">{e.status}</span>
                </div>
                <p className="text-xs text-[#526075] mt-1">{e.continuitySummary || e.message}</p>
                {e.promiseText && (
                  <p className="text-xs text-[#15803D] mt-1.5 flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Promise: {e.promiseText} ({e.promiseFulfilled ? 'Completed' : `Due ${e.promiseDueDate}`})
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Featured SHL Opportunities</h2>
            <button
              type="button"
              onClick={() => setActivePortalModule('discover')}
              className="text-xs font-semibold text-[#394A9A] inline-flex items-center gap-1 cursor-pointer"
            >
              Browse All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {programs.slice(0, 3).map((p) => (
              <div key={p.id} className="border border-[#E5E7EB] rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#394A9A]">
                    {p.category} · {p.dateRange}
                  </p>
                  <p className="text-sm font-semibold text-[#080E1B] truncate mt-0.5">{p.title}</p>
                  <p className="text-xs text-[#526075] mt-0.5">{p.location}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePortalModule('discover')}
                  className="px-3.5 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer shrink-0"
                >
                  Explore
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function PortalDiscover() {
  const {
    programs,
    registrations,
    registerForProgram,
    getAiRecommendations,
    submitCustomerEnquiry,
    setActivePortalModule,
    userProfile,
  } = useNexus();
  const t = getT(userProfile?.language);

  const [category, setCategory] = useState('All');
  const [interests, setInterests] = useState('Global diplomacy, Oxford university exposure, public speaking, policy leadership');
  const [goals, setGoals] = useState('Build an international leadership portfolio and connect with global mentors');
  const [aiMatches, setAiMatches] = useState<Array<{ programId: string; matchPercent: number; reason: string }>>([]);
  const [loadingAi, setLoadingAi] = useState(false);
  const [registeringId, setRegisteringId] = useState<string | null>(null);

  const filtered = useMemo(
    () => programs.filter((p) => category === 'All' || p.category === category),
    [programs, category]
  );

  const handleRunAiMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAi(true);
    try {
      const recs = await getAiRecommendations(interests, goals);
      setAiMatches(recs);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleRegister = async (program: ProgramRecord) => {
    setRegisteringId(program.id);
    try {
      await registerForProgram(program);
      setActivePortalModule('registrations');
    } finally {
      setRegisteringId(null);
    }
  };

  const handleQuickEnquire = async (program: ProgramRecord) => {
    await submitCustomerEnquiry({
      programName: program.title,
      subject: `Program Brochure & Eligibility — ${program.title}`,
      message: `I would like detailed syllabus, dates (${program.dateRange}), and scholarship or delegation information for ${program.title}.`,
    });
    setActivePortalModule('enquiries');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
          SHL Student & Partner Opportunity Hub
        </h1>
        <p className="text-sm text-[#526075] mt-1">
          Discover Global Youth Summits, Libre by SHL fellowships, workshops, and institutional delegation partnerships.
        </p>
      </div>

      {/* Live Gemini AI Personalized Program Recommender */}
      <form
        onSubmit={handleRunAiMatch}
        className="bg-[#080E1B] text-white rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#F2B528] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Live Gemini AI Academic & Opportunity Advisor
            </p>
            <h2 className="font-editorial text-xl font-semibold mt-1">
              Get personalized SHL program recommendations
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs text-slate-300 mb-1">Your Interests & Skills</label>
            <input
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-slate-400 focus:outline-none focus:border-[#F2B528]"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs text-slate-300 mb-1">Leadership or Institutional Goal</label>
            <input
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-slate-400 focus:outline-none focus:border-[#F2B528]"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loadingAi}
              className="w-full py-2.5 px-4 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {loadingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {t.aiMatchCta}
            </button>
          </div>
        </div>
      </form>

      {/* Category Filter */}
      <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] p-1 rounded-lg w-fit overflow-x-auto max-w-full">
        {['All', 'Global Summit', 'Libre by SHL', 'Workshop', 'Institutional Program'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
              category === cat ? 'bg-[#080E1B] text-white' : 'text-[#526075] hover:text-[#080E1B]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Program Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((program) => {
          const match = aiMatches.find((m) => m.programId === program.id);
          const alreadyRegistered = registrations.some((r) => r.programId === program.id && r.status !== 'Cancelled');
          const seatsLeft = Math.max(0, program.capacity - program.enrolledCount);
          return (
            <div
              key={program.id}
              className={`bg-white rounded-xl overflow-hidden flex flex-col border ${
                match ? 'border-[#F2B528] ring-1 ring-[#F2B528]/40' : 'border-[#E5E7EB]'
              }`}
            >
              <div className="h-44 relative overflow-hidden">
                <SmartImage src={program.imageUrl} alt={program.title} className="w-full h-full object-cover" fallbackTitle={program.title} />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#394A9A]">{program.category}</span>
                    <span className="tabular-data text-[#526075]">{seatsLeft} seats remaining</span>
                  </div>
                  <h3 className="font-editorial text-lg font-semibold text-[#080E1B] mt-1">{program.title}</h3>
                  <p className="text-xs text-[#526075] mt-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D98A16] shrink-0" />
                    {program.location} · {program.dateRange}
                  </p>
                  <p className="text-xs text-[#334155] mt-2.5 leading-relaxed">{program.summary}</p>

                  {match && (
                    <div className="mt-3 bg-[#FEF7E0] border border-[#F2B528]/50 rounded-lg p-3 text-xs text-[#080E1B]">
                      <p className="font-semibold text-[#92400E] tabular-data">
                        AI Match: {match.matchPercent}% Fit
                      </p>
                      <p className="mt-0.5 text-[#334155]">{match.reason}</p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#526075]">Mentor: {program.mentorName || 'SHL Faculty'}</span>
                    <span className="tabular-data text-sm font-semibold text-[#080E1B]">
                      ${program.fee.toLocaleString()} {program.currency || 'USD'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleQuickEnquire(program)}
                      className="py-2 px-3 rounded-lg border border-[#E5E7EB] hover:bg-[#F5F6F8] text-xs font-semibold text-[#080E1B] cursor-pointer"
                    >
                      Enquire First
                    </button>
                    {alreadyRegistered ? (
                      <button
                        type="button"
                        onClick={() => setActivePortalModule('registrations')}
                        className="py-2 px-3 rounded-lg bg-[#EEF1FA] text-[#394A9A] text-xs font-semibold cursor-pointer"
                      >
                        View QR Ticket
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={registeringId === program.id || seatsLeft === 0}
                        onClick={() => void handleRegister(program)}
                        className="py-2 px-3 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {registeringId === program.id ? 'Registering...' : 'Register Now'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
