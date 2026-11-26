import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useNexus } from '../context/NexusContext';
import { CrmModule, PortalModule, PreviewRole } from '../types/nexus';
import { ShlCrestIcon } from './ShlBrandMark';

interface NavGroup<T extends string> {
  id: string;
  label: string;
  items: Array<{ id: T; label: string; description: string }>;
}

export const CRM_NAV_GROUPS: NavGroup<CrmModule>[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', description: 'Executive KPIs, funnels & SHL priorities' }],
  },
  {
    id: 'pipeline',
    label: 'Pipeline',
    items: [
      { id: 'leads', label: 'Leads', description: 'AI scoring, duplicate detection & bulk actions' },
      { id: 'contacts', label: 'Contacts', description: 'Customer 360° directory & consent' },
      { id: 'organizations', label: 'Organizations', description: 'Schools, colleges & partner alliances' },
      { id: 'opportunities', label: 'Opportunities', description: 'Customizable Kanban deal pipeline' },
    ],
  },
  {
    id: 'programs',
    label: 'Programs',
    items: [
      { id: 'students', label: 'Students', description: 'Progress, certificates & mentor tracking' },
      { id: 'programs', label: 'Programs & Events', description: 'Summits, workshops, Libre & tickets' },
      { id: 'tasks', label: 'Tasks & Calendar', description: 'Follow-ups, promises & appointments' },
    ],
  },
  {
    id: 'engagement',
    label: 'Engagement',
    items: [
      { id: 'communications', label: 'Communications', description: 'Unified Email, WhatsApp & Portal inbox' },
      { id: 'campaigns', label: 'Campaigns', description: 'Segmented outreach & conversions' },
      { id: 'support', label: 'Customer Support', description: 'Complaints, SLAs, escalations & feedback' },
    ],
  },
  {
    id: 'intelligence',
    label: 'Operations',
    items: [
      { id: 'reports', label: 'Reports & Analytics', description: 'Interactive charts, forecasts & exports' },
      { id: 'automation', label: 'Automation', description: 'Trigger-condition-action workflow engine' },
      { id: 'settings', label: 'Settings', description: 'RBAC, pipeline stages & audit logs' },
    ],
  },
];

export const PORTAL_NAV_GROUPS: NavGroup<PortalModule>[] = [
  {
    id: 'home',
    label: 'Home',
    items: [{ id: 'dashboard', label: 'Dashboard', description: 'Your SHL leadership journey & updates' }],
  },
  {
    id: 'explore',
    label: 'Explore',
    items: [
      { id: 'discover', label: 'Discover Opportunities', description: 'AI-matched summits, workshops & Libre' },
      { id: 'enquiries', label: 'My Enquiries', description: 'Real-time status & SHL commitments' },
    ],
  },
  {
    id: 'journey',
    label: 'My Journey',
    items: [
      { id: 'registrations', label: 'Registrations', description: 'Active enrollments & QR digital tickets' },
      { id: 'appointments', label: 'Appointments', description: 'Book 1:1 counselor & mentor slots' },
      { id: 'documents', label: 'Documents', description: 'Secure Document Wallet & verification' },
    ],
  },
  {
    id: 'connect',
    label: 'Connect',
    items: [
      { id: 'messages', label: 'Messages', description: 'SHL team continuity & AI Advisor' },
      { id: 'support', label: 'Support', description: 'Track help requests & escalations' },
      { id: 'feedback', label: 'Feedback', description: 'Ratings, referrals & loyalty points' },
    ],
  },
  {
    id: 'growth',
    label: 'Growth',
    items: [
      { id: 'achievements', label: 'Achievements', description: 'Certificates, mentors & community' },
      { id: 'profile', label: 'Profile', description: 'Language, accessibility & privacy consent' },
    ],
  },
];

