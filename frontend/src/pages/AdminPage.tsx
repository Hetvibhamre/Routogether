import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, BarChart3, Users, Building, MessageSquare, History, 
  PlusCircle, RefreshCw, CheckCircle2, AlertCircle, ArrowUpRight, 
  Send, GitMerge, FileText, XCircle, Search, Clock, DollarSign 
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<'overview' | 'groups' | 'negotiations' | 'providers' | 'support' | 'audits'>('overview');

  // Overview Data
  const [metrics, setMetrics] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  // Group Management
  const [groups, setGroups] = useState<any[]>([]);
  const [selectedGroupForStatus, setSelectedGroupForStatus] = useState<any | null>(null);
  const [newStatusValue, setNewStatusValue] = useState<string>('');
  const [cancellationReason, setCancellationReason] = useState<string>('');

  // Carrier RFP Generator Modal
  const [rfpModalOpen, setRfpModalOpen] = useState(false);
  const [selectedGroupForRfp, setSelectedGroupForRfp] = useState<any | null>(null);
  const [rfpProviderId, setRfpProviderId] = useState('');
  const [generatedRfpText, setGeneratedRfpText] = useState<string | null>(null);
  const [rfpGenerating, setRfpGenerating] = useState(false);
  const [rfpCopied, setRfpCopied] = useState(false);

  // Group Merge Modal
  const [isMergeOpen, setIsMergeOpen] = useState(false);
  const [targetGroupId, setTargetGroupId] = useState('');
  const [sourceGroupId, setSourceGroupId] = useState('');
  const [mergeReason, setMergeReason] = useState('Consolidating passenger demand to cross airline negotiation threshold');

  // Bulk Negotiation & Quotation Recording
  const [providers, setProviders] = useState<any[]>([]);
  const [quoteGroupId, setQuoteGroupId] = useState('');
  const [quoteProviderId, setQuoteProviderId] = useState('');
  const [quoteMode, setQuoteMode] = useState('FLIGHT');
  const [quoteTotalFare, setQuoteTotalFare] = useState<number>(150000);
  const [quotePerPaxFare, setQuotePerPaxFare] = useState<number>(5500);
  const [quoteSeats, setQuoteSeats] = useState<number>(25);
  const [quotePolicy, setQuotePolicy] = useState('Full refund minus ₹500 fee up to 48 hours prior to departure.');
  const [quoteDaysValid, setQuoteDaysValid] = useState<number>(3);
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);

  // Offer Dispatching
  const [publishGroupId, setPublishGroupId] = useState('');
  const [publishQuoteId, setPublishQuoteId] = useState('');
  const [publishTitle, setPublishTitle] = useState('Official Festive Carrier Bulk Fare');
  const [publishOfferFare, setPublishOfferFare] = useState<number>(5500);
  const [publishRetailFare, setPublishRetailFare] = useState<number>(9500);
  const [publishFee, setPublishFee] = useState<number>(199);
  const [publishValidDays, setPublishValidDays] = useState<number>(3);
  const [publishTerms, setPublishTerms] = useState('Confirmed seat with 15kg baggage. Non-stop morning schedule.');
  const [publishSubmitting, setPublishSubmitting] = useState(false);

  // New Provider Form
  const [newProviderName, setNewProviderName] = useState('');
  const [newProviderCode, setNewProviderCode] = useState('');
  const [newProviderCategory, setNewProviderCategory] = useState<'FLIGHT' | 'BUS' | 'TRAIN_PARTNER' | 'PRIVATE_CHARTER'>('BUS');
  const [newProviderEmail, setNewProviderEmail] = useState('');
  const [newProviderPhone, setNewProviderPhone] = useState('');

  // Support Tickets
  const [adminTickets, setAdminTickets] = useState<any[]>([]);
  const [replyTicketId, setReplyTicketId] = useState<string | null>(null);
  const [ticketReplyMessage, setTicketReplyMessage] = useState('');

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Alerts
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user || (user.role !== 'ADMIN' && user.role !== 'OPS_MANAGER')) {
      navigate('/auth?mode=login&redirect=/admin');
      return;
    }
    loadOverviewData();
  }, [user]);

  const loadOverviewData = async () => {
    setLoadingOverview(true);
    try {
      const [overviewRes, groupsRes, providersRes, ticketsRes, logsRes] = await Promise.all([
        api.getAdminOverview(),
        api.getGroups({ sortBy: 'date' }),
        api.listProviders(),
        api.getAdminTickets().catch(() => ({ tickets: [] })),
        api.getAuditLogs().catch(() => ({ logs: [] }))
      ]);

      setMetrics(overviewRes.metrics);
      setCharts(overviewRes.charts);
      setGroups(groupsRes.groups || []);
      setProviders(providersRes.providers || []);
      setAdminTickets(ticketsRes.tickets || []);
      setAuditLogs(logsRes.logs || []);

      if (groupsRes.groups && groupsRes.groups.length > 0) {
        setQuoteGroupId(groupsRes.groups[0].id);
        setPublishGroupId(groupsRes.groups[0].id);
      }
      if (providersRes.providers && providersRes.providers.length > 0) {
        setQuoteProviderId(providersRes.providers[0].id);
      }
    } catch (err) {
      console.error('Failed to load admin console:', err);
    } finally {
      setLoadingOverview(false);
    }
  };

  const handleOpenRfpModal = (group: any) => {
    setSelectedGroupForRfp(group);
    setGeneratedRfpText(null);
    setRfpCopied(false);
    setRfpModalOpen(true);
  };

  const handleGenerateRfp = async () => {
    if (!selectedGroupForRfp) return;
    setRfpGenerating(true);
    try {
      const res = await api.generateCarrierEnquiry(selectedGroupForRfp.id, {
        providerId: rfpProviderId || undefined
      });
      setGeneratedRfpText(res.rfpText);
    } catch (err: any) {
      alert(err.message || 'Failed to generate RFP enquiry');
    } finally {
      setRfpGenerating(false);
    }
  };

  const handleCopyRfp = () => {
    if (!generatedRfpText) return;
    navigator.clipboard.writeText(generatedRfpText);
    setRfpCopied(true);
    setTimeout(() => setRfpCopied(false), 2000);
  };

  const handleUpdateStatus = async (groupId: string, newStatus: string) => {
    try {
      await api.updateGroupStatus(groupId, {
        status: newStatus,
        cancellationReason: newStatus === 'CANCELLED' ? cancellationReason : undefined
      });
      setStatusMessage(`Group status updated to ${newStatus}.`);
      setSelectedGroupForStatus(null);
      await loadOverviewData();
    } catch (err: any) {
      alert(err.message || 'Status update failed');
    }
  };

  const handleMergeGroups = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetGroupId || !sourceGroupId || targetGroupId === sourceGroupId) {
      alert('Please select two distinct compatible groups.');
      return;
    }
    try {
      const res = await api.mergeGroups({
        targetGroupId,
        sourceGroupId,
        reason: mergeReason
      });
      setStatusMessage(res.message);
      setIsMergeOpen(false);
      await loadOverviewData();
    } catch (err: any) {
      alert(err.message || 'Merge failed');
    }
  };

  const handleRecordQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteSubmitting(true);
    try {
      await api.recordQuotation({
        groupId: quoteGroupId,
        providerId: quoteProviderId,
        transportMode: quoteMode,
        totalQuotedFare: quoteTotalFare,
        perPaxFare: quotePerPaxFare,
        seatsAllocated: quoteSeats,
        cancellationPolicy: quotePolicy,
        validUntilDays: quoteDaysValid
      });
      setStatusMessage('Carrier quotation recorded. Group updated to QUOTE_RECEIVED!');
      await loadOverviewData();
    } catch (err: any) {
      alert(err.message || 'Failed to record quote');
    } finally {
      setQuoteSubmitting(false);
    }
  };

  const handlePublishOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishSubmitting(true);
    try {
      // Find quote id for group
      const targetGroup = groups.find((g) => g.id === publishGroupId);
      const quoteId = targetGroup?.quotations?.[0]?.id || targetGroup?.activeOffer?.quotationId;

      await api.publishOffer({
        groupId: publishGroupId,
        quotationId: publishQuoteId || quoteId || 'simulated-quotation-ref',
        title: publishTitle,
        offerPerPaxFare: publishOfferFare,
        originalRetailPerPax: publishRetailFare,
        bookingFeePerPax: publishFee,
        validDays: publishValidDays,
        summaryTerms: publishTerms
      });

      setStatusMessage('Offer successfully published! Instant notifications dispatched to all passengers.');
      await loadOverviewData();
    } catch (err: any) {
      alert(err.message || 'Failed to publish offer');
    } finally {
      setPublishSubmitting(false);
    }
  };

  const handleCreateProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createProvider({
        name: newProviderName,
        code: newProviderCode.toUpperCase(),
        category: newProviderCategory,
        contactEmail: newProviderEmail,
        contactPhone: newProviderPhone,
        routesServed: 'All Key Indian Corridors'
      });
      setStatusMessage(`Provider ${newProviderName} added to directory!`);
      setNewProviderName('');
      setNewProviderCode('');
      setNewProviderEmail('');
      setNewProviderPhone('');
      await loadOverviewData();
    } catch (err: any) {
      alert(err.message || 'Failed to create provider');
    }
  };

  const handleReplyTicket = async (ticketId: string) => {
    try {
      await api.updateAdminTicket(ticketId, {
        status: 'RESOLVED',
        adminResponse: ticketReplyMessage
      });
      setStatusMessage('Ticket resolved and response sent to passenger.');
      setReplyTicketId(null);
      setTicketReplyMessage('');
      await loadOverviewData();
    } catch (err: any) {
      alert(err.message || 'Failed to update ticket');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      {/* ADMIN SIDEBAR NAVIGATION */}
      <aside className="w-full md:w-64 bg-brand-midnight border-r border-slate-800 p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-brand-saffron/20 text-brand-saffron flex items-center justify-center font-bold">
              <Shield className="w-4 h-4 text-brand-saffron" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-white font-brand">ROUTOGETHER</div>
              <div className="text-[10px] text-brand-saffron uppercase font-bold tracking-widest">
                Operations & Admin
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/60 text-xs">
            <div className="text-[10px] text-slate-400">Signed In As</div>
            <div className="font-bold text-white mt-0.5">{user.fullName}</div>
            <div className="text-[10px] text-brand-teal font-semibold mt-0.5">{user.role}</div>
          </div>

          <nav className="space-y-1 text-xs font-bold">
            {[
              { key: 'overview', label: 'Dashboard Overview', icon: BarChart3 },
              { key: 'groups', label: 'Group Management', icon: Users },
              { key: 'negotiations', label: 'Bulk Negotiation Console', icon: DollarSign },
              { key: 'providers', label: 'Provider Directory', icon: Building },
              { key: 'support', label: 'Support Resolution', icon: MessageSquare },
              { key: 'audits', label: 'Audit Trail Logs', icon: History }
            ].map((item) => {
              const isAct = activeSection === item.key;
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveSection(item.key as any)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition ${
                    isAct
                      ? 'bg-brand-saffron text-brand-midnight font-extrabold shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800 text-[11px] text-slate-500">
          ROUTOGETHER Engine v1.0.0
        </div>
      </aside>

      {/* MAIN ADMIN WORKSPACE */}
      <main className="flex-1 p-6 sm:p-10 space-y-8 overflow-y-auto">
        {statusMessage && (
          <div className="p-4 bg-emerald-950 border border-emerald-700 text-emerald-200 text-xs rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{statusMessage}</span>
            </div>
            <button onClick={() => setStatusMessage(null)} className="text-emerald-400 hover:text-white">✕</button>
          </div>
        )}

        {/* SECTION 1: OVERVIEW & KPIS */}
        {activeSection === 'overview' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-extrabold text-white font-brand">Platform Overview & Metrics</h2>
                <p className="text-xs text-slate-400 mt-1">Aggregated passenger demand and carrier quotation performance</p>
              </div>
              <button
                onClick={loadOverviewData}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Live KPIs
              </button>
            </div>

            {loadingOverview ? (
              <div className="py-12 text-center text-slate-400 text-xs">Loading operational metrics...</div>
            ) : (
              <>
                {/* Metrics Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Registered Customers</div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white font-brand mt-1">
                      {metrics?.totalCustomers || 0}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">Across 20 Indian cities</div>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Travel Groups</div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-brand-saffron font-brand mt-1">
                      {metrics?.activeGroups || 0}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">{metrics?.groupsReadyForNegotiation || 0} groups ready for negotiation</div>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Platform Booking Revenue</div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-brand-mint font-brand mt-1">
                      ₹{(metrics?.totalBookingFeeRevenue || 0).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">Facilitation fee accrual</div>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700/80">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Estimated Passenger Savings</div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-brand mt-1">
                      ₹{(metrics?.estimatedPassengerSavings || 0).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">Direct savings vs solo surge fares</div>
                  </div>
                </div>

                {/* Popular Corridors & Transport Distribution */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700 space-y-4">
                    <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                      Top Festive Travel Corridors
                    </h3>
                    <div className="space-y-3">
                      {charts?.popularRoutes?.map((r: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-slate-900 rounded-xl text-xs">
                          <span className="font-bold text-slate-200">{r.route}</span>
                          <span className="px-2.5 py-1 rounded-full bg-slate-800 text-brand-saffron font-extrabold">
                            {r.count} Group{r.count > 1 ? 's' : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 rounded-3xl bg-slate-800/80 border border-slate-700 space-y-4">
                    <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                      Transport Mode Distribution
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {Object.entries(charts?.transportDistribution || {}).map(([mode, count]: any) => (
                        <div key={mode} className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                          <div className="text-slate-400 uppercase font-bold text-[10px]">{mode}</div>
                          <div className="text-xl font-extrabold text-white mt-1">{count} Group{count > 1 ? 's' : ''}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* SECTION 2: GROUP MANAGEMENT */}
        {activeSection === 'groups' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-white font-brand">Travel Group Management</h2>
                <p className="text-xs text-slate-400 mt-1">Monitor passenger accumulation, adjust thresholds, or merge compatible corridors</p>
              </div>

              <button
                onClick={() => setIsMergeOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-tealDark text-white text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto"
              >
                <GitMerge className="w-4 h-4" />
                <span>Merge Compatible Groups</span>
              </button>
            </div>

            {/* Groups Table */}
            <div className="bg-slate-800/90 rounded-3xl border border-slate-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700">
                    <tr>
                      <th className="p-4">Group Code & Route</th>
                      <th className="p-4">Travel Date</th>
                      <th className="p-4">Mode</th>
                      <th className="p-4">Committed / Threshold</th>
                      <th className="p-4">Current Status</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {groups.map((g) => (
                      <tr key={g.id} className="hover:bg-slate-750">
                        <td className="p-4">
                          <div className="font-bold text-white">{g.groupCode}</div>
                          <div className="text-slate-400">{g.originCity} → {g.destinationCity}</div>
                        </td>
                        <td className="p-4 font-mono text-slate-300">
                          {g.travelDate}
                        </td>
                        <td className="p-4 font-semibold text-slate-300">
                          {g.preferredTransport}
                        </td>
                        <td className="p-4">
                          <span className="font-extrabold text-brand-saffron">
                            {g.passengerStats?.committed || 0}
                          </span>
                          <span className="text-slate-400"> / {g.minThreshold}</span>
                        </td>
                        <td className="p-4">
                          <StatusBadge status={g.status} size="sm" />
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setSelectedGroupForStatus(g)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold"
                            >
                              Status
                            </button>
                            <button
                              onClick={() => handleOpenRfpModal(g)}
                              className="px-2.5 py-1.5 rounded-lg bg-brand-midnight hover:bg-slate-700 text-brand-saffron border border-slate-700 text-xs font-bold flex items-center gap-1"
                            >
                              <FileText className="w-3 h-3" />
                              <span>RFP</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: BULK NEGOTIATION CONSOLE */}
        {activeSection === 'negotiations' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Record Provider Quotation */}
            <div className="lg:col-span-6 bg-slate-800/90 rounded-3xl p-6 border border-slate-700 space-y-4">
              <div className="flex items-center gap-2 text-brand-saffron font-bold text-xs uppercase tracking-wider">
                <FileText className="w-4 h-4" /> Carrier Desk Workflow
              </div>
              <h3 className="text-lg font-extrabold text-white font-brand">
                1. Record Carrier Quotation Received
              </h3>
              <p className="text-xs text-slate-400">
                Log the negotiated quotation received from airline or bus carrier desks.
              </p>

              <form onSubmit={handleRecordQuotation} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Target Travel Group</label>
                  <select
                    value={quoteGroupId}
                    onChange={(e) => setQuoteGroupId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  >
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.groupCode}: {g.originCity} → {g.destinationCity} ({g.travelDate})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Carrier Provider</label>
                    <select
                      value={quoteProviderId}
                      onChange={(e) => setQuoteProviderId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    >
                      {providers.map((p) => (
                        <option key={p.id} value={p.id}>{p.name} ({p.category})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Mode</label>
                    <select
                      value={quoteMode}
                      onChange={(e) => setQuoteMode(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    >
                      <option value="FLIGHT">Flight</option>
                      <option value="BUS">AC Sleeper Bus</option>
                      <option value="PRIVATE_CHARTER">Private Fleet</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Quoted Per-Pax (₹)</label>
                    <input
                      type="number"
                      value={quotePerPaxFare}
                      onChange={(e) => setQuotePerPaxFare(parseFloat(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Seats Allocated</label>
                    <input
                      type="number"
                      value={quoteSeats}
                      onChange={(e) => setQuoteSeats(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Valid Days</label>
                    <input
                      type="number"
                      value={quoteDaysValid}
                      onChange={(e) => setQuoteDaysValid(parseInt(e.target.value, 10))}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Cancellation & Luggage Terms</label>
                  <textarea
                    rows={2}
                    value={quotePolicy}
                    onChange={(e) => setQuotePolicy(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={quoteSubmitting}
                  className="w-full py-2.5 rounded-xl bg-brand-teal hover:bg-brand-tealDark text-white font-bold transition shadow-sm"
                >
                  {quoteSubmitting ? 'Recording...' : 'Record Carrier Quotation'}
                </button>
              </form>
            </div>

            {/* Publish Offer to Group */}
            <div className="lg:col-span-6 bg-slate-800/90 rounded-3xl p-6 border border-slate-700 space-y-4">
              <div className="flex items-center gap-2 text-brand-mint font-bold text-xs uppercase tracking-wider">
                <Send className="w-4 h-4" /> Passenger Dispatch
              </div>
              <h3 className="text-lg font-extrabold text-white font-brand">
                2. Publish Negotiated Offer to Passengers
              </h3>
              <p className="text-xs text-slate-400">
                Presents the verified offer to all committed and interested group passengers.
              </p>

              <form onSubmit={handlePublishOffer} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Target Group</label>
                  <select
                    value={publishGroupId}
                    onChange={(e) => setPublishGroupId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  >
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.groupCode}: {g.originCity} → {g.destinationCity}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Offer Display Title</label>
                  <input
                    type="text"
                    value={publishTitle}
                    onChange={(e) => setPublishTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Offer Fare / Pax (₹)</label>
                    <input
                      type="number"
                      value={publishOfferFare}
                      onChange={(e) => setPublishOfferFare(parseFloat(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Retail Fare (₹)</label>
                    <input
                      type="number"
                      value={publishRetailFare}
                      onChange={(e) => setPublishRetailFare(parseFloat(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Facilitation Fee</label>
                    <input
                      type="number"
                      value={publishFee}
                      onChange={(e) => setPublishFee(parseFloat(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Offer Terms & Summary</label>
                  <textarea
                    rows={2}
                    value={publishTerms}
                    onChange={(e) => setPublishTerms(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={publishSubmitting}
                  className="w-full py-2.5 rounded-xl bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight font-extrabold transition shadow-sm"
                >
                  {publishSubmitting ? 'Publishing...' : 'Publish & Dispatch Offer to Group'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SECTION 4: PROVIDER DIRECTORY */}
        {activeSection === 'providers' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-extrabold text-white font-brand">Transport Providers & Carriers</h2>
              <p className="text-xs text-slate-400 mt-1">Authorized airlines, coach operators, and fleet networks</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Existing Providers */}
              <div className="lg:col-span-8 space-y-3">
                {providers.map((p) => (
                  <div key={p.id} className="p-4 bg-slate-800/90 rounded-2xl border border-slate-700 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-white text-sm">{p.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 font-mono font-bold">
                          {p.code}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold">
                          {p.category}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Contact: {p.contactEmail} • {p.contactPhone}
                      </div>
                    </div>

                    <div className="text-right text-xs">
                      <span className="text-slate-400">Min. Group Size:</span>
                      <div className="font-bold text-white">{p.supportedMinGroupSize} Pax</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Provider */}
              <div className="lg:col-span-4 bg-slate-800/90 rounded-3xl p-6 border border-slate-700 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Add Transport Carrier
                </h3>
                <form onSubmit={handleCreateProvider} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Company / Carrier Name</label>
                    <input
                      type="text"
                      required
                      value={newProviderName}
                      onChange={(e) => setNewProviderName(e.target.value)}
                      placeholder="e.g. Akasa Air Commercial"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Code</label>
                      <input
                        type="text"
                        required
                        value={newProviderCode}
                        onChange={(e) => setNewProviderCode(e.target.value)}
                        placeholder="e.g. AKASA"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Category</label>
                      <select
                        value={newProviderCategory}
                        onChange={(e: any) => setNewProviderCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                      >
                        <option value="FLIGHT">Flight</option>
                        <option value="BUS">Bus</option>
                        <option value="PRIVATE_CHARTER">Private Fleet</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Contact Email</label>
                    <input
                      type="email"
                      required
                      value={newProviderEmail}
                      onChange={(e) => setNewProviderEmail(e.target.value)}
                      placeholder="desk@carrier.com"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Contact Phone</label>
                    <input
                      type="text"
                      required
                      value={newProviderPhone}
                      onChange={(e) => setNewProviderPhone(e.target.value)}
                      placeholder="+91 11 ..."
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-brand-teal hover:bg-brand-tealDark text-white font-bold transition shadow-sm mt-2"
                  >
                    Add Provider to System
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 5: SUPPORT RESOLUTION */}
        {activeSection === 'support' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-white font-brand">Customer Support & Resolutions</h2>
              <p className="text-xs text-slate-400 mt-1">Review inquiries, group concerns, and refund requests</p>
            </div>

            <div className="space-y-3">
              {adminTickets.map((t) => (
                <div key={t.id} className="p-5 bg-slate-800/90 rounded-2xl border border-slate-700 text-xs space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-extrabold text-white text-sm">{t.ticketNumber} • {t.subject}</span>
                      <span className="text-slate-400 ml-2">from {t.user?.fullName} ({t.user?.email})</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      t.status === 'RESOLVED' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                    }`}>
                      {t.status}
                    </span>
                  </div>

                  <p className="text-slate-300 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    "{t.message}"
                  </p>

                  {t.adminResponse && (
                    <div className="text-[11px] text-emerald-300 bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-800/60">
                      <strong>Resolution:</strong> {t.adminResponse}
                    </div>
                  )}

                  {t.status !== 'RESOLVED' && (
                    <div className="pt-2 flex items-center gap-3">
                      {replyTicketId === t.id ? (
                        <div className="w-full space-y-2">
                          <input
                            type="text"
                            value={ticketReplyMessage}
                            onChange={(e) => setTicketReplyMessage(e.target.value)}
                            placeholder="Type resolution message..."
                            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setReplyTicketId(null)}
                              className="px-3 py-1 rounded-lg bg-slate-700 text-slate-300 text-xs"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleReplyTicket(t.id)}
                              className="px-4 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs"
                            >
                              Send Resolution
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setReplyTicketId(t.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-brand-midnight border border-slate-700 text-brand-saffron text-xs font-bold hover:bg-slate-800"
                        >
                          Resolve & Reply
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 6: AUDIT TRAIL LOGS */}
        {activeSection === 'audits' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-white font-brand">Administrative Audit Logs</h2>
              <p className="text-xs text-slate-400 mt-1">Immutable track of administrative operations and offer publications</p>
            </div>

            <div className="bg-slate-800/90 rounded-3xl border border-slate-700 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700">
                  <tr>
                    <th className="p-4">Timestamp</th>
                    <th className="p-4">Admin</th>
                    <th className="p-4">Action</th>
                    <th className="p-4">Entity</th>
                    <th className="p-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60 font-mono text-[11px]">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-750">
                      <td className="p-4 text-slate-400">{new Date(log.timestamp).toLocaleString('en-IN')}</td>
                      <td className="p-4 text-white font-bold">{log.admin?.fullName || 'System'}</td>
                      <td className="p-4 text-brand-saffron font-bold">{log.action}</td>
                      <td className="p-4 text-slate-300">{log.entityType} ({log.entityId.slice(0, 8)})</td>
                      <td className="p-4 text-slate-400 max-w-xs truncate">{log.detailsJson}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* UPDATE STATUS MODAL */}
      {selectedGroupForStatus && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-3xl max-w-md w-full p-6 border border-slate-700 text-slate-100 space-y-4">
            <h3 className="text-lg font-bold font-brand">
              Update Status for {selectedGroupForStatus.groupCode}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Select New Status</label>
                <select
                  defaultValue={selectedGroupForStatus.status}
                  onChange={(e) => setNewStatusValue(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                >
                  <option value="COLLECTING">COLLECTING (Collecting Passengers)</option>
                  <option value="THRESHOLD_REACHED">THRESHOLD_REACHED (Minimum Reached)</option>
                  <option value="NEGOTIATION_INITIATED">NEGOTIATION_INITIATED (Negotiating)</option>
                  <option value="QUOTE_RECEIVED">QUOTE_RECEIVED (Carrier Quoted)</option>
                  <option value="OFFER_SENT">OFFER_SENT (Offer Active)</option>
                  <option value="BOOKING_IN_PROGRESS">BOOKING_IN_PROGRESS</option>
                  <option value="CONFIRMED">CONFIRMED (Booking Confirmed)</option>
                  <option value="CLOSED">CLOSED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              {newStatusValue === 'CANCELLED' && (
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Cancellation Reason</label>
                  <input
                    type="text"
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    placeholder="e.g. Insufficient carrier seat inventory..."
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedGroupForStatus(null)}
                className="px-4 py-2 rounded-xl bg-slate-700 text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdateStatus(selectedGroupForStatus.id, newStatusValue || selectedGroupForStatus.status)}
                className="px-4 py-2 rounded-xl bg-brand-saffron text-brand-midnight text-xs font-extrabold"
              >
                Apply Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MERGE GROUPS MODAL */}
      {isMergeOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-3xl max-w-lg w-full p-6 border border-slate-700 text-slate-100 space-y-4">
            <h3 className="text-lg font-bold font-brand flex items-center gap-2">
              <GitMerge className="w-5 h-5 text-brand-teal" />
              <span>Merge Compatible Groups</span>
            </h3>
            <p className="text-xs text-slate-400">
              Combines passengers from a source group into a primary target group on the same route to reach the carrier threshold faster.
            </p>

            <form onSubmit={handleMergeGroups} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Primary Target Group (Will remain active)</label>
                <select
                  value={targetGroupId}
                  onChange={(e) => setTargetGroupId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                >
                  <option value="">Select target group</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.groupCode}: {g.originCity} → {g.destinationCity} ({g.travelDate})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Source Group (Will be merged and closed)</label>
                <select
                  value={sourceGroupId}
                  onChange={(e) => setSourceGroupId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                >
                  <option value="">Select source group to merge in</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.groupCode}: {g.originCity} → {g.destinationCity} ({g.travelDate})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Merge Reason / Audit Note</label>
                <input
                  type="text"
                  value={mergeReason}
                  onChange={(e) => setMergeReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsMergeOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-teal text-white text-xs font-extrabold"
                >
                  Confirm & Execute Merge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CARRIER RFP ENQUIRY MODAL */}
      {rfpModalOpen && selectedGroupForRfp && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-3xl max-w-2xl w-full p-6 border border-slate-700 text-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-700">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-brand-saffron">
                  Official Procurement Document
                </div>
                <h3 className="text-lg font-bold font-brand mt-0.5">
                  Generate Carrier Enquiry (RFP) — {selectedGroupForRfp.groupCode}
                </h3>
              </div>
              <button
                onClick={() => setRfpModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Target Carrier Provider</label>
                  <select
                    value={rfpProviderId}
                    onChange={(e) => setRfpProviderId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                  >
                    <option value="">Default / Open Group Desk</option>
                    {providers.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.category})</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleGenerateRfp}
                    disabled={rfpGenerating}
                    className="w-full py-2 bg-brand-saffron hover:bg-brand-saffronDark text-brand-midnight font-extrabold rounded-xl transition"
                  >
                    {rfpGenerating ? 'Generating RFP...' : 'Compile Official RFP Draft'}
                  </button>
                </div>
              </div>

              {generatedRfpText && (
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between items-center text-[11px] text-slate-400">
                    <span>Generated Procurement Letter:</span>
                    <button
                      type="button"
                      onClick={handleCopyRfp}
                      className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded-lg text-white font-bold"
                    >
                      {rfpCopied ? '✓ Copied to Clipboard!' : 'Copy Letter to Clipboard'}
                    </button>
                  </div>
                  <pre className="p-4 bg-slate-950 rounded-2xl border border-slate-700 font-mono text-[11px] text-slate-300 max-h-72 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                    {generatedRfpText}
                  </pre>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setRfpModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

