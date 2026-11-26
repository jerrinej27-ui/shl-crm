export type UserRole = 'admin' | 'staff' | 'student' | 'parent' | 'partner';
export type PreviewRole = 'admin' | 'staff' | 'student' | 'partner';
export type PortalMode = 'crm' | 'portal';
export type LanguageCode = 'en' | 'hi' | 'es' | 'fr';

export type CrmModule =
  | 'dashboard'
  | 'leads'
  | 'contacts'
  | 'organizations'
  | 'opportunities'
  | 'students'
  | 'programs'
  | 'tasks'
  | 'communications'
  | 'campaigns'
  | 'support'
  | 'reports'
  | 'automation'
  | 'settings';

export type PortalModule =
  | 'dashboard'
  | 'discover'
  | 'enquiries'
  | 'registrations'
  | 'appointments'
  | 'documents'
  | 'messages'
  | 'support'
  | 'feedback'
  | 'achievements'
  | 'profile';

export interface UserProfile {
  id?: string;
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  organization?: string;
  phone?: string;
  language?: LanguageCode;
  highContrast?: boolean;
  largeText?: boolean;
  reducedMotion?: boolean;
  consentEmail?: boolean;
  consentWhatsapp?: boolean;
  notificationCapWeekly?: number;
  referralCode?: string;
  loyaltyPoints?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeadRecord {
  id: string;
  ownerUid: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  persona: 'Student' | 'Parent' | 'School / College' | 'Corporate / NGO';
  programInterest: string;
  source: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Converted' | 'Disqualified';
  duplicateKey: string;
  aiScore: number;
  aiTier?: string;
  aiRationale?: string;
  aiNextAction?: string;
  assignedTo: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactRecord {
  id: string;
  ownerUid: string;
  name: string;
  email: string;
  phone?: string;
  roleType: 'Student' | 'Parent' | 'Faculty Coordinator' | 'Partner Lead';
  orgName?: string;
  lifecycleStage: 'Discovery' | 'Enquiry' | 'Applicant' | 'Enrolled' | 'Alumni' | 'Advocate';
  consentEmail?: boolean;
  consentWhatsapp?: boolean;
  loyaltyPoints?: number;
  referralCode?: string;
  notes?: string;
  lastInteraction?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrganizationRecord {
  id: string;
  ownerUid: string;
  name: string;
  type: 'School' | 'College / University' | 'Corporate' | 'NGO / Foundation';
  tier: 'Strategic' | 'Institutional' | 'Associate' | 'Prospect';
  city: string;
  country: string;
  primaryContactName?: string;
  primaryContactEmail?: string;
  activeStudentsCount?: number;
  partnershipStatus: 'Active' | 'Onboarding' | 'Renewal' | 'Prospect';
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OpportunityRecord {
  id: string;
  ownerUid: string;
  title: string;
  stage: string;
  value: number;
  probability: number;
  contactName: string;
  orgName?: string;
  programName?: string;
  expectedCloseDate?: string;
  assignedTo?: string;
  status: 'Open' | 'Won' | 'Lost';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProgramRecord {
  id: string;
  ownerUid: string;
  isPublic: boolean;
  title: string;
  category: 'Global Summit' | 'Workshop' | 'Libre by SHL' | 'Institutional Program';
  location: string;
  dateRange: string;
  fee: number;
  currency?: string;
  capacity: number;
  enrolledCount: number;
  mentorName?: string;
  imageUrl?: string;
  summary?: string;
  status: 'Open' | 'Filling Fast' | 'Upcoming' | 'Completed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnquiryRecord {
  id: string;
  ownerUid: string;
  customerName: string;
  customerEmail: string;
  programName: string;
  subject: string;
  message: string;
  status: 'Submitted' | 'In Review' | 'Counselor Assigned' | 'Resolved' | 'Closed';
  continuitySummary?: string;
  promiseText?: string;
  promiseDueDate?: string;
  promiseFulfilled?: boolean;
  assignedTo?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RegistrationRecord {
  id: string;
  ownerUid: string;
  studentName: string;
  studentEmail: string;
  orgName?: string;
  programId: string;
  programName: string;
  ticketCode: string;
  status: 'Confirmed' | 'Pending Payment' | 'Waitlisted' | 'Cancelled';
  checkInStatus: 'Not Checked In' | 'Checked In' | 'Completed';
  progressPercent: number;
  mentorName?: string;
  dateRange?: string;
  location?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TaskAppointmentRecord {
  id: string;
  ownerUid: string;
  kind: 'task' | 'appointment' | 'promise';
  title: string;
  description?: string;
  dueDate: string;
  timeSlot?: string;
  assigneeName: string;
  customerName?: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MessageRecord {
  id: string;
  ownerUid: string;
  contactName: string;
  channel: 'portal' | 'email' | 'whatsapp';
  senderRole: 'staff' | 'customer' | 'ai';
  senderName: string;
  body: string;
  read: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SupportTicketRecord {
  id: string;
  ownerUid: string;
  customerName: string;
  subject: string;
  category: 'Registration' | 'Payments' | 'Academic / Program' | 'Technical' | 'Complaint';
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Escalated' | 'Resolved' | 'Closed';
  slaDeadline?: string;
  escalationLevel: number;
  resolutionNotes?: string;
  assignedTo?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DocumentRecord {
  id: string;
  ownerUid: string;
  ownerName: string;
  title: string;
  category: 'Identity' | 'Academic Transcript' | 'Consent Form' | 'Brochure / MoU' | 'Certificate';
  fileName: string;
  fileSize?: string;
  verificationStatus: 'Pending Review' | 'Verified' | 'Action Needed';
  linkedProgram?: string;
  privacyScope: 'Private to Owner & SHL' | 'Institutional Partner Shared';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CampaignRecord {
  id: string;
  ownerUid: string;
  name: string;
  channel: 'Email' | 'WhatsApp' | 'Omnichannel';
  segment: string;
  status: 'Draft' | 'Scheduled' | 'Active' | 'Completed';
  audienceCount: number;
  sentCount: number;
  openRate: number;
  conversionCount: number;
  subject?: string;
  scheduledDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AutomationRecord {
  id: string;
  ownerUid: string;
  name: string;
  trigger: string;
  condition: string;
  action: string;
  isActive: boolean;
  runsCount: number;
  lastRunSummary?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FeedbackRecord {
  id: string;
  ownerUid: string;
  customerName: string;
  programName: string;
  rating: number;
  category: 'Program Quality' | 'Mentorship' | 'Support Experience' | 'Portal Usability';
  comment: string;
  shlResponse?: string;
  status: 'Received' | 'Actioned';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AchievementRecord {
  id: string;
  ownerUid: string;
  studentName: string;
  title: string;
  kind: 'certificate' | 'badge' | 'mentor';
  issuerOrMentor: string;
  credentialCode: string;
  issuedDate?: string;
  status: 'Verified' | 'Connected' | 'Requested';
  description?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommunityPostRecord {
  id: string;
  ownerUid: string;
  isPublished: boolean;
  authorName: string;
  authorRole: string;
  topic: string;
  title: string;
  body: string;
  likesCount: number;
  repliesCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLogRecord {
  id: string;
  ownerUid: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  module: string;
  targetSummary: string;
  createdAt?: unknown;
}

export interface ToastItem {
  id: string;
  title: string;
  detail?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
