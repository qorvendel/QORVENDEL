import { useEffect, useState, type FormEvent } from 'react';
import { Download, KeyRound, Loader2, LogOut, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/ui/PageHero';
import { Section } from '../components/ui/Section';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ErrorState } from '../components/ui/FeedbackStates';

interface AdminUser {
  id?: string;
  sub?: string;
  email: string;
  name: string;
  role: 'admin' | 'reviewer';
}

interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  organization: string;
  enquiryType: 'business' | 'general';
  serviceRef: string;
  subject: string;
  message: string;
  status: 'new' | 'in_review' | 'responded' | 'archived';
  emailStatus: string;
  adminNotes: string;
  createdAt: string;
}

interface ApplicationItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  disciplineTrack: string;
  portfolioUrl: string;
  linkedinUrl: string;
  coverNote: string;
  resumeOriginalName: string | null;
  resumeSizeBytes: number | null;
  status: 'submitted' | 'shortlisted' | 'reviewed' | 'archived';
  adminNotes: string;
  createdAt: string;
}

interface AuditLogItem {
  id: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string;
}

interface OverviewStats {
  enquiries: { total: number; byStatus: Record<string, number> };
  applications: { total: number; byStatus: Record<string, number> };
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export function AdminPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<'enquiries' | 'applications' | 'audit' | 'security'>('enquiries');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  usePageMeta({
    title: 'Admin Operations',
    description: 'QORVENDEL internal operations portal for enquiries and talent submissions.',
  });

