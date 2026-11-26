import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { SHL_IMAGES } from './shlAssets';

export async function seedShlStarterData(ownerUid: string, ownerEmail: string, ownerName: string) {
  const batch = writeBatch(db);
  const now = serverTimestamp();

  // 1. Public SHL Programs & Flagship Summits
  const programs = [
    {
      id: 'prog-lgys-2026',
      ownerUid,
      isPublic: true,
      title: 'London Global Youth Summit 2026',
      category: 'Global Summit',
      location: 'London · Oxford · Cambridge, UK',
      dateRange: '14–21 Jul 2026',
      fee: 2450,
      currency: 'USD',
      capacity: 120,
      enrolledCount: 94,
      mentorName: 'Dr. Eleanor Vance (Oxford Policy Fellow)',
      imageUrl: SHL_IMAGES.londonSummit,
      summary: 'Immersive global leadership summit spanning Oxford, Cambridge, and London featuring policy simulations, parliamentary debates, and university admissions briefings.',
      status: 'Filling Fast',
    },
    {
      id: 'prog-ndgys-2026',
      ownerUid,
      isPublic: true,
      title: 'New Delhi Global Youth Summit',
      category: 'Global Summit',
      location: 'IIT Delhi Campus, New Delhi',
      dateRange: '18–20 Dec 2026',
      fee: 145,
      currency: 'USD',
      capacity: 300,
      enrolledCount: 238,
      mentorName: 'Sahil Chopra & Ambassador R. Menon',
      imageUrl: SHL_IMAGES.delhiForum,
      summary: 'Flagship South Asian youth diplomacy and Model United Nations conference convening student leaders, policymakers, and change-makers across six policy councils.',
      status: 'Open',
    },
    {
      id: 'prog-libre-sdg4',
      ownerUid,
      isPublic: true,
      title: 'Libre by SHL: Future-Skills & Policy Fellowship',
      category: 'Libre by SHL',
      location: 'Hybrid · Gurugram & Live Global',
      dateRange: 'Jan – Mar 2027 (8 Weeks)',
      fee: 220,
      currency: 'USD',
      capacity: 180,
      enrolledCount: 112,
      mentorName: 'Meera Krishnan (SDG-4 Curriculum Director)',
      imageUrl: SHL_IMAGES.leadershipWorkshop,
      summary: 'Structured academic mastery and career-readiness fellowship aligned with UN SDG-4 covering public speaking, strategic communications, PR, and research writing.',
      status: 'Open',
    },
    {
      id: 'prog-cgys-2027',
      ownerUid,
      isPublic: true,
      title: 'Chandigarh Youth Leadership & Diplomacy Forum',
      category: 'Workshop',
      location: 'Chandigarh, India',
      dateRange: '12–14 Feb 2027',
      fee: 95,
      currency: 'USD',
      capacity: 150,
      enrolledCount: 78,
      mentorName: 'Arjun Malhotra (Senior Diplomacy Coach)',
      imageUrl: SHL_IMAGES.leadershipWorkshop,
      summary: 'High-intensity 3-day policy negotiation lab, crisis committee simulation, and executive communication workshop designed for high school and college leaders.',
      status: 'Upcoming',
    },
    {
      id: 'prog-inst-alliance',
      ownerUid,
      isPublic: true,
      title: 'Institutional Campus Leadership Delegation',
      category: 'Institutional Program',
      location: 'Partner Schools & Universities',
      dateRange: 'Rolling Academic Terms 2026–27',
      fee: 4800,
      currency: 'USD',
      capacity: 40,
      enrolledCount: 27,
      mentorName: 'Priya Nair (Head of Institutional Alliances)',
      imageUrl: SHL_IMAGES.partnerCampus,
      summary: 'Turnkey custom training, MUN secretariat setup, and international summit delegation partnership crafted for progressive schools, colleges, and NGOs.',
      status: 'Open',
    },
  ];

  programs.forEach((p) => {
    batch.set(doc(db, 'programs', p.id), { ...p, createdAt: now, updatedAt: now });
  });

  // 2. Organizations (Institutional Partners)
  const organizations = [
    {
      id: 'org-dps-rkp',
      ownerUid,
      name: 'Delhi Public School, R.K. Puram',
      type: 'School',
      tier: 'Strategic',
      city: 'New Delhi',
      country: 'India',
      primaryContactName: 'Dr. Kavita Sharma',
      primaryContactEmail: 'kavita.sharma@dpsrkp.edu.in',
      activeStudentsCount: 64,
      partnershipStatus: 'Active',
      notes: 'Sending 24 delegates to London Global Youth Summit 2026 and hosting autumn MUN workshop.',
    },
    {
      id: 'org-st-stephens',
      ownerUid,
      name: "St. Stephen's College Leadership Society",
      type: 'College / University',
      tier: 'Strategic',
      city: 'New Delhi',
      country: 'India',
      primaryContactName: 'Prof. Vikramaditya Sen',
      primaryContactEmail: 'v.sen@ststephens.edu',
      activeStudentsCount: 48,
      partnershipStatus: 'Active',
      notes: 'Co-academic partner for New Delhi Global Youth Summit policy briefs.',
    },
    {
      id: 'org-pathways-gurgaon',
      ownerUid,
      name: 'Pathways World School, Aravali',
      type: 'School',
      tier: 'Institutional',
      city: 'Gurugram',
      country: 'India',
      primaryContactName: 'Ananya Deshmukh',
      primaryContactEmail: 'ananya.d@pathways.in',
      activeStudentsCount: 35,
      partnershipStatus: 'Renewal',
      notes: 'Annual Libre by SHL institutional license renewal scheduled for Q1.',
    },
    {
      id: 'org-sunway-kl',
      ownerUid,
      name: 'Sunway University Student Council',
      type: 'College / University',
      tier: 'Institutional',
      city: 'Kuala Lumpur',
      country: 'Malaysia',
      primaryContactName: 'Daniel Tan',
      primaryContactEmail: 'daniel.tan@sunway.edu.my',
      activeStudentsCount: 29,
      partnershipStatus: 'Onboarding',
      notes: 'Cross-border Southeast Asia delegation onboarding via SHL Malaysia desk.',
    },
  ];

  organizations.forEach((o) => {
    batch.set(doc(db, 'organizations', o.id), { ...o, createdAt: now, updatedAt: now });
  });

  // 3. Leads (with duplicate example for duplicate detector & rich AI context)
  const leads = [
    {
      id: 'lead-aarav-mehta',
      ownerUid,
      name: 'Aarav Mehta',
      email: 'aarav.mehta@dpsrkp.edu.in',
      phone: '+91 98110 44219',
      organization: 'Delhi Public School, R.K. Puram',
      persona: 'Student',
      programInterest: 'London Global Youth Summit 2026',
      source: 'School Referral',
      status: 'Qualified',
      duplicateKey: 'aarav.mehta@dpsrkp.edu.in',
      aiScore: 91,
      aiTier: 'Hot',
      aiRationale: 'Senior MUN President from a Strategic Partner School requesting UK visa dossier and scholarship brochure.',
      aiNextAction: 'Share London Summit delegation fee schedule and schedule parent Q&A within 24 hours.',
      assignedTo: 'Rohan Kapoor',
      notes: 'Attended NDGYS last year; parents ready to confirm early-bird seat once itinerary arrives.',
    },
    {
      id: 'lead-nisha-verma',
      ownerUid,
      name: 'Mrs. Nisha Verma',
      email: 'nisha.verma@gmail.com',
      phone: '+91 98712 88301',
      organization: 'Parent — Modern School Barakhamba',
      persona: 'Parent',
      programInterest: 'Libre by SHL: Future-Skills & Policy Fellowship',
      source: 'WhatsApp Inbound',
      status: 'Contacted',
      duplicateKey: 'nisha.verma@gmail.com',
      aiScore: 78,
      aiTier: 'Warm',
      aiRationale: 'Proactive parent seeking structured weekend public speaking & academic profile building for Grade 11 daughter.',
      aiNextAction: 'Send Libre by SHL syllabus PDF on WhatsApp and offer Saturday counselor slot.',
      assignedTo: 'Aditi Rao',
      notes: 'Prefers WhatsApp updates between 5 PM and 7 PM IST.',
    },
    {
      id: 'lead-modern-school',
      ownerUid,
      name: 'Dr. Sanjay Kulkarni',
      email: 'principal.office@modernschool.net',
      phone: '+91 11 2331 1618',
      organization: 'Modern School, Barakhamba Road',
      persona: 'School / College',
      programInterest: 'Institutional Campus Leadership Delegation',
      source: 'Institutional Outreach',
      status: 'Proposal',
      duplicateKey: 'principal.office@modernschool.net',
      aiScore: 88,
      aiTier: 'Hot',
      aiRationale: 'Decision-maker evaluating a 30-student annual leadership delegation and faculty training MoU.',
      aiNextAction: 'Send revised Institutional MoU with 15% delegation grant before Friday board review.',
      assignedTo: 'Priya Nair',
      notes: 'High annual contract potential; requested sample Oxford summit impact report.',
    },
    {
      id: 'lead-farah-lim',
      ownerUid,
      name: 'Farah Al-Mansoor',
      email: 'farah.almansoor@sunway.edu.my',
      phone: '+60 12-449 8821',
      organization: 'Sunway University',
      persona: 'Student',
      programInterest: 'New Delhi Global Youth Summit',
      source: 'Instagram Campaign',
      status: 'New',
      duplicateKey: 'farah.almansoor@sunway.edu.my',
      aiScore: 68,
      aiTier: 'Warm',
      aiRationale: 'International undergraduate interested in UNHRC committee allocation and travel fellowship.',
      aiNextAction: 'Send international delegate welcome guide and assign Malaysia desk counselor.',
      assignedTo: 'Rohan Kapoor',
      notes: 'Asked about group discount for 4 university debate club peers.',
    },
    {
      id: 'lead-aarav-dup',
      ownerUid,
      name: 'Aarav Mehta (Web Form)',
      email: 'aarav.mehta@dpsrkp.edu.in',
      phone: '+91 98110 44219',
      organization: 'DPS R.K. Puram',
      persona: 'Student',
      programInterest: 'London Global Youth Summit 2026',
      source: 'Website Brochure',
      status: 'New',
      duplicateKey: 'aarav.mehta@dpsrkp.edu.in',
      aiScore: 84,
      aiTier: 'Hot',
      aiRationale: 'Repeat high-intent brochure download matching an existing qualified delegate record.',
      aiNextAction: 'Merge duplicate record with primary Aarav Mehta profile to prevent double outreach.',
      assignedTo: 'Rohan Kapoor',
      notes: 'Auto-flagged by duplicate matcher.',
    },
  ];

  leads.forEach((l) => {
    batch.set(doc(db, 'leads', l.id), { ...l, createdAt: now, updatedAt: now });
  });

  // 4. Contacts (Customer 360)
  const contacts = [
    {
      id: 'cnt-ananya-sharma',
      ownerUid,
      name: 'Ananya Sharma',
      email: 'ananya.sharma@student.edu',
      phone: '+91 98201 33190',
      roleType: 'Student',
      orgName: 'Delhi Public School, R.K. Puram',
      lifecycleStage: 'Enrolled',
      consentEmail: true,
      consentWhatsapp: true,
      loyaltyPoints: 480,
      referralCode: 'SHL-ANANYA26',
      notes: 'Gold delegate alumnus; passionate about international climate policy and Oxford summer track.',
      lastInteraction: 'Confirmed London Summit delegate pass · 2 days ago',
    },
    {
      id: 'cnt-kavita-sharma',
      ownerUid,
      name: 'Dr. Kavita Sharma',
      email: 'kavita.sharma@dpsrkp.edu.in',
      phone: '+91 98100 77211',
      roleType: 'Faculty Coordinator',
      orgName: 'Delhi Public School, R.K. Puram',
      lifecycleStage: 'Advocate',
      consentEmail: true,
      consentWhatsapp: true,
      loyaltyPoints: 950,
      referralCode: 'SHL-DPSRKP',
      notes: 'Coordinates 20+ student delegations annually; prefers formal email briefs + calendar invites.',
      lastInteraction: 'Approved institutional delegation roster · 1 day ago',
    },
    {
      id: 'cnt-rohit-khanna',
      ownerUid,
      name: 'Rohit Khanna',
      email: 'rohit.khanna@pathways.in',
      phone: '+91 98114 55029',
      roleType: 'Parent',
      orgName: 'Pathways World School, Aravali',
      lifecycleStage: 'Applicant',
      consentEmail: true,
      consentWhatsapp: false,
      loyaltyPoints: 150,
      referralCode: 'SHL-ROHIT15',
      notes: 'Opted out of WhatsApp broadcasts; strictly Email communication per privacy preference.',
      lastInteraction: 'Requested installment schedule for Libre Fellowship · 3 days ago',
    },
    {
      id: 'cnt-kabir-gill',
      ownerUid,
      name: 'Kabir Singh Gill',
      email: 'kabir.gill@ststephens.edu',
      phone: '+91 99102 66418',
      roleType: 'Student',
      orgName: "St. Stephen's College Leadership Society",
      lifecycleStage: 'Alumni',
      consentEmail: true,
      consentWhatsapp: true,
      loyaltyPoints: 720,
      referralCode: 'SHL-KABIR72',
      notes: 'Best Delegate at NDGYS; now serving as peer mentor for incoming freshman cohorts.',
      lastInteraction: 'Mentorship match approved · 5 days ago',
    },
  ];

  contacts.forEach((c) => {
    batch.set(doc(db, 'contacts', c.id), { ...c, createdAt: now, updatedAt: now });
  });

  // 5. Opportunities (Sales Pipeline)
  const opportunities = [
    {
      id: 'opp-modern-mou',
      ownerUid,
      title: 'Modern School Annual Leadership MoU (30 Delegates)',
      stage: 'Proposal Sent',
      value: 14500,
      probability: 75,
      contactName: 'Dr. Sanjay Kulkarni',
      orgName: 'Modern School, Barakhamba Road',
      programName: 'Institutional Campus Leadership Delegation',
      expectedCloseDate: '2026-12-12',
      assignedTo: 'Priya Nair',
      status: 'Open',
    },
    {
      id: 'opp-dps-london',
      ownerUid,
      title: 'DPS R.K. Puram — London Global Youth Summit Cohort',
      stage: 'Negotiation',
      value: 36800,
      probability: 90,
      contactName: 'Dr. Kavita Sharma',
      orgName: 'Delhi Public School, R.K. Puram',
      programName: 'London Global Youth Summit 2026',
      expectedCloseDate: '2026-12-05',
      assignedTo: 'Rohan Kapoor',
      status: 'Open',
    },
    {
      id: 'opp-sunway-delegation',
      ownerUid,
      title: 'Sunway University International Delegation (12 Seats)',
      stage: 'Discovery',
      value: 6400,
      probability: 45,
      contactName: 'Daniel Tan',
      orgName: 'Sunway University Student Council',
      programName: 'New Delhi Global Youth Summit',
      expectedCloseDate: '2027-01-15',
      assignedTo: 'Aditi Rao',
      status: 'Open',
    },
    {
      id: 'opp-pathways-libre',
      ownerUid,
      title: 'Pathways Aravali — Libre by SHL Renewal',
      stage: 'Closed Won',
      value: 9200,
      probability: 100,
      contactName: 'Ananya Deshmukh',
      orgName: 'Pathways World School, Aravali',
      programName: 'Libre by SHL: Future-Skills & Policy Fellowship',
      expectedCloseDate: '2026-11-20',
      assignedTo: 'Priya Nair',
      status: 'Won',
    },
  ];

  opportunities.forEach((o) => {
    batch.set(doc(db, 'opportunities', o.id), { ...o, createdAt: now, updatedAt: now });
  });

  // 6. Enquiries (Shared with Customer Portal)
  const enquiries = [
    {
      id: 'enq-lgys-scholarship',
      ownerUid,
      customerName: ownerName || 'Ananya Sharma',
      customerEmail: ownerEmail,
      programName: 'London Global Youth Summit 2026',
      subject: 'Oxford Track Merit Scholarship & Visa Support Letter',
      message: 'Hello SHL team, I am applying for the London Global Youth Summit 2026 and would like guidance on submitting my MUN portfolio for the merit grant and official visa invitation letter.',
      status: 'Counselor Assigned',
      continuitySummary: 'Applicant holds 2 prior MUN Best Delegate awards; requires UK visa support letter by 15 Dec 2026 and prefers Oxford policy committee.',
      promiseText: 'Deliver official scholarship rubric & UK visa checklist within 24 hours',
      promiseDueDate: '2026-11-28',
      promiseFulfilled: false,
      assignedTo: 'Rohan Kapoor',
    },
    {
      id: 'enq-libre-schedule',
      ownerUid,
      customerName: ownerName || 'Ananya Sharma',
      customerEmail: ownerEmail,
      programName: 'Libre by SHL: Future-Skills & Policy Fellowship',
      subject: 'Weekend Cohort Timing & Academic Credit Certificate',
      message: 'Could you confirm whether the Saturday live seminar recordings remain accessible during school exam weeks?',
      status: 'Resolved',
      continuitySummary: 'Confirmed all live seminars are recorded with 90-day replay access and flexible assignment extensions during board exams.',
      promiseText: 'Send full 8-week syllabus calendar & exam-week accommodation policy',
      promiseDueDate: '2026-11-24',
      promiseFulfilled: true,
      assignedTo: 'Aditi Rao',
    },
  ];

  enquiries.forEach((e) => {
    batch.set(doc(db, 'enquiries', e.id), { ...e, createdAt: now, updatedAt: now });
  });

  // 7. Registrations & QR Digital Tickets
  const registrations = [
    {
      id: 'reg-ndgys-001',
      ownerUid,
      studentName: ownerName || 'Ananya Sharma',
      studentEmail: ownerEmail,
      orgName: 'Delhi Public School, R.K. Puram',
      programId: 'prog-ndgys-2026',
      programName: 'New Delhi Global Youth Summit',
      ticketCode: 'SHL-NDGYS-2026-8419',
      status: 'Confirmed',
      checkInStatus: 'Not Checked In',
      progressPercent: 72,
      mentorName: 'Ambassador R. Menon',
      dateRange: '18–20 Dec 2026',
      location: 'IIT Delhi Campus, New Delhi',
    },
    {
      id: 'reg-libre-002',
      ownerUid,
      studentName: ownerName || 'Ananya Sharma',
      studentEmail: ownerEmail,
      orgName: 'Delhi Public School, R.K. Puram',
      programId: 'prog-libre-sdg4',
      programName: 'Libre by SHL: Future-Skills & Policy Fellowship',
      ticketCode: 'SHL-LIBRE-2027-3092',
      status: 'Confirmed',
      checkInStatus: 'Checked In',
      progressPercent: 88,
      mentorName: 'Meera Krishnan',
      dateRange: 'Jan – Mar 2027 (8 Weeks)',
      location: 'Hybrid · Gurugram & Live Global',
    },
  ];

  registrations.forEach((r) => {
    batch.set(doc(db, 'registrations', r.id), { ...r, createdAt: now, updatedAt: now });
  });

  // 8. Tasks, Promises & Appointments
  const tasks = [
    {
      id: 'tsk-visa-promise',
      ownerUid,
      kind: 'promise',
      title: 'Send UK Visa Invitation & Scholarship Rubric to Applicant',
      description: 'Commitment logged on London Global Youth Summit enquiry — deliver before 6 PM IST.',
      dueDate: '2026-11-28',
      timeSlot: '16:00 IST',
      assigneeName: 'Rohan Kapoor',
      customerName: ownerName || 'Ananya Sharma',
      priority: 'High',
      status: 'In Progress',
    },
    {
      id: 'tsk-counselor-appt',
      ownerUid,
      kind: 'appointment',
      title: '1:1 London Summit Portfolio & Track Consultation',
      description: 'Video counseling session covering Oxford policy simulation preparation and scholarship essay.',
      dueDate: '2026-11-30',
      timeSlot: '17:30 IST',
      assigneeName: 'Dr. Eleanor Vance Desk · Rohan Kapoor',
      customerName: ownerName || 'Ananya Sharma',
      priority: 'Medium',
      status: 'Scheduled',
    },
    {
      id: 'tsk-modern-mou',
      ownerUid,
      kind: 'task',
      title: 'Prepare Revised Institutional MoU for Modern School Board',
      description: 'Include 15% delegation grant clause and annual leadership workshop calendar.',
      dueDate: '2026-12-02',
      timeSlot: '11:00 IST',
      assigneeName: 'Priya Nair',
      customerName: 'Dr. Sanjay Kulkarni',
      priority: 'High',
      status: 'Scheduled',
    },
  ];

  tasks.forEach((t) => {
    batch.set(doc(db, 'tasks_appointments', t.id), { ...t, createdAt: now, updatedAt: now });
  });

  // 9. Unified Messages (Email / WhatsApp / Portal)
  const messages = [
    {
      id: 'msg-welcome-1',
      ownerUid,
      contactName: ownerName || 'Ananya Sharma',
      channel: 'portal',
      senderRole: 'staff',
      senderName: 'Rohan Kapoor (SHL Senior Counselor)',
      body: 'Welcome to NEXUS! I reviewed your London Global Youth Summit enquiry and noted your 2 MUN Best Delegate awards. You do not need to re-upload your committee certificates—I have already attached your continuity brief to the scholarship panel.',
      read: true,
    },
    {
      id: 'msg-whatsapp-2',
      ownerUid,
      contactName: ownerName || 'Ananya Sharma',
      channel: 'whatsapp',
      senderRole: 'customer',
      senderName: ownerName || 'Ananya Sharma',
      body: 'Thank you Rohan! That saves so much time. Could we also review the Oxford policy track syllabus during our Nov 30 counseling session?',
      read: true,
    },
    {
      id: 'msg-email-3',
      ownerUid,
      contactName: ownerName || 'Ananya Sharma',
      channel: 'email',
      senderRole: 'staff',
      senderName: 'Aditi Rao (SHL Programs Desk)',
      body: 'Your Digital Ticket (SHL-NDGYS-2026-8419) for the New Delhi Global Youth Summit at IIT Delhi is now active inside your Registrations tab. Delegate check-in opens at 08:30 AM on Dec 18.',
      read: false,
    },
  ];

  messages.forEach((m) => {
    batch.set(doc(db, 'messages', m.id), { ...m, createdAt: now, updatedAt: now });
  });

  // 10. Support Tickets & Escalation
  const tickets = [
    {
      id: 'sup-invoice-01',
      ownerUid,
      customerName: ownerName || 'Ananya Sharma',
      subject: 'Institutional GST Invoice Name Correction for Delegation Receipt',
      category: 'Payments',
      description: 'Need the school trustee billing header updated on our early-bird summit receipt for reimbursement.',
      priority: 'High',
      status: 'In Progress',
      slaDeadline: '2026-11-29 18:00 IST',
      escalationLevel: 1,
      resolutionNotes: 'Finance desk verified school GSTIN; corrected PDF receipt queued for Secure Document Wallet.',
      assignedTo: 'SHL Billing & Care Team',
    },
    {
      id: 'sup-committee-02',
      ownerUid,
      customerName: 'Kabir Singh Gill',
      subject: 'Committee Country Matrix Swap Request — UNSC',
      category: 'Academic / Program',
      description: 'Requesting reassignment from UNEP to UNSC delegation portfolio due to thesis overlap.',
      priority: 'Medium',
      status: 'Resolved',
      slaDeadline: '2026-11-25 14:00 IST',
      escalationLevel: 0,
      resolutionNotes: 'Updated portfolio allocation to UNSC — Republic of Korea and synced updated background guide.',
      assignedTo: 'Academic Secretariat',
    },
  ];

  tickets.forEach((s) => {
    batch.set(doc(db, 'support_tickets', s.id), { ...s, createdAt: now, updatedAt: now });
  });

  // 11. Secure Document Wallet
  const documents = [
    {
      id: 'doc-passport-01',
      ownerUid,
      ownerName: ownerName || 'Ananya Sharma',
      title: 'Student Academic Transcript & MUN Portfolio',
      category: 'Academic Transcript',
      fileName: 'Ananya_Sharma_MUN_Portfolio_2026.pdf',
      fileSize: '1.8 MB',
      verificationStatus: 'Verified',
      linkedProgram: 'London Global Youth Summit 2026',
      privacyScope: 'Private to Owner & SHL',
    },
    {
      id: 'doc-consent-02',
      ownerUid,
      ownerName: ownerName || 'Ananya Sharma',
      title: 'Signed Parent Travel & Safeguarding Consent Form',
      category: 'Consent Form',
      fileName: 'SHL_Safeguarding_Consent_Signed.pdf',
      fileSize: '640 KB',
      verificationStatus: 'Pending Review',
      linkedProgram: 'New Delhi Global Youth Summit',
      privacyScope: 'Private to Owner & SHL',
    },
    {
      id: 'doc-mou-03',
      ownerUid,
      ownerName: 'Delhi Public School, R.K. Puram',
      title: 'SHL Institutional Alliance MoU 2026–2027',
      category: 'Brochure / MoU',
      fileName: 'SHL_DPSRKP_Partner_MoU_2026.pdf',
      fileSize: '2.4 MB',
      verificationStatus: 'Verified',
      linkedProgram: 'Institutional Campus Leadership Delegation',
      privacyScope: 'Institutional Partner Shared',
    },
  ];

  documents.forEach((d) => {
    batch.set(doc(db, 'documents', d.id), { ...d, createdAt: now, updatedAt: now });
  });

  // 12. Campaigns
  const campaigns = [
    {
      id: 'cmp-lgys-earlybird',
      ownerUid,
      name: 'London Global Youth Summit — Early Scholar Wave',
      channel: 'Omnichannel',
      segment: 'MUN Alumni & Strategic Partner Schools',
      status: 'Active',
      audienceCount: 420,
      sentCount: 398,
      openRate: 64,
      conversionCount: 47,
      subject: 'Represent your institution at Oxford & London this July',
      scheduledDate: '2026-11-20',
    },
    {
      id: 'cmp-libre-parents',
      ownerUid,
      name: 'Libre by SHL — Parent Future-Skills Briefing',
      channel: 'Email',
      segment: 'Opted-in Parents (Grades 9–12)',
      status: 'Completed',
      audienceCount: 280,
      sentCount: 274,
      openRate: 58,
      conversionCount: 31,
      subject: 'Equipping Grade 9–12 leaders with global communication & policy mastery',
      scheduledDate: '2026-11-10',
    },
    {
      id: 'cmp-ndgys-countdown',
      ownerUid,
      name: 'NDGYS IIT Delhi — Delegate Check-in & QR Pass Reminder',
      channel: 'WhatsApp',
      segment: 'Confirmed NDGYS Delegates (WhatsApp Consent Only)',
      status: 'Scheduled',
      audienceCount: 238,
      sentCount: 0,
      openRate: 0,
      conversionCount: 0,
      subject: 'Your IIT Delhi Delegate QR Pass & Committee Guide',
      scheduledDate: '2026-12-10',
    },
  ];

  campaigns.forEach((c) => {
    batch.set(doc(db, 'campaigns', c.id), { ...c, createdAt: now, updatedAt: now });
  });

  // 13. Automations
  const automations = [
    {
      id: 'auto-enquiry-score',
      ownerUid,
      name: 'Auto-Score & Route Global Summit Enquiries',
      trigger: 'New Customer Enquiry Submitted',
      condition: 'Program contains "Global Youth Summit"',
      action: 'Create Qualified Lead + Assign Senior Counselor + Log 24h Promise',
      isActive: true,
      runsCount: 142,
      lastRunSummary: 'Routed London Summit enquiry to Rohan Kapoor with 24h SLA promise.',
    },
    {
      id: 'auto-sla-escalate',
      ownerUid,
      name: 'Automated Support Complaint Escalation',
      trigger: 'Support Ticket Priority = Urgent or Complaint',
      condition: 'Unresolved > 12 Hours',
      action: 'Escalate to Level 2 Leadership + Notify Customer Proactively',
      isActive: true,
      runsCount: 19,
      lastRunSummary: 'Escalated GST billing ticket to Level 1 Finance Lead.',
    },
    {
      id: 'auto-consent-guard',
      ownerUid,
      name: 'Notification Fatigue & Privacy Consent Guard',
      trigger: 'Campaign Dispatch Queued',
      condition: 'Contact WhatsApp Consent = False or Weekly Cap Reached',
      action: 'Suppress WhatsApp Message & Respect Channel Preference',
      isActive: true,
      runsCount: 86,
      lastRunSummary: 'Suppressed 14 WhatsApp sends honoring parent privacy preferences.',
    },
  ];

  automations.forEach((a) => {
    batch.set(doc(db, 'automations', a.id), { ...a, createdAt: now, updatedAt: now });
  });

  // 14. Feedback & Ratings
  const feedback = [
    {
      id: 'fb-ndgys-1',
      ownerUid,
      customerName: ownerName || 'Ananya Sharma',
      programName: 'Libre by SHL: Future-Skills & Policy Fellowship',
      rating: 5,
      category: 'Mentorship',
      comment: 'The policy brief feedback from mentors was extraordinarily thorough, and having my enquiry notes remembered across sessions felt effortless.',
      shlResponse: 'Thank you for sharing! We have expanded 1:1 policy review office hours by 30 minutes per cohort based on your recommendation.',
      status: 'Actioned',
    },
  ];

  feedback.forEach((f) => {
    batch.set(doc(db, 'feedback', f.id), { ...f, createdAt: now, updatedAt: now });
  });

  // 15. Achievements, Certificates & Mentors
  const achievements = [
    {
      id: 'ach-cert-01',
      ownerUid,
      studentName: ownerName || 'Ananya Sharma',
      title: 'Certificate of Distinction — Global Policy & Diplomacy',
      kind: 'certificate',
      issuerOrMentor: 'Social House Learning · Academic Council',
      credentialCode: 'SHL-CERT-2026-9914',
      issuedDate: 'Oct 2026',
      status: 'Verified',
      description: 'Awarded for outstanding committee diplomacy, policy resolution drafting, and public advocacy.',
    },
    {
      id: 'ach-badge-02',
      ownerUid,
      studentName: ownerName || 'Ananya Sharma',
      title: 'SDG-4 Youth Leadership Fellow',
      kind: 'badge',
      issuerOrMentor: 'Libre by SHL',
      credentialCode: 'SHL-BADGE-SDG4-2026',
      issuedDate: 'Nov 2026',
      status: 'Verified',
      description: 'Completed 24 hours of experiential leadership simulations and peer research review.',
    },
    {
      id: 'ach-mentor-03',
      ownerUid,
      studentName: ownerName || 'Ananya Sharma',
      title: 'International Policy & Oxford Prep Mentorship',
      kind: 'mentor',
      issuerOrMentor: 'Dr. Eleanor Vance (Oxford Policy Fellow)',
      credentialCode: 'SHL-MNT-402',
      issuedDate: 'Active Cohort',
      status: 'Connected',
      description: 'Bi-weekly mentorship circle focused on global governance writing and university interviews.',
    },
  ];

  achievements.forEach((a) => {
    batch.set(doc(db, 'achievements', a.id), { ...a, createdAt: now, updatedAt: now });
  });

  // 16. Community Discussions
  const communityPosts = [
    {
      id: 'post-oxford-prep',
      ownerUid,
      isPublished: true,
      authorName: 'Kabir Singh Gill',
      authorRole: 'SHL Alumnus · St. Stephen’s College',
      topic: 'London Summit Prep',
      title: 'How to craft a standout Position Paper for the Oxford Policy Simulation',
      body: 'Focus your first paragraph on actionable multilateral funding mechanisms rather than broad history. Happy to review drafts from anyone attending the July London Global Youth Summit!',
      likesCount: 28,
      repliesCount: 9,
    },
    {
      id: 'post-partner-schools',
      ownerUid,
      isPublished: true,
      authorName: 'Dr. Kavita Sharma',
      authorRole: 'Faculty Coordinator · DPS R.K. Puram',
      topic: 'Institutional Partners',
      title: 'Coordinating joint school delegations for NDGYS at IIT Delhi',
      body: 'Schools bringing 15+ students can share faculty chaperone schedules through the Institutional Partner desk. Let us connect if your delegation is arriving on December 17.',
      likesCount: 19,
      repliesCount: 6,
    },
  ];

  communityPosts.forEach((p) => {
    batch.set(doc(db, 'community_posts', p.id), { ...p, createdAt: now, updatedAt: now });
  });

  // 17. Initial Audit Log
  batch.set(doc(db, 'audit_logs', 'log-init-seed'), {
    ownerUid,
    actorEmail: ownerEmail,
    actorRole: 'admin',
    action: 'Initialized SHL NEXUS Workspace',
    module: 'System',
    targetSummary: 'Loaded flagship SHL programs, partner institutions, leads, and customer journey records.',
    createdAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
