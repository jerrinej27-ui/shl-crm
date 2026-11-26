import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  Download,
  Globe,
  MessageSquarePlus,
  Printer,
  Shield,
  Star,
  ThumbsUp,
  UserPlus,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useNexus } from '../../context/NexusContext';
import { AchievementRecord, FeedbackRecord, LanguageCode } from '../../types/nexus';

export function PortalFeedback() {
  const { feedbackList, programs, createRecord, userProfile, pushToast } = useNexus();
  const [programName, setProgramName] = useState(programs[0]?.title || 'London Global Youth Summit 2026');
  const [category, setCategory] = useState<FeedbackRecord['category']>('Program Quality');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecord('feedback', {
      customerName: userProfile?.displayName || 'SHL Member',
      programName,
      rating,
      category,
      comment: comment.trim(),
      shlResponse: '',
      status: 'Received',
    });
    pushToast('Feedback Submitted', 'Thank you — your feedback directly informs SHL program improvements.', 'success');
    setComment('');
  };

  const copyReferral = () => {
    const code = userProfile?.referralCode || 'SHL-MEMBER26';
    void navigator.clipboard?.writeText(code);
    pushToast('Referral Code Copied', `Share ${code} with peers or partner schools to earn 150 SHL Loyalty Points.`, 'info');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
          Feedback, Referrals & SHL Loyalty
        </h1>
        <p className="text-sm text-[#526075] mt-1">
          Share ratings that lead to real SHL improvements and earn scholar rewards when inviting peers or partner institutions.
        </p>
      </div>

      {/* Referral & Loyalty Card */}
      <div className="bg-[#080E1B] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#F2B528]">SHL Ambassador & Loyalty Rewards</p>
          <h2 className="font-editorial text-2xl font-semibold mt-1">
            {userProfile?.loyaltyPoints || 250} Loyalty Points Available
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Redeem points toward Libre by SHL workshops, summit delegate kits, or fee grants. Earn +150 pts for every referred scholar or school delegation.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="px-4 py-2.5 rounded-lg bg-white/10 border border-white/15 tabular-data text-sm font-semibold text-[#F2B528]">
            {userProfile?.referralCode || 'SHL-MEMBER26'}
          </div>
          <button
            type="button"
            onClick={copyReferral}
            className="px-4 py-2.5 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" /> Copy Code
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4 h-fit">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Share Program Feedback</h2>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Program / Touchpoint</label>
            <select value={programName} onChange={(e) => setProgramName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
              {programs.map((p) => (
                <option key={p.id} value={p.title}>{p.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as FeedbackRecord['category'])} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
              <option value="Program Quality">Program Quality</option>
              <option value="Mentorship">Mentorship</option>
              <option value="Support Experience">Support Experience</option>
              <option value="Portal Usability">Portal Usability</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-1.5 rounded-lg border border-[#E5E7EB] cursor-pointer"
                  aria-label={`Rate ${n} stars`}
                >
                  <Star className={`w-5 h-5 ${n <= rating ? 'fill-[#F2B528] text-[#F2B528]' : 'text-slate-300'}`} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Your Feedback *</label>
            <textarea required rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Tell us what worked brilliantly and what SHL can elevate next..." className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer">
            Submit Feedback
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">Your Submitted Feedback & SHL Actions</h2>
          {feedbackList.map((f) => (
            <div key={f.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#394A9A]">{f.programName} · {f.category}</span>
                <span className="tabular-data font-semibold text-[#D98A16]">{f.rating}/5 ★</span>
              </div>
              <p className="text-sm text-[#334155]">“{f.comment}”</p>
              {f.shlResponse && (
                <div className="bg-[#EEF1FA]/60 border border-[#394A9A]/20 rounded-lg p-3 text-xs text-[#080E1B]">
                  <strong className="text-[#394A9A]">Action Taken by SHL:</strong> {f.shlResponse}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PortalAchievements() {
  const { achievements, communityPosts, createRecord, updateRecord, userProfile, pushToast } = useNexus();
  const [selectedCert, setSelectedCert] = useState<AchievementRecord | null>(null);
  const [mentorTopic, setMentorTopic] = useState('Global Policy & University Interview Mentorship');
  const [postTitle, setPostTitle] = useState('');
  const [postTopic, setPostTopic] = useState('London Summit Prep');
  const [postBody, setPostBody] = useState('');

  const requestMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecord('achievements', {
      studentName: userProfile?.displayName || 'SHL Scholar',
      title: mentorTopic.trim(),
      kind: 'mentor',
      issuerOrMentor: 'SHL Global Mentorship Network',
      credentialCode: `SHL-MNT-${Math.floor(100 + Math.random() * 899)}`,
      issuedDate: 'Pending Match',
      status: 'Requested',
      description: 'Mentor connection requested via Student Achievements Hub.',
    });
    pushToast('Mentor Request Submitted', 'SHL Academic Council will match you with a mentor within 48 hours.', 'success');
  };

  const publishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecord('community_posts', {
      isPublished: true,
      authorName: userProfile?.displayName || 'SHL Member',
      authorRole: userProfile?.organization || 'SHL Scholar',
      topic: postTopic,
      title: postTitle.trim(),
      body: postBody.trim(),
      likesCount: 1,
      repliesCount: 0,
    });
    pushToast('Discussion Published', 'Shared with the SHL Global Community.', 'success');
    setPostTitle('');
    setPostBody('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
          Achievements, Verified Certificates, Mentors & Community
        </h1>
        <p className="text-sm text-[#526075] mt-1">
          Download verified SHL credentials, connect with policy mentors, and engage with fellow delegates and educators.
        </p>
      </div>

      {/* Certificates & Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {achievements.map((a) => (
          <div key={a.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-[#394A9A] capitalize">{a.kind}</span>
                <span className="tabular-data text-[#526075]">{a.credentialCode}</span>
              </div>
              <h3 className="font-editorial text-lg font-semibold text-[#080E1B]">{a.title}</h3>
              <p className="text-xs text-[#526075] mt-1">{a.issuerOrMentor} · {a.issuedDate || 'Active'}</p>
              <p className="text-xs text-[#334155] mt-2 leading-relaxed">{a.description}</p>
            </div>
            <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#15803D] inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {a.status}
              </span>
              {a.kind === 'certificate' && (
                <button
                  type="button"
                  onClick={() => setSelectedCert(a)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F2B528] text-[#080E1B] text-xs font-semibold cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" /> View Certificate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Mentor Connection Request + Community Discussions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={requestMentor} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B] flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#394A9A]" /> Request an SHL Mentor Match
            </h2>
            <input
              required
              value={mentorTopic}
              onChange={(e) => setMentorTopic(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg"
            />
            <button type="submit" className="w-full py-2 rounded-lg bg-[#080E1B] text-white text-xs font-semibold cursor-pointer">
              Request Mentor Connection
            </button>
          </form>

          <form onSubmit={publishPost} className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-3">
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B] flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[#D98A16]" /> Start a Community Discussion
            </h2>
            <select value={postTopic} onChange={(e) => setPostTopic(e.target.value)} className="w-full px-3 py-2 text-xs border border-[#E5E7EB] rounded-lg bg-white">
              <option>London Summit Prep</option>
              <option>MUN & Policy Strategy</option>
              <option>Institutional Partners</option>
              <option>Libre by SHL Study Circle</option>
            </select>
            <input required value={postTitle} onChange={(e) => setPostTitle(e.target.value)} placeholder="Discussion headline..." className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
            <textarea required rows={3} value={postBody} onChange={(e) => setPostBody(e.target.value)} placeholder="Share a question, resource, or summit tip with the community..." className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
            <button type="submit" className="w-full py-2 rounded-lg bg-[#F2B528] text-[#080E1B] text-xs font-semibold cursor-pointer">
              Publish to Community
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B]">SHL Global Community Discussions</h2>
          <div className="divide-y divide-[#E5E7EB]">
            {communityPosts.map((post) => (
              <div key={post.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#526075]">
                  <span className="font-semibold text-[#394A9A]">{post.topic}</span>
                  <span>{post.authorName} · {post.authorRole}</span>
                </div>
                <h3 className="text-base font-semibold text-[#080E1B]">{post.title}</h3>
                <p className="text-sm text-[#334155] leading-relaxed">{post.body}</p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => void updateRecord('community_posts', post.id, { likesCount: post.likesCount + 1 })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526075] hover:text-[#394A9A] cursor-pointer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> Helpful (<span className="tabular-data">{post.likesCount}</span>)
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Printable Official SHL Certificate Modal */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 bg-[#080E1B]/65 flex items-center justify-center p-4"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="max-w-2xl w-full bg-white border-4 border-[#080E1B] rounded-2xl p-8 text-center space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-semibold tracking-[0.2em] text-[#394A9A]">
              SOCIAL HOUSE LEARNING · OFFICIAL CREDENTIAL
            </p>
            <h2 className="font-editorial text-3xl font-bold text-[#080E1B]">{selectedCert.title}</h2>
            <p className="text-sm text-[#526075]">Presented with distinction to</p>
            <p className="font-editorial text-2xl font-semibold text-[#080E1B] border-b border-[#F2B528] pb-2 inline-block px-8">
              {selectedCert.studentName}
            </p>
            <p className="text-sm text-[#334155] max-w-lg mx-auto leading-relaxed">{selectedCert.description}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-3">
              <QRCodeSVG value={`SHL-VERIFY:${selectedCert.credentialCode}`} size={84} fgColor="#080E1B" />
              <div className="text-left text-xs text-[#526075] space-y-1">
                <p><strong>Issuer:</strong> {selectedCert.issuerOrMentor}</p>
                <p><strong>Credential ID:</strong> <span className="tabular-data text-[#080E1B]">{selectedCert.credentialCode}</span></p>
                <p><strong>Issued:</strong> {selectedCert.issuedDate || '2026'}</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-lg bg-[#F2B528] text-[#080E1B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="px-4 py-2.5 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#526075] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PortalProfile() {
  const { userProfile, updateUserSettings, enquiries, registrations, documents, pushToast } = useNexus();

  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [organization, setOrganization] = useState(userProfile?.organization || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [language, setLanguage] = useState<LanguageCode>(userProfile?.language || 'en');
  const [largeText, setLargeText] = useState(Boolean(userProfile?.largeText));
  const [highContrast, setHighContrast] = useState(Boolean(userProfile?.highContrast));
  const [reducedMotion, setReducedMotion] = useState(Boolean(userProfile?.reducedMotion));
  const [consentEmail, setConsentEmail] = useState(userProfile?.consentEmail !== false);
  const [consentWhatsapp, setConsentWhatsapp] = useState(userProfile?.consentWhatsapp !== false);
  const [cap, setCap] = useState(userProfile?.notificationCapWeekly ?? 5);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserSettings({
        displayName: displayName.trim() || userProfile?.displayName || 'SHL Member',
        organization: organization.trim(),
        phone: phone.trim(),
        language,
        largeText,
        highContrast,
        reducedMotion,
        consentEmail,
        consentWhatsapp,
        notificationCapWeekly: Number(cap),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportMyData = () => {
    const bundle = {
      profile: userProfile,
      enquiriesCount: enquiries.length,
      registrationsCount: registrations.length,
      documentsCount: documents.length,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shl-nexus-my-data-export.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Personal Data Exported', 'Downloaded your SHL privacy portability archive.', 'info');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#080E1B]">
            Profile, Multilingual, Accessibility & Privacy Controls
          </h1>
          <p className="text-sm text-[#526075] mt-1">
            Personalize your language, visual accessibility, and channel consent settings. Preferences sync directly with SHL CRM.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold cursor-pointer self-start disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save All Preferences'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Identity & Multilingual */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <h2 className="font-editorial text-lg font-semibold text-[#080E1B] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#394A9A]" /> Identity & Portal Language
          </h2>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Full Name</label>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">School / College / Organization</label>
            <input value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Phone / WhatsApp</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526075] mb-1">Portal Language</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)} className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white">
              <option value="en">English (Global)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="es">Español (Spanish)</option>
              <option value="fr">Français (French)</option>
            </select>
          </div>
        </div>

        {/* Accessibility & Consent */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-[#080E1B] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#15803D]" /> Accessibility & Privacy Consent
            </h2>
            <p className="text-xs text-[#526075] mt-0.5">
              Prevent notification fatigue and control exactly how SHL communicates with you.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between py-2 border-b border-[#E5E7EB] cursor-pointer">
              <span>Larger Readable Typography</span>
              <input type="checkbox" checked={largeText} onChange={(e) => setLargeText(e.target.checked)} className="accent-[#394A9A] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between py-2 border-b border-[#E5E7EB] cursor-pointer">
              <span>High-Contrast Borders & Text</span>
              <input type="checkbox" checked={highContrast} onChange={(e) => setHighContrast(e.target.checked)} className="accent-[#394A9A] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between py-2 border-b border-[#E5E7EB] cursor-pointer">
              <span>Reduce Motion & Transitions</span>
              <input type="checkbox" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} className="accent-[#394A9A] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between py-2 border-b border-[#E5E7EB] cursor-pointer">
              <span>Email Program Updates & Briefs</span>
              <input type="checkbox" checked={consentEmail} onChange={(e) => setConsentEmail(e.target.checked)} className="accent-[#394A9A] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between py-2 border-b border-[#E5E7EB] cursor-pointer">
              <span>WhatsApp Reminders & Alerts</span>
              <input type="checkbox" checked={consentWhatsapp} onChange={(e) => setConsentWhatsapp(e.target.checked)} className="accent-[#394A9A] w-4 h-4" />
            </label>

            <div className="pt-1">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-[#526075]">Weekly Notification Limit (Anti-Fatigue Cap)</span>
                <span className="tabular-data font-semibold text-[#080E1B]">{cap} / week</span>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                value={cap}
                onChange={(e) => setCap(Number(e.target.value))}
                className="w-full accent-[#394A9A]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#E5E7EB] flex justify-end">
            <button
              type="button"
              onClick={handleExportMyData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] hover:bg-[#F5F6F8] text-xs font-semibold text-[#080E1B] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#394A9A]" /> Download My Data (JSON)
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