  const loadDashboard = async (currentUser: AdminUser) => {
    setDataLoading(true);
    try {
      const qs = new URLSearchParams();
      if (statusFilter) qs.set('status', statusFilter);
      if (searchQuery.trim()) qs.set('q', searchQuery.trim());

      const [ovRes, enqRes, appRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/overview`, { credentials: 'include' }),
        fetch(`${API_BASE}/api/admin/enquiries?${qs.toString()}`, { credentials: 'include' }),
        fetch(`${API_BASE}/api/admin/applications?${qs.toString()}`, { credentials: 'include' }),
      ]);

      if (ovRes.ok) {
        const d = await ovRes.json();
        setOverview(d.stats);
      }
      if (enqRes.ok) {
        const d = await enqRes.json();
        setEnquiries(d.items ?? []);
      }
      if (appRes.ok) {
        const d = await appRes.json();
        setApplications(d.items ?? []);
      }
      if (currentUser.role === 'admin') {
        const audRes = await fetch(`${API_BASE}/api/admin/audit-logs?limit=40`, { credentials: 'include' });
        if (audRes.ok) {
          const d = await audRes.json();
          setAuditLogs(d.items ?? []);
        }
      }
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/admin/auth/me`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (active && data.user) {
            setUser(data.user);
            await loadDashboard(data.user);
          }
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        if (res.status >= 500 && !data?.error) {
          setLoginError(`Backend API server is unavailable (HTTP ${res.status}). Start the server on port 8787 and try again.`);
          return;
        }
        setLoginError(data?.error || 'Authentication failed.');
        return;
      }
      setUser(data.user);
      setPassword('');
      await loadDashboard(data.user);
    } catch {
      setLoginError('Unable to reach authentication service.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch(`${API_BASE}/api/admin/auth/logout`, { method: 'POST', credentials: 'include' });
    setUser(null);
    setOverview(null);
    setEnquiries([]);
    setApplications([]);
    setAuditLogs([]);
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryItem['status']) => {
    const res = await fetch(`${API_BASE}/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    if (res.ok && user) await loadDashboard(user);
  };

  const deleteEnquiry = async (id: string) => {
    const res = await fetch(`${API_BASE}/api/admin/enquiries/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok && user) await loadDashboard(user);
  };

  const updateApplicationStatus = async (id: string, status: ApplicationItem['status']) => {
    const res = await fetch(`${API_BASE}/api/admin/applications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    if (res.ok && user) await loadDashboard(user);
  };

  const deleteApplication = async (id: string) => {
    const res = await fetch(`${API_BASE}/api/admin/applications/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (res.ok && user) await loadDashboard(user);
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMessage('');
    if (newPassword !== confirmPassword) {
      setPasswordStatus('error');
      setPasswordMessage('New password and confirmation do not match.');
      return;
    }
    setPasswordStatus('saving');
    try {
      const res = await fetch(`${API_BASE}/api/admin/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setPasswordStatus('error');
        setPasswordMessage(data?.error || 'Could not update password.');
        return;
      }
      setPasswordStatus('success');
      setPasswordMessage('Password updated and previous sessions invalidated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setPasswordStatus('error');
      setPasswordMessage('Unable to reach authentication service.');
    }
  };

  return (
    <>
      <PageHero
        code="Admin"
        eyebrow="Internal Operations"
        title="Enquiry & Talent Administration"
        description="Authenticated management workspace for reviewing QORVENDEL contact enquiries, talent registry profiles, and audit activity."
        badgeLabel="Restricted"
        badgeVariant="info"
      />

      <Section tone="light">
        <Container>
          {authLoading ? (
            <div className="flex items-center gap-3 py-16 text-sm text-[#475569]">
              <Loader2 className="h-4 w-4 animate-spin text-[#0284A8]" aria-hidden="true" />
              Checking session...
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-md border border-[#CBD5E1] bg-white p-8">
              <div className="flex items-center gap-2.5 text-[#0B162C]">
                <ShieldCheck className="h-5 w-5 text-[#0284A8]" aria-hidden="true" />
                <h2 className="text-xl font-semibold">Administrator Sign-In</h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#52627A]">
                Sign in with your configured QORVENDEL administrator credentials.
              </p>

              <form onSubmit={handleLogin} className="mt-6 space-y-5">
                {loginError && <ErrorState tone="light" title="Sign-in failed" description={loginError} />}

                <div>
                  <label htmlFor="admin-email" className="block text-xs font-semibold text-[#0B162C]">
                    Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-[2px] border border-[#CBD5E1] px-3.5 py-2.5 text-sm focus:border-[#0284A8] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="block text-xs font-semibold text-[#0B162C]">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-[2px] border border-[#CBD5E1] px-3.5 py-2.5 text-sm focus:border-[#0284A8] focus:outline-none"
                  />
                </div>

                <Button type="submit" variant="primary" tone="light" className="w-full" disabled={loggingIn}>
                  {loggingIn ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#CBD5E1] pb-5">
                <div>
                  <p className="text-xs font-semibold text-[#036988] uppercase tracking-[0.12em]">
                    Signed in as {user.role}
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#0B162C]">
                    {user.name} ({user.email})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button type="button" variant="secondary" tone="light" onClick={() => loadDashboard(user)}>
                    <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                    Refresh
                  </Button>
                  <Button type="button" variant="secondary" tone="light" onClick={handleLogout}>
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign out
                  </Button>
                </div>
              </div>

              {overview && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <p className="text-xs text-[#52627A]">Total Enquiries</p>
                    <p className="mt-2 text-2xl font-semibold text-[#0B162C] tabular-nums">{overview.enquiries.total}</p>
                  </div>
                  <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <p className="text-xs text-[#52627A]">New Enquiries</p>
                    <p className="mt-2 text-2xl font-semibold text-[#036988] tabular-nums">{overview.enquiries.byStatus.new ?? 0}</p>
                  </div>
                  <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <p className="text-xs text-[#52627A]">Talent Submissions</p>
                    <p className="mt-2 text-2xl font-semibold text-[#0B162C] tabular-nums">{overview.applications.total}</p>
                  </div>
                  <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <p className="text-xs text-[#52627A]">Shortlisted Profiles</p>
                    <p className="mt-2 text-2xl font-semibold text-[#036988] tabular-nums">{overview.applications.byStatus.shortlisted ?? 0}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <div className="flex gap-6">
                  {(['enquiries', 'applications', ...(user.role === 'admin' ? ['audit'] : []), 'security'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTab(t as typeof tab)}
                      className={`border-b-2 pb-2 text-sm font-semibold capitalize cursor-pointer ${
                        tab === t ? 'border-[#0B162C] text-[#0B162C]' : 'border-transparent text-[#52627A] hover:text-[#0B162C]'
                      }`}
                    >
                      {t === 'audit' ? 'Audit Logs' : t === 'security' ? 'Security' : t}
                    </button>
                  ))}
                </div>

                {tab !== 'audit' && tab !== 'security' && (
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, email..."
                      className="rounded-[2px] border border-[#CBD5E1] px-3 py-1.5 text-xs focus:border-[#0284A8] focus:outline-none"
                    />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded-[2px] border border-[#CBD5E1] px-3 py-1.5 text-xs focus:border-[#0284A8] focus:outline-none"
                    >
                      <option value="">All statuses</option>
                      {tab === 'enquiries' ? (
                        <>
                          <option value="new">New</option>
                          <option value="in_review">In review</option>
                          <option value="responded">Responded</option>
                          <option value="archived">Archived</option>
                        </>
                      ) : (
                        <>
                          <option value="submitted">Submitted</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="archived">Archived</option>
                        </>
                      )}
                    </select>
                    <Button type="button" variant="secondary" tone="light" onClick={() => loadDashboard(user)}>
                      Filter
                    </Button>
                  </div>
                )}
              </div>

              {tab === 'enquiries' && (
                <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0]">
                  {enquiries.length === 0 ? (
                    <p className="p-6 text-sm text-[#52627A]">No enquiries found.</p>
                  ) : (
                    enquiries.map((item) => (
                      <div key={item.id} className="p-6 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-sm font-semibold text-[#0B162C]">{item.subject}</span>
                              <StatusBadge label={item.status} variant="info" tone="light" />
                              <span className="text-xs text-[#52627A]">Email: {item.emailStatus}</span>
                            </div>
                            <p className="mt-1 text-xs text-[#475569]">
                              {item.name} ({item.email}){item.organization ? ` · ${item.organization}` : ''} · {item.enquiryType}
                              {item.serviceRef ? ` · ${item.serviceRef}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={item.status}
                              onChange={(e) => updateEnquiryStatus(item.id, e.target.value as EnquiryItem['status'])}
                              className="rounded-[2px] border border-[#CBD5E1] px-2.5 py-1 text-xs"
                            >
                              <option value="new">New</option>
                              <option value="in_review">In review</option>
                              <option value="responded">Responded</option>
                              <option value="archived">Archived</option>
                            </select>
                            {user.role === 'admin' && (
                              <button
                                type="button"
                                onClick={() => deleteEnquiry(item.id)}
                                aria-label="Delete enquiry"
                                className="p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-[#334155] whitespace-pre-wrap">{item.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'applications' && (
                <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0]">
                  {applications.length === 0 ? (
                    <p className="p-6 text-sm text-[#52627A]">No talent submissions found.</p>
                  ) : (
                    applications.map((item) => (
                      <div key={item.id} className="p-6 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-sm font-semibold text-[#0B162C]">{item.fullName}</span>
                              <StatusBadge label={item.status} variant="info" tone="light" />
                              <span className="text-xs font-medium text-[#036988]">{item.disciplineTrack}</span>
                            </div>
                            <p className="mt-1 text-xs text-[#475569]">
                              {item.email}{item.location ? ` · ${item.location}` : ''}{item.phone ? ` · ${item.phone}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.resumeOriginalName && (
                              <a
                                href={`${API_BASE}/api/admin/applications/${item.id}/resume`}
                                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#CBD5E1] px-2.5 py-1 text-xs font-medium text-[#0B162C] hover:border-[#0284A8]"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                Resume
                              </a>
                            )}
                            <select
                              value={item.status}
                              onChange={(e) => updateApplicationStatus(item.id, e.target.value as ApplicationItem['status'])}
                              className="rounded-[2px] border border-[#CBD5E1] px-2.5 py-1 text-xs"
                            >
                              <option value="submitted">Submitted</option>
                              <option value="shortlisted">Shortlisted</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="archived">Archived</option>
                            </select>
                            {user.role === 'admin' && (
                              <button
                                type="button"
                                onClick={() => deleteApplication(item.id)}
                                aria-label="Delete application"
                                className="p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-[#334155] whitespace-pre-wrap">{item.coverNote}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'audit' && (
                <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0]">
                  {auditLogs.length === 0 ? (
                    <p className="p-6 text-sm text-[#52627A]">No audit events recorded yet.</p>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs">
                        <span className="font-semibold text-[#0B162C]">{log.action}</span>
                        <span className="text-[#475569]">{log.actorEmail} · {log.targetType}:{log.targetId}</span>
                        <span className="text-[#64748B] tabular-nums">{log.createdAt}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'security' && (
                <div className="max-w-lg border border-[#E2E8F0] bg-white p-6 space-y-5">
                  <div className="flex items-center gap-2 text-[#0B162C]">
                    <KeyRound className="h-4 w-4 text-[#0284A8]" aria-hidden="true" />
                    <h3 className="text-base font-semibold">Change Administrator Password</h3>
                  </div>
                  <p className="text-xs leading-relaxed text-[#52627A]">
                    Requires at least 8 characters including uppercase, lowercase, number, and symbol.
                    Updating your password revokes all prior active sessions.
                  </p>

                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    {passwordStatus === 'error' && passwordMessage && (
                      <ErrorState tone="light" title="Password update failed" description={passwordMessage} />
                    )}
                    {passwordStatus === 'success' && passwordMessage && (
                      <p role="status" className="border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                        {passwordMessage}
                      </p>
                    )}

                    <div>
                      <label htmlFor="sec-current-pw" className="block text-xs font-semibold text-[#0B162C]">
                        Current password
                      </label>
                      <input
                        id="sec-current-pw"
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="mt-1.5 w-full rounded-[2px] border border-[#CBD5E1] px-3.5 py-2 text-sm focus:border-[#0284A8] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="sec-new-pw" className="block text-xs font-semibold text-[#0B162C]">
                        New password
                      </label>
                      <input
                        id="sec-new-pw"
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="mt-1.5 w-full rounded-[2px] border border-[#CBD5E1] px-3.5 py-2 text-sm focus:border-[#0284A8] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="sec-confirm-pw" className="block text-xs font-semibold text-[#0B162C]">
                        Confirm new password
                      </label>
                      <input
                        id="sec-confirm-pw"
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="mt-1.5 w-full rounded-[2px] border border-[#CBD5E1] px-3.5 py-2 text-sm focus:border-[#0284A8] focus:outline-none"
                      />
                    </div>

                    <Button type="submit" variant="primary" tone="light" disabled={passwordStatus === 'saving'}>
                      {passwordStatus === 'saving' ? 'Updating...' : 'Update password'}
                    </Button>
                  </form>
                </div>
              )}
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