const ROLE_OPTIONS: Array<{ id: PreviewRole; label: string; scope: string }> = [
  { id: 'admin', label: 'SHL Admin CRM', scope: 'Full Internal CRM' },
  { id: 'staff', label: 'Program Counselor', scope: 'Internal CRM View' },
  { id: 'student', label: 'Student Portal', scope: 'Customer Portal' },
  { id: 'partner', label: 'Institutional Partner', scope: 'School / College Portal' },
];

export function TopNavShell({ children }: { children: React.ReactNode }) {
  const {
    authUser,
    userProfile,
    isActualAdmin,
    previewRole,
    setPreviewRole,
    portalMode,
    activeCrmModule,
    setActiveCrmModule,
    activePortalModule,
    setActivePortalModule,
    signOutUser,
    setGlobalSearchOpen,
    setQuickCreateType,
    enquiries,
    tickets,
    messages,
    tasks,
  } = useNexus();

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeGroups = portalMode === 'crm' ? CRM_NAV_GROUPS : PORTAL_NAV_GROUPS;
  const activeModuleId = portalMode === 'crm' ? activeCrmModule : activePortalModule;

  const currentGroup = useMemo(
    () => activeGroups.find((g) => g.items.some((i) => i.id === activeModuleId)) || activeGroups[0],
    [activeGroups, activeModuleId]
  );

  const notifications = useMemo(() => {
    const items: Array<{ id: string; title: string; meta: string; onClick: () => void }> = [];
    const unreadMsgs = messages.filter((m) => !m.read);
    unreadMsgs.slice(0, 2).forEach((m) => {
      items.push({
        id: `m-${m.id}`,
        title: `New ${m.channel.toUpperCase()} message from ${m.senderName}`,
        meta: m.body.slice(0, 70),
        onClick: () => {
          if (portalMode === 'crm') setActiveCrmModule('communications');
          else setActivePortalModule('messages');
          setNotifOpen(false);
        },
      });
    });
    const escalated = tickets.filter((t) => t.status === 'Escalated' || t.escalationLevel > 0);
    escalated.slice(0, 2).forEach((t) => {
      items.push({
        id: `t-${t.id}`,
        title: `Support SLA Level ${t.escalationLevel}: ${t.subject}`,
        meta: `${t.customerName} · ${t.status}`,
        onClick: () => {
          if (portalMode === 'crm') setActiveCrmModule('support');
          else setActivePortalModule('support');
          setNotifOpen(false);
        },
      });
    });
    const openPromises = enquiries.filter((e) => e.promiseText && !e.promiseFulfilled);
    openPromises.slice(0, 2).forEach((e) => {
      items.push({
        id: `e-${e.id}`,
        title: `SHL Promise Due ${e.promiseDueDate || 'Soon'}`,
        meta: e.promiseText || e.subject,
        onClick: () => {
          if (portalMode === 'crm') setActiveCrmModule('tasks');
          else setActivePortalModule('enquiries');
          setNotifOpen(false);
        },
      });
    });
    const upcomingAppts = tasks.filter((t) => t.kind === 'appointment' && t.status === 'Scheduled');
    if (upcomingAppts[0]) {
      items.push({
        id: `a-${upcomingAppts[0].id}`,
        title: `Upcoming Appointment: ${upcomingAppts[0].title}`,
        meta: `${upcomingAppts[0].dueDate} · ${upcomingAppts[0].timeSlot || 'Scheduled'}`,
        onClick: () => {
          if (portalMode === 'crm') setActiveCrmModule('tasks');
          else setActivePortalModule('appointments');
          setNotifOpen(false);
        },
      });
    }
    return items;
  }, [messages, tickets, enquiries, tasks, portalMode, setActiveCrmModule, setActivePortalModule]);

  const handleSelectModule = (id: string) => {
    if (portalMode === 'crm') {
      setActiveCrmModule(id as CrmModule);
    } else {
      setActivePortalModule(id as PortalModule);
    }
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F8] text-[#080E1B]">
      {/* Primary Deep Navy Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#080E1B] text-white border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectModule('dashboard')}
              className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B528] rounded-md"
            >
              <ShlCrestIcon className="w-8 h-8 shrink-0" />
              <span className="font-editorial text-lg font-semibold tracking-tight text-white">
                NEXUS <span className="text-[#F2B528] font-sans text-xs font-semibold tracking-wider ml-1">SHL</span>
              </span>
            </button>
          </div>

          {/* Zone 2: 5 Grouped Single-Line Top Navigation Menus */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {activeGroups.map((group) => {
              const isGroupActive = currentGroup.id === group.id;
              const isSingle = group.items.length === 1;
              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseLeave={() => openDropdown === group.id && setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isSingle) {
                        handleSelectModule(group.items[0].id);
                      } else {
                        setOpenDropdown(openDropdown === group.id ? null : group.id);
                      }
                    }}
                    className={`relative px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer rounded-md ${
                      isGroupActive ? 'text-[#F2B528]' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    <span>{group.label}</span>
                    {!isSingle && <ChevronDown className="w-3.5 h-3.5 opacity-75" />}
                    {isGroupActive && (
                      <span className="absolute bottom-[-13px] left-3 right-3 h-[2px] bg-[#F2B528]" />
                    )}
                  </button>

                  {!isSingle && openDropdown === group.id && (
                    <div className="absolute left-0 top-full pt-2 w-72 z-50">
                      <div className="bg-white text-[#080E1B] border border-[#E5E7EB] rounded-xl shadow-lg py-2">
                        {group.items.map((item) => {
                          const active = item.id === activeModuleId;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectModule(item.id)}
                              className={`w-full text-left px-4 py-2.5 transition-colors cursor-pointer flex flex-col ${
                                active ? 'bg-[#FEF7E0]/70 text-[#080E1B]' : 'hover:bg-[#F5F6F8]'
                              }`}
                            >
                              <span className="text-sm font-semibold flex items-center justify-between">
                                {item.label}
                                {active && <span className="text-xs font-medium text-[#394A9A]">Active</span>}
                              </span>
                              <span className="text-xs text-[#526075] mt-0.5">{item.description}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Global Search, Notifications, Primary Gold Action & Account/Role Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setGlobalSearchOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-slate-200 border border-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Open global search"
            >
              <Search className="w-3.5 h-3.5 text-[#F2B528]" />
              <span>Search</span>
              <span className="tabular-data text-[11px] text-slate-400">⌘K</span>
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setAccountOpen(false);
                }}
                className="relative p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded bg-[#F2B528] text-[#080E1B] text-[10px] font-bold tabular-data flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white text-[#080E1B] border border-[#E5E7EB] rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
                    <span className="text-sm font-semibold">Proactive Alerts</span>
                    <span className="text-xs text-[#526075]">{notifications.length} active</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E7EB]">
                    {notifications.length === 0 ? (
                      <div className="p-5 text-center text-xs text-[#526075]">
                        All SHL commitments and messages are caught up.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={n.onClick}
                          className="w-full text-left px-4 py-3 hover:bg-[#F5F6F8] transition-colors cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-[#080E1B]">{n.title}</p>
                          <p className="text-xs text-[#526075] mt-0.5 line-clamp-2">{n.meta}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Primary Golden Yellow Quick Action */}
            <button
              type="button"
              onClick={() => setQuickCreateType(portalMode === 'crm' ? 'lead' : 'enquiry')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F2B528] hover:bg-[#DFA115] text-[#080E1B] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{portalMode === 'crm' ? 'Quick Create' : 'New Enquiry'}</span>
            </button>

            {/* Account & Demo Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded-md bg-[#394A9A] text-white text-xs font-semibold flex items-center justify-center">
                  {(userProfile?.displayName || authUser?.displayName || 'S').slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden md:inline text-xs font-medium text-white max-w-[110px] truncate">
                  {ROLE_OPTIONS.find((r) => r.id === previewRole)?.label || 'Member'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white text-[#080E1B] border border-[#E5E7EB] rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E5E7EB]">
                    <p className="text-sm font-semibold truncate">{userProfile?.displayName || authUser?.displayName}</p>
                    <p className="text-xs text-[#526075] truncate">{authUser?.email}</p>
                  </div>

                  {isActualAdmin && (
                    <div className="p-2 border-b border-[#E5E7EB]">
                      <p className="px-2 py-1 text-[11px] font-semibold text-[#526075]">
                        Workspace & Role Preview
                      </p>
                      {ROLE_OPTIONS.map((opt) => {
                        const active = previewRole === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setPreviewRole(opt.id);
                              setAccountOpen(false);
                            }}
                            className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                              active ? 'bg-[#080E1B] text-white' : 'hover:bg-[#F5F6F8] text-[#080E1B]'
                            }`}
                          >
                            <span className="flex items-center gap-2 font-medium">
                              {opt.id === 'admin' || opt.id === 'staff' ? (
                                <ShieldCheck className={`w-3.5 h-3.5 ${active ? 'text-[#F2B528]' : 'text-[#394A9A]'}`} />
                              ) : opt.id === 'partner' ? (
                                <Users className={`w-3.5 h-3.5 ${active ? 'text-[#F2B528]' : 'text-[#394A9A]'}`} />
                              ) : (
                                <UserCheck className={`w-3.5 h-3.5 ${active ? 'text-[#F2B528]' : 'text-[#394A9A]'}`} />
                              )}
                              {opt.label}
                            </span>
                            <span className={`text-[11px] ${active ? 'text-[#F2B528]' : 'text-[#526075]'}`}>
                              {opt.scope}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        void signOutUser();
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium text-[#B91C1C] hover:bg-red-50 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 cursor-pointer"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#080E1B] border-t border-white/10 px-4 py-4 max-h-[75vh] overflow-y-auto space-y-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setGlobalSearchOpen(true);
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white/10 text-sm text-slate-200"
            >
              <Search className="w-4 h-4 text-[#F2B528]" />
              Search NEXUS CRM...
            </button>
            {activeGroups.map((group) => (
              <div key={group.id}>
                <p className="text-xs font-semibold text-[#F2B528] mb-1.5 px-1">{group.label}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectModule(item.id)}
                      className={`text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                        item.id === activeModuleId
                          ? 'bg-[#F2B528] text-[#080E1B]'
                          : 'bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Contextual Sibling Sub-Navigation Strip (Clean White Hairline Bar) */}
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 min-h-[44px] py-1.5 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-[#526075] whitespace-nowrap shrink-0 mr-2">
              {portalMode === 'crm' ? 'Internal Staff CRM' : previewRole === 'partner' ? 'Institutional Partner Portal' : 'Student & Customer Portal'}
              <span className="mx-1.5 text-slate-300">/</span>
              <span className="text-[#080E1B] font-semibold">{currentGroup.label}</span>
            </span>

            {currentGroup.items.length > 1 && (
              <div className="flex items-center gap-1 pl-2 border-l border-[#E5E7EB]">
                {currentGroup.items.map((item) => {
                  const active = item.id === activeModuleId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectModule(item.id)}
                      className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EEF1FA] text-[#394A9A] font-semibold'
                          : 'text-[#526075] hover:text-[#080E1B] hover:bg-[#F5F6F8]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3 text-xs text-[#526075] whitespace-nowrap shrink-0">
            <span>Social House Learning</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#394A9A] font-medium">
              {portalMode === 'crm' ? '14 CRM Modules Connected' : 'Self-Service Experience'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-[#E5E7EB] bg-white mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#526075]">
          <span>© 2026 Social House Learning (SHL) · NEXUS Ecosystem</span>
          <span>info.socialhouselearning@gmail.com · Gurugram & Global Delegations</span>
        </div>
      </footer>
    </div>
  );
}
