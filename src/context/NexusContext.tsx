import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { seedShlStarterData } from '../lib/seedData';
import {
  AchievementRecord,
  AuditLogRecord,
  AutomationRecord,
  CampaignRecord,
  CommunityPostRecord,
  ContactRecord,
  CrmModule,
  DocumentRecord,
  EnquiryRecord,
  FeedbackRecord,
  LanguageCode,
  LeadRecord,
  MessageRecord,
  OpportunityRecord,
  OrganizationRecord,
  PortalMode,
  PortalModule,
  PreviewRole,
  ProgramRecord,
  RegistrationRecord,
  SupportTicketRecord,
  TaskAppointmentRecord,
  ToastItem,
  UserProfile,
} from '../types/nexus';

interface NexusContextValue {
  authUser: User | null;
  authReady: boolean;
  userProfile: UserProfile | null;
  isActualAdmin: boolean;
  previewRole: PreviewRole;
  setPreviewRole: (role: PreviewRole) => void;
  portalMode: PortalMode;
  activeCrmModule: CrmModule;
  setActiveCrmModule: (m: CrmModule) => void;
  activePortalModule: PortalModule;
  setActivePortalModule: (m: PortalModule) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  loadingData: boolean;

  // Collections
  leads: LeadRecord[];
  contacts: ContactRecord[];
  organizations: OrganizationRecord[];
  opportunities: OpportunityRecord[];
  programs: ProgramRecord[];
  enquiries: EnquiryRecord[];
  registrations: RegistrationRecord[];
  tasks: TaskAppointmentRecord[];
  messages: MessageRecord[];
  tickets: SupportTicketRecord[];
  documents: DocumentRecord[];
  campaigns: CampaignRecord[];
  automations: AutomationRecord[];
  feedbackList: FeedbackRecord[];
  achievements: AchievementRecord[];
  communityPosts: CommunityPostRecord[];
  auditLogs: AuditLogRecord[];

  // Custom Pipeline Stages (Settings)
  pipelineStages: string[];
  setPipelineStages: React.Dispatch<React.SetStateAction<string[]>>;

  // CRUD & Connected Workflows
  createRecord: (col: string, data: Record<string, unknown>, customId?: string) => Promise<string>;
  updateRecord: (col: string, id: string, data: Record<string, unknown>) => Promise<void>;
  deleteRecord: (col: string, id: string) => Promise<void>;
  logAudit: (action: string, module: string, targetSummary: string) => Promise<void>;
  submitCustomerEnquiry: (payload: {
    programName: string;
    subject: string;
    message: string;
    organization?: string;
    persona?: 'Student' | 'Parent' | 'School / College' | 'Corporate / NGO';
  }) => Promise<void>;
  registerForProgram: (program: ProgramRecord, orgName?: string) => Promise<RegistrationRecord>;
  convertLeadToOpportunity: (lead: LeadRecord) => Promise<void>;
  updateUserSettings: (patch: Partial<UserProfile>) => Promise<void>;
  reseedDemoData: () => Promise<void>;

  // Live Gemini AI Actions
  scoreLeadWithAi: (lead: LeadRecord) => Promise<void>;
  getAiRecommendations: (interests: string, goals: string) => Promise<Array<{ programId: string; matchPercent: number; reason: string }>>;
  askAiAssistant: (message: string) => Promise<string>;
  draftStaffReplyWithAi: (contactName: string, channel: string, context: string) => Promise<string>;

  // UI Helpers
  toasts: ToastItem[];
  pushToast: (title: string, detail?: string, variant?: ToastItem['variant']) => void;
  dismissToast: (id: string) => void;
  globalSearchOpen: boolean;
  setGlobalSearchOpen: (open: boolean) => void;
  quickCreateType: string | null;
  setQuickCreateType: (t: string | null) => void;
  selectedContact360: ContactRecord | null;
  setSelectedContact360: (c: ContactRecord | null) => void;
}

const NexusContext = createContext<NexusContextValue | null>(null);

function makeValidId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function NexusProvider({ children }: { children: React.ReactNode }) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [previewRole, setPreviewRoleState] = useState<PreviewRole>('admin');
  const [activeCrmModule, setActiveCrmModule] = useState<CrmModule>('dashboard');
  const [activePortalModule, setActivePortalModule] = useState<PortalModule>('dashboard');
  const [loadingData, setLoadingData] = useState(false);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationRecord[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityRecord[]>([]);
  const [programs, setPrograms] = useState<ProgramRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [tasks, setTasks] = useState<TaskAppointmentRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [automations, setAutomations] = useState<AutomationRecord[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackRecord[]>([]);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPostRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [pipelineStages, setPipelineStages] = useState<string[]>([
    'Discovery',
    'Proposal Sent',
    'Negotiation',
    'Closed Won',
    'Closed Lost',
  ]);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [quickCreateType, setQuickCreateType] = useState<string | null>(null);
  const [selectedContact360, setSelectedContact360] = useState<ContactRecord | null>(null);

  const seededRef = useRef(false);

  const isActualAdmin = Boolean(
    authUser && authUser.email === BOOTSTRAPPED_ADMIN_EMAIL && authUser.emailVerified
  );

  const effectiveRole: PreviewRole = isActualAdmin ? previewRole : userProfile?.role === 'partner' ? 'partner' : 'student';
  const portalMode: PortalMode = effectiveRole === 'admin' || effectiveRole === 'staff' ? 'crm' : 'portal';

  const setPreviewRole = useCallback(
    (role: PreviewRole) => {
      if (!isActualAdmin) return;
      setPreviewRoleState(role);
    },
    [isActualAdmin]
  );

  const pushToast = useCallback(
    (title: string, detail?: string, variant: ToastItem['variant'] = 'success') => {
      const id = makeValidId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Apply Accessibility HTML Classes from userProfile
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('a11y-large-text', Boolean(userProfile?.largeText));
    html.classList.toggle('a11y-high-contrast', Boolean(userProfile?.highContrast));
    html.classList.toggle('a11y-reduced-motion', Boolean(userProfile?.reducedMotion));
  }, [userProfile?.largeText, userProfile?.highContrast, userProfile?.reducedMotion]);

  // Global Cmd+K / Ctrl+K shortcut for Global Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auth Listener & User Profile Bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setUserProfile(null);
        setAuthReady(true);
        return;
      }

      const adminFlag = user.email === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified;
      setPreviewRoleState(adminFlag ? 'admin' : 'student');

      try {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const initialProfile: UserProfile = {
            uid: user.uid,
            email: user.email || 'member@socialhouselearning.com',
            displayName: user.displayName || (adminFlag ? 'SHL Administrator' : 'SHL Member'),
            role: adminFlag ? 'admin' : 'student',
            organization: adminFlag ? 'Social House Learning HQ' : 'Independent Scholar',
            phone: '+91 98110 00000',
            language: 'en',
            highContrast: false,
            largeText: false,
            reducedMotion: false,
            consentEmail: true,
            consentWhatsapp: true,
            notificationCapWeekly: 5,
            referralCode: `SHL-${user.uid.slice(0, 6).toUpperCase()}`,
            loyaltyPoints: 250,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, initialProfile);
          setUserProfile(initialProfile);
        } else {
          setUserProfile({ id: snap.id, ...(snap.data() as UserProfile) });
        }

        // First-run SHL starter dataset seeding for Admin
        if (adminFlag && !seededRef.current) {
          seededRef.current = true;
          const existingProgs = await getDocs(query(collection(db, 'programs'), limit(1)));
          if (existingProgs.empty) {
            await seedShlStarterData(
              user.uid,
              user.email || BOOTSTRAPPED_ADMIN_EMAIL,
              user.displayName || 'SHL Administrator'
            );
          }
        }
      } catch (err) {
        console.error('Profile bootstrap error:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // Real-time Firestore Subscriptions (Strictly RBAC-aligned!)
  useEffect(() => {
    if (!authReady || !authUser) return;
    setLoadingData(true);

    const uid = authUser.uid;
    const unsubs: Array<() => void> = [];

    const listen = <T extends { id: string }>(
      colName: string,
      q: ReturnType<typeof query> | ReturnType<typeof collection>,
      setter: React.Dispatch<React.SetStateAction<T[]>>
    ) => {
      const unsub = onSnapshot(
        q,
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) })) as T[];
          setter(items);
          setLoadingData(false);
        },
        (err) => {
          setLoadingData(false);
          handleFirestoreError(err, OperationType.LIST, colName);
        }
      );
      unsubs.push(unsub);
    };

    // User profile live listener
    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile({ id: snap.id, ...(snap.data() as UserProfile) });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );
    unsubs.push(unsubProfile);

    // Public catalogs (query with isPublic / isPublished to satisfy Pillar 8 rules)
    listen<ProgramRecord>(
      'programs',
      isActualAdmin ? collection(db, 'programs') : query(collection(db, 'programs'), where('isPublic', '==', true)),
      setPrograms
    );
    listen<CommunityPostRecord>(
      'community_posts',
      isActualAdmin
        ? collection(db, 'community_posts')
        : query(collection(db, 'community_posts'), where('isPublished', '==', true)),
      setCommunityPosts
    );

    // Shared Customer-Staff Collections (Admin sees all; Customer queries ownerUid == uid)
    const scopedQuery = (colName: string) =>
      isActualAdmin ? collection(db, colName) : query(collection(db, colName), where('ownerUid', '==', uid));

    listen<EnquiryRecord>('enquiries', scopedQuery('enquiries'), setEnquiries);
    listen<RegistrationRecord>('registrations', scopedQuery('registrations'), setRegistrations);
    listen<TaskAppointmentRecord>('tasks_appointments', scopedQuery('tasks_appointments'), setTasks);
    listen<MessageRecord>('messages', scopedQuery('messages'), setMessages);
    listen<SupportTicketRecord>('support_tickets', scopedQuery('support_tickets'), setTickets);
    listen<DocumentRecord>('documents', scopedQuery('documents'), setDocuments);
    listen<FeedbackRecord>('feedback', scopedQuery('feedback'), setFeedbackList);
    listen<AchievementRecord>('achievements', scopedQuery('achievements'), setAchievements);

    // Staff-only CRM Collections (Only subscribe for verified Admin)
    if (isActualAdmin) {
      listen<LeadRecord>('leads', collection(db, 'leads'), setLeads);
      listen<ContactRecord>('contacts', collection(db, 'contacts'), setContacts);
      listen<OrganizationRecord>('organizations', collection(db, 'organizations'), setOrganizations);
      listen<OpportunityRecord>('opportunities', collection(db, 'opportunities'), setOpportunities);
      listen<CampaignRecord>('campaigns', collection(db, 'campaigns'), setCampaigns);
      listen<AutomationRecord>('automations', collection(db, 'automations'), setAutomations);
      listen<AuditLogRecord>('audit_logs', collection(db, 'audit_logs'), setAuditLogs);
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, authUser, isActualAdmin]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast('Signed in to NEXUS CRM', 'Welcome to Social House Learning.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      pushToast('Sign-in failed', msg, 'error');
    }
  }, [pushToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setLeads([]);
    setContacts([]);
    setOrganizations([]);
    setOpportunities([]);
    setEnquiries([]);
    setRegistrations([]);
    setTasks([]);
    setMessages([]);
    setTickets([]);
    setDocuments([]);
    setCampaigns([]);
    setAutomations([]);
    setFeedbackList([]);
    setAchievements([]);
    setAuditLogs([]);
    pushToast('Signed out', 'Your NEXUS session has ended safely.', 'info');
  }, [pushToast]);

  const logAudit = useCallback(
    async (action: string, module: string, targetSummary: string) => {
      if (!authUser) return;
      const id = makeValidId('log');
      try {
        await setDoc(doc(db, 'audit_logs', id), {
          ownerUid: authUser.uid,
          actorEmail: (authUser.email || 'user@shl.org').slice(0, 195),
          actorRole: effectiveRole,
          action: action.slice(0, 118),
          module: module.slice(0, 78),
          targetSummary: targetSummary.slice(0, 295),
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking audit logging
      }
    },
    [authUser, effectiveRole]
  );

  const createRecord = useCallback(
    async (col: string, data: Record<string, unknown>, customId?: string) => {
      if (!authUser) throw new Error('Authentication required');
      const id = customId || makeValidId(col.slice(0, 4));
      try {
        await setDoc(doc(db, col, id), {
          ownerUid: authUser.uid,
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `${col}/${id}`);
      }
    },
    [authUser]
  );

  const updateRecord = useCallback(async (col: string, id: string, data: Record<string, unknown>) => {
    try {
      await updateDoc(doc(db, col, id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${col}/${id}`);
    }
  }, []);

  const deleteRecord = useCallback(async (col: string, id: string) => {
    try {
      await deleteDoc(doc(db, col, id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${col}/${id}`);
    }
  }, []);

  // Connected Cross-Portal Workflow: Customer Enquiry -> Enquiry + Lead + Automation Run + Audit
  const submitCustomerEnquiry = useCallback(
    async (payload: {
      programName: string;
      subject: string;
      message: string;
      organization?: string;
      persona?: 'Student' | 'Parent' | 'School / College' | 'Corporate / NGO';
    }) => {
      if (!authUser) return;
      const customerName = (userProfile?.displayName || authUser.displayName || 'SHL Member').slice(0, 118);
      const customerEmail = (userProfile?.email || authUser.email || 'member@shl.org').slice(0, 195);
      const now = serverTimestamp();
      const batch = writeBatch(db);
      const enqId = makeValidId('enq');
      const leadId = makeValidId('lead');

      const isSummit = payload.programName.toLowerCase().includes('summit');
      const assignedTo = isSummit ? 'Rohan Kapoor' : 'Aditi Rao';
      const dueDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

      batch.set(doc(db, 'enquiries', enqId), {
        ownerUid: authUser.uid,
        customerName,
        customerEmail,
        programName: payload.programName.slice(0, 155),
        subject: payload.subject.slice(0, 175),
        message: payload.message.slice(0, 1950),
        status: 'Submitted',
        continuitySummary: `Portal enquiry regarding ${payload.programName}: ${payload.subject}`.slice(0, 580),
        promiseText: 'SHL Counselor response & curated brochure within 24 hours',
        promiseDueDate: dueDate,
        promiseFulfilled: false,
        assignedTo,
        createdAt: now,
        updatedAt: now,
      });

      batch.set(doc(db, 'leads', leadId), {
        ownerUid: authUser.uid,
        name: customerName,
        email: customerEmail,
        phone: userProfile?.phone || '',
        organization: (payload.organization || userProfile?.organization || 'Independent').slice(0, 155),
        persona: payload.persona || (effectiveRole === 'partner' ? 'School / College' : 'Student'),
        programInterest: payload.programName.slice(0, 155),
        source: 'Customer Portal Enquiry',
        status: 'New',
        duplicateKey: customerEmail.toLowerCase(),
        aiScore: isSummit ? 82 : 70,
        aiTier: isSummit ? 'Hot' : 'Warm',
        aiRationale: 'Direct portal enquiry with high self-directed intent; ready for AI scoring and counselor follow-up.',
        aiNextAction: `Reply on portal thread and honor 24h promise due ${dueDate}.`,
        assignedTo,
        notes: payload.message.slice(0, 1450),
        createdAt: now,
        updatedAt: now,
      });

      try {
        await batch.commit();
        // Increment matching active automation counter if admin
        if (isActualAdmin) {
          const matchingAuto = automations.find((a) => a.isActive && a.trigger.toLowerCase().includes('enquiry'));
          if (matchingAuto) {
            await updateRecord('automations', matchingAuto.id, {
              runsCount: matchingAuto.runsCount + 1,
              lastRunSummary: `Auto-routed ${customerName}'s ${payload.programName} enquiry to ${assignedTo}.`.slice(0, 250),
            });
          }
        }
        await logAudit('Submitted Portal Enquiry', 'Enquiries', `${customerName} — ${payload.programName}`);
        pushToast('Enquiry Submitted', `Assigned to ${assignedTo} with a 24-hour SHL response promise.`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'enquiries_and_leads');
      }
    },
    [authUser, userProfile, effectiveRole, isActualAdmin, automations, updateRecord, logAudit, pushToast]
  );

  // Connected Cross-Portal Workflow: Register for Program -> Registration + QR Ticket + Seat Increment
  const registerForProgram = useCallback(
    async (program: ProgramRecord, orgName?: string): Promise<RegistrationRecord> => {
      if (!authUser) throw new Error('Authentication required');
      const regId = makeValidId('reg');
      const ticketCode = `SHL-${program.title
        .replace(/[^A-Za-z]/g, '')
        .slice(0, 4)
        .toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const studentName = (userProfile?.displayName || authUser.displayName || 'SHL Scholar').slice(0, 118);
      const studentEmail = (userProfile?.email || authUser.email || 'scholar@shl.org').slice(0, 195);

      const regPayload = {
        ownerUid: authUser.uid,
        studentName,
        studentEmail,
        orgName: (orgName || userProfile?.organization || 'Independent Scholar').slice(0, 155),
        programId: program.id,
        programName: program.title.slice(0, 155),
        ticketCode,
        status: 'Confirmed' as const,
        checkInStatus: 'Not Checked In' as const,
        progressPercent: 15,
        mentorName: program.mentorName || 'SHL Faculty Desk',
        dateRange: program.dateRange,
        location: program.location,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const batch = writeBatch(db);
      batch.set(doc(db, 'registrations', regId), regPayload);
      if (program.enrolledCount < program.capacity) {
        batch.update(doc(db, 'programs', program.id), {
          enrolledCount: program.enrolledCount + 1,
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
        await logAudit('Program Registration', 'Registrations', `${studentName} registered for ${program.title} (${ticketCode})`);
        pushToast('Registration Confirmed', `Digital Ticket ${ticketCode} is now ready in Registrations.`, 'success');
        return { id: regId, ...regPayload };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `registrations/${regId}`);
      }
    },
    [authUser, userProfile, logAudit, pushToast]
  );

  // Convert Lead -> Contact + Opportunity Deal
  const convertLeadToOpportunity = useCallback(
    async (lead: LeadRecord) => {
      if (!authUser) return;
      const batch = writeBatch(db);
      const now = serverTimestamp();
      const contactId = makeValidId('cnt');
      const oppId = makeValidId('opp');

      batch.update(doc(db, 'leads', lead.id), {
        status: 'Converted',
        updatedAt: now,
      });

      batch.set(doc(db, 'contacts', contactId), {
        ownerUid: authUser.uid,
        name: lead.name.slice(0, 118),
        email: lead.email.slice(0, 195),
        phone: (lead.phone || '').slice(0, 38),
        roleType:
          lead.persona === 'Parent'
            ? 'Parent'
            : lead.persona === 'School / College'
            ? 'Faculty Coordinator'
            : lead.persona === 'Corporate / NGO'
            ? 'Partner Lead'
            : 'Student',
        orgName: (lead.organization || 'Independent').slice(0, 155),
        lifecycleStage: 'Applicant',
        consentEmail: true,
        consentWhatsapp: true,
        loyaltyPoints: 100,
        referralCode: `SHL-${lead.name.replace(/[^A-Za-z]/g, '').slice(0, 5).toUpperCase()}26`,
        notes: (lead.notes || `Converted from ${lead.source} lead.`).slice(0, 1950),
        lastInteraction: `Converted from Lead · ${lead.programInterest}`.slice(0, 195),
        createdAt: now,
        updatedAt: now,
      });

      batch.set(doc(db, 'opportunities', oppId), {
        ownerUid: authUser.uid,
        title: `${lead.name} — ${lead.programInterest}`.slice(0, 155),
        stage: pipelineStages[0] || 'Discovery',
        value: lead.persona === 'School / College' || lead.persona === 'Corporate / NGO' ? 4800 : 1200,
        probability: Math.max(40, Math.min(90, lead.aiScore || 65)),
        contactName: lead.name.slice(0, 118),
        orgName: (lead.organization || 'Independent').slice(0, 155),
        programName: lead.programInterest.slice(0, 155),
        expectedCloseDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        assignedTo: lead.assignedTo,
        status: 'Open',
        createdAt: now,
        updatedAt: now,
      });

      try {
        await batch.commit();
        await logAudit('Converted Lead to Deal', 'Leads', `${lead.name} → Contact & Opportunity created`);
        pushToast('Lead Converted', `${lead.name} added to Contacts and Sales Pipeline.`, 'success');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'convert_lead');
      }
    },
    [authUser, pipelineStages, logAudit, pushToast]
  );

  const updateUserSettings = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!authUser) return;
      const allowed: Record<string, unknown> = {};
      const keys: Array<keyof UserProfile> = [
        'displayName',
        'organization',
        'phone',
        'language',
        'highContrast',
        'largeText',
        'reducedMotion',
        'consentEmail',
        'consentWhatsapp',
        'notificationCapWeekly',
      ];
      keys.forEach((k) => {
        if (patch[k] !== undefined) allowed[k] = patch[k];
      });
      await updateRecord('users', authUser.uid, allowed);
      pushToast('Preferences Saved', 'Your profile, accessibility, and privacy controls are updated.', 'success');
    },
    [authUser, updateRecord, pushToast]
  );

  const reseedDemoData = useCallback(async () => {
    if (!authUser || !isActualAdmin) return;
    await seedShlStarterData(
      authUser.uid,
      authUser.email || BOOTSTRAPPED_ADMIN_EMAIL,
      authUser.displayName || 'SHL Administrator'
    );
    pushToast('SHL Starter Data Restored', 'Flagship summits, partner institutions, and workflows refreshed.', 'success');
  }, [authUser, isActualAdmin, pushToast]);

  // --- Live Gemini AI Actions (Server-Side Express Routes) ---
  const scoreLeadWithAi = useCallback(
    async (lead: LeadRecord) => {
      const resp = await fetch('/api/ai/score-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        pushToast('AI Lead Scoring Error', data.error || 'Unable to reach Gemini AI.', 'error');
        throw new Error(data.error || 'AI scoring failed');
      }
      await updateRecord('leads', lead.id, {
        aiScore: data.score,
        aiTier: data.tier,
        aiRationale: data.rationale,
        aiNextAction: data.nextAction,
      });
      await logAudit('AI Lead Scoring', 'Leads', `${lead.name} scored ${data.score}/100 (${data.tier})`);
      pushToast(`AI Score: ${data.score}/100 (${data.tier})`, data.nextAction, 'success');
    },
    [updateRecord, logAudit, pushToast]
  );

  const getAiRecommendations = useCallback(
    async (interests: string, goals: string) => {
      const resp = await fetch('/api/ai/recommend-programs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interests,
          goals,
          role: effectiveRole === 'partner' ? 'School / College Institutional Partner' : 'Student',
          programs: programs.map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            location: p.location,
            summary: p.summary,
          })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        pushToast('AI Recommendation Error', data.error || 'Unable to generate matches.', 'error');
        throw new Error(data.error || 'Recommendation failed');
      }
      return data.recommendations || [];
    },
    [effectiveRole, programs, pushToast]
  );

  const askAiAssistant = useCallback(
    async (message: string): Promise<string> => {
      const myEnqSummary = enquiries
        .slice(0, 3)
        .map((e) => `${e.programName} (${e.status}): ${e.subject}`)
        .join('; ');
      const myRegSummary = registrations
        .slice(0, 3)
        .map((r) => `${r.programName} [${r.ticketCode}]`)
        .join('; ');
      const contextSummary = `Active enquiries: ${myEnqSummary || 'None'}. Confirmed registrations: ${myRegSummary || 'None'}.`;

      const resp = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          customerName: userProfile?.displayName || authUser?.displayName || 'SHL Member',
          role: effectiveRole,
          contextSummary,
          history: messages.slice(-6).map((m) => ({ sender: m.senderName, text: m.body })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        pushToast('AI Advisor Error', data.error || 'Assistant unavailable.', 'error');
        throw new Error(data.error || 'Assistant failed');
      }
      return data.reply;
    },
    [enquiries, registrations, userProfile, authUser, effectiveRole, messages, pushToast]
  );

  const draftStaffReplyWithAi = useCallback(
    async (contactName: string, channel: string, context: string): Promise<string> => {
      const resp = await fetch('/api/ai/draft-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactName, channel, context }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        pushToast('Smart Draft Error', data.error || 'Unable to draft reply.', 'error');
        throw new Error(data.error || 'Draft failed');
      }
      return data.draft || '';
    },
    [pushToast]
  );

  const value = useMemo<NexusContextValue>(
    () => ({
      authUser,
      authReady,
      userProfile,
      isActualAdmin,
      previewRole: effectiveRole,
      setPreviewRole,
      portalMode,
      activeCrmModule,
      setActiveCrmModule,
      activePortalModule,
      setActivePortalModule,
      signInWithGoogle,
      signOutUser,
      loadingData,
      leads,
      contacts,
      organizations,
      opportunities,
      programs,
      enquiries,
      registrations,
      tasks,
      messages,
      tickets,
      documents,
      campaigns,
      automations,
      feedbackList,
      achievements,
      communityPosts,
      auditLogs,
      pipelineStages,
      setPipelineStages,
      createRecord,
      updateRecord,
      deleteRecord,
      logAudit,
      submitCustomerEnquiry,
      registerForProgram,
      convertLeadToOpportunity,
      updateUserSettings,
      reseedDemoData,
      scoreLeadWithAi,
      getAiRecommendations,
      askAiAssistant,
      draftStaffReplyWithAi,
      toasts,
      pushToast,
      dismissToast,
      globalSearchOpen,
      setGlobalSearchOpen,
      quickCreateType,
      setQuickCreateType,
      selectedContact360,
      setSelectedContact360,
    }),
    [
      authUser,
      authReady,
      userProfile,
      isActualAdmin,
      effectiveRole,
      setPreviewRole,
      portalMode,
      activeCrmModule,
      activePortalModule,
      signInWithGoogle,
      signOutUser,
      loadingData,
      leads,
      contacts,
      organizations,
      opportunities,
      programs,
      enquiries,
      registrations,
      tasks,
      messages,
      tickets,
      documents,
      campaigns,
      automations,
      feedbackList,
      achievements,
      communityPosts,
      auditLogs,
      pipelineStages,
      createRecord,
      updateRecord,
      deleteRecord,
      logAudit,
      submitCustomerEnquiry,
      registerForProgram,
      convertLeadToOpportunity,
      updateUserSettings,
      reseedDemoData,
      scoreLeadWithAi,
      getAiRecommendations,
      askAiAssistant,
      draftStaffReplyWithAi,
      toasts,
      pushToast,
      dismissToast,
      globalSearchOpen,
      quickCreateType,
      selectedContact360,
    ]
  );

  return <NexusContext.Provider value={value}>{children}</NexusContext.Provider>;
}

export function useNexus() {
  const ctx = useContext(NexusContext);
  if (!ctx) throw new Error('useNexus must be used within NexusProvider');
  return ctx;
}
