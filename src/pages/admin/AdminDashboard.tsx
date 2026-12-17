import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LuShieldCheck, LuShoppingBag, LuCalendar,
  LuMessageSquare, LuCheck, LuX, LuTrash2, LuSearch,
  LuExternalLink, LuUserCheck, LuMail, LuHouse, LuUsers,
  LuLifeBuoy, LuCreditCard, LuRefreshCw, LuFootprints,
  LuMapPin, LuGraduationCap, LuBriefcase, LuHeart,
  LuMegaphone, LuEye, LuMousePointer, LuPackageCheck,
  LuTruck, LuPhone, LuFileText
} from 'react-icons/lu';
import { FiHome } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../../api';
import SEO from '../../components/SEO';
import { jwtDecode } from 'jwt-decode';

type AdminTab = 'annexes' | 'market' | 'events' | 'users' | 'feedbacks' | 'problems' | 'payments' | 'proposals' | 'advertisements';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('annexes');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Data states
  const [annexes, setAnnexes] = useState<any[]>([]);
  const [marketItems, setMarketItems] = useState<any[]>([]);
  const [marketOrders, setMarketOrders] = useState<any[]>([]);
  const [marketSubTab, setMarketSubTab] = useState<'listings' | 'orders'>('listings');
  const [events, setEvents] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [problems, setProblems] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [proposalProfiles, setProposalProfiles] = useState<any[]>([]);
  const [advertisements, setAdvertisements] = useState<any[]>([]);

  // Reply modal state for problem reports
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<any | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const token = localStorage.getItem('userToken');

  useEffect(() => {
    if (!token) {
      toast.error('Admin authentication required.');
      navigate('/');
      return;
    }

    try {
      const decoded: any = jwtDecode(token);
      if (decoded.role !== 'admin') {
        toast.error('Unauthorized access. Admin only.');
        navigate('/');
        return;
      }
    } catch {
      toast.error('Invalid token. Please log in again.');
      navigate('/');
      return;
    }

    fetchAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, navigate]);

  const fetchAdminData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [annexData, marketData, marketOrderData, eventData, userData, feedbackData, problemData, paymentData, proposalData, adData] = await Promise.all([
        api.getAdminAnnexes(token).catch(() => []),
        api.getAdminMarketItems(token).catch(() => []),
        api.getAdminMarketOrders(token).catch(() => []),
        api.getAdminEvents(token).catch(() => []),
        api.getAdminUsers(token).catch(() => []),
        api.getAdminFeedbacks(token).catch(() => []),
        api.getAdminProblems(token).catch(() => []),
        api.getAdminPremiumPayments(token).catch(() => []),
        api.getAdminProposalProfiles(token).catch(() => []),
        api.getAdminAdvertisements(token).catch(() => [])
      ]);

      setAnnexes(annexData);
      setMarketItems(marketData);
      setMarketOrders(marketOrderData);
      setEvents(eventData);
      setUsers(userData);
      setFeedbacks(feedbackData);
      setProblems(problemData);
      setPayments(paymentData);
      setProposalProfiles(proposalData);
      setAdvertisements(adData);
    } catch (err: any) {
      console.error('Failed to load admin data:', err);
      toast.error('Failed to load some admin data.');
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Status Handlers
  const handleAnnexStatus = async (id: string, status: string) => {
    if (!token) return;
    try {
      await api.updateAdminAnnexStatus(id, status, token);
      toast.success(`Annex status updated to ${status}`);
      setAnnexes(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    } catch (err: any) {
      toast.error(err.message || 'Failed to update annex status');
    }
  };

  const handleDeleteAnnex = async (id: string) => {
    if (!token || !window.confirm('Are you sure you want to delete this annex listing?')) return;
    try {
      await api.deleteAdminAnnex(id, token);
      toast.success('Annex listing deleted');
      setAnnexes(prev => prev.filter(a => a.id !== id));
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete annex');
    }
  };

  const handleMarketStatus = async (id: string, status: string) => {
    if (!token) return;
    try {
      await api.updateAdminMarketStatus(id, status, token);
      toast.success(`Listing status updated to ${status}`);
      setMarketItems(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    } catch (err: any) {
      toast.error(err.message || 'Failed to update listing status');
    }
  };

  const handleDeleteMarketItem = async (id: string) => {
    if (!token || !window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await api.deleteAdminMarketItem(id, token);
      toast.success('Marketplace item deleted');
      setMarketItems(prev => prev.filter(m => m.id !== id));
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete item');
    }
  };

  const handleMarketOrderStatus = async (id: string, status: string) => {
    if (!token) return;
    try {
      await api.updateAdminMarketOrderStatus(id, status, token);
      toast.success(`Order status updated to ${status}`);
      setMarketOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    } catch (err: any) {
      toast.error(err.message || 'Failed to update order status');
    }
  };

  const handleEventStatus = async (id: string, status: string) => {
    if (!token) return;
    try {
      await api.updateAdminEventStatus(id, status, token);
      toast.success(`Event status updated to ${status}`);
      setEvents(prev => prev.map(e => e.id === id ? { ...e, status } : e));
    } catch (err: any) {
      toast.error(err.message || 'Failed to update event status');
    }
  };

  const handleVerifyUser = async (userId: string) => {
    if (!token) return;
    try {
      await api.verifyUser(userId, token);
      toast.success('User student verified successfully!');
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_verified_student: true } : u));
    } catch (err: any) {
      toast.error(err.message || 'Failed to verify user');
    }
  };

  const handleAdStatus = async (id: string, status: string) => {
    if (!token) return;
    try {
      const updated = await api.updateAdminAdStatus(id, status, token);
      toast.success(`Ad status updated to ${status}`);
      setAdvertisements(prev => prev.map(a => a.id === id ? { ...a, ...(updated && updated.id ? updated : {}), status } : a));
    } catch (err: any) {
      toast.error(err.message || 'Failed to update ad status');
    }
  };

  const handleDeleteAd = async (id: string) => {
    if (!token || !window.confirm('Are you sure you want to delete this campaign advertisement?')) return;
    try {
      await api.deleteAdminAdvertisement(id, token);
      toast.success('Advertisement deleted');
      setAdvertisements(prev => prev.filter(a => a.id !== id));
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete advertisement');
    }
  };

  const handleVerifyProfessional = async (userId: string) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/admin/users/${userId}/verify-professional`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to verify professional');
      toast.success('User verified as professional successfully!');
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_verified_professional: true } : u));
    } catch (err: any) {
      toast.error(err.message || 'Failed to verify professional');
    }
  };

  const handleFeedbackApproval = async (id: string, is_approved: boolean) => {
    if (!token) return;
    try {
      await api.updateAdminFeedbackStatus(id, is_approved, token);
      toast.success(is_approved ? 'Feedback approved for homepage!' : 'Feedback hidden from homepage');
      setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, is_approved, status: is_approved ? 'Approved' : 'Pending' } : f));
    } catch (err: any) {
      toast.error(err.message || 'Failed to update feedback status');
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    if (!token || !window.confirm('Are you sure you want to delete this client feedback?')) return;
    try {
      await api.deleteAdminFeedback(id, token);
      toast.success('Feedback deleted successfully');
      setFeedbacks(prev => prev.filter(f => f.id !== id));
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete feedback');
    }
  };

  const handleSendProblemReply = async () => {
    if (isSubmittingReply) return;
    if (!token || !selectedProblem || !adminReplyText.trim()) {
      toast.error('Please enter a reply message.');
      return;
    }
    setIsSubmittingReply(true);
    try {
      await api.replyAdminProblem(selectedProblem.id, 'Resolved', adminReplyText, token);
      toast.success('Support problem resolved and reply sent!');
      setProblems(prev => prev.map(p => p.id === selectedProblem.id ? { ...p, status: 'Resolved', admin_reply: adminReplyText, adminReply: adminReplyText } : p));
      setReplyModalOpen(false);
      setSelectedProblem(null);
      setAdminReplyText('');
    } catch (err: any) {
      toast.error(err.message || 'Failed to resolve problem');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleDeleteProblem = async (id: string) => {
    if (!token || !window.confirm('Are you sure you want to delete this support ticket?')) return;
    try {
      await api.deleteAdminProblem(id, token);
      toast.success('Support ticket deleted successfully');
      setProblems(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete ticket');
    }
  };

  const handlePaymentStatus = async (id: string, status: string) => {
    if (!token) return;
    try {
      await api.updateAdminPremiumPaymentStatus(id, status, token);
      toast.success(`Payment status updated to ${status}`);
      setPayments(prev => prev.map(p => p.id === id ? { ...p, status } : p));
    } catch (err: any) {
      toast.error(err.message || 'Failed to update payment status');
    }
  };

  const handleVerifyProposalNIC = async (id: string) => {
    if (!token) return;
    try {
      await api.verifyAdminProposalNIC(id, token);
      toast.success("Proposal NIC verified successfully! User marked as Verified Student/Professional.");
      setProposalProfiles(prev => prev.map(p => p.id === id ? { ...p, is_nic_verified: true, verification_status: 'verified' } : p));
    } catch (err: any) {
      toast.error(err.message || 'Failed to verify proposal NIC');
    }
  };

  const handleRejectProposalNIC = async (id: string) => {
    if (!token) return;
    try {
      await api.updateAdminProposalStatus(id, 'REJECTED', token);
      toast.success("Proposal NIC verification rejected.");
      setProposalProfiles(prev => prev.map(p => p.id === id ? { ...p, is_nic_verified: false, verification_status: 'rejected' } : p));
    } catch (err: any) {
      toast.error(err.message || 'Failed to reject proposal NIC');
    }
  };

  // Metrics summary
  const pendingAnnexesCount = annexes.filter(a => a.status === 'Pending').length;
  const pendingMarketOrdersCount = marketOrders.filter(o => o.status === 'PENDING').length;
  const pendingMarketCount = marketItems.filter(m => m.status === 'PENDING_VERIFICATION' || m.status === 'PENDING').length + pendingMarketOrdersCount;
  const pendingEventsCount = events.filter(e => (e.status || '').toLowerCase() === 'pending').length;
  const pendingProblemsCount = problems.filter(p => (p.status || '').toUpperCase() === 'PENDING' || (p.status || '').toUpperCase() === 'IN_PROGRESS').length;
  const pendingPaymentsCount = payments.filter(p => p.status === 'pending').length;
  const pendingProposalVerificationsCount = proposalProfiles.filter(p => p.verification_status === 'pending_review' || p.verificationStatus === 'pending_review').length;
  const pendingAdsCount = advertisements.filter(a => (a.status || '').toUpperCase() === 'PENDING').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-12 font-sans relative overflow-hidden">
      <SEO title="Admin Moderation Dashboard | The Uni Gang" description="Moderation & Governance Control Center for The Uni Gang" />

      {/* Ambient background glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-rose-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Dashboard Title & Top Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 font-black text-[10px] uppercase tracking-widest mb-3 border border-indigo-500/20">
              <LuShieldCheck className="text-sm" /> Governance Control Center
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              Admin <span className="text-indigo-500 italic">Moderation Hub</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex-1 sm:w-64">
              <input
                type="text"
                placeholder="Search listings, users..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-semibold text-white focus:border-indigo-500 outline-none transition-all placeholder:text-slate-500"
              />
              <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
            </div>
            <button
              onClick={fetchAdminData}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <LuRefreshCw size={13} /> Refresh
            </button>
          </div>
        </div>

        {/* Metrics Overview Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Pending Annexes', val: pendingAnnexesCount, icon: FiHome, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
            { label: 'Pending Marketplace', val: pendingMarketCount, icon: LuShoppingBag, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
            { label: 'Pending Events', val: pendingEventsCount, icon: LuCalendar, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
            { label: 'Unresolved Tickets', val: pendingProblemsCount, icon: LuMessageSquare, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' }
          ].map((m, i) => {
            const Icon = m.icon;
            return (
              <div key={i} className={`p-5 rounded-2xl border ${m.color} backdrop-blur-xl flex items-center justify-between`}>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{m.label}</p>
                  <p className="text-3xl font-black text-white">{m.val}</p>
                </div>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10">
                  <Icon className="text-xl" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-900/60 border border-slate-800 mb-8 overflow-x-auto">
          {[
            { id: 'annexes', label: `Annexes (${annexes.length})`, icon: LuHouse, count: pendingAnnexesCount },
            { id: 'market', label: `Marketplace (${marketItems.length})`, icon: LuShoppingBag, count: pendingMarketCount },
            { id: 'events', label: `Events (${events.length})`, icon: LuCalendar, count: pendingEventsCount },
            { id: 'users', label: `Users & Badges (${users.length})`, icon: LuUsers },
            { id: 'feedbacks', label: `Client Feedbacks (${feedbacks.length})`, icon: LuMessageSquare },
            { id: 'problems', label: `Support Tickets (${problems.length})`, icon: LuLifeBuoy, count: pendingProblemsCount },
            { id: 'payments', label: `Premium Payments (${payments.length})`, icon: LuCreditCard, count: pendingPaymentsCount },
            { id: 'proposals', label: `Proposal ID Verifications (${proposalProfiles.length})`, icon: LuHeart, count: pendingProposalVerificationsCount },
            { id: 'advertisements', label: `Campaign Ads (${advertisements.length})`, icon: LuMegaphone, count: pendingAdsCount }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer border-none relative flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <tab.icon size={15} />
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-rose-500 text-white">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Moderation Deck...</p>
          </div>
        ) : (
          <div>
            {/* 1. Annexes Tab */}
            {activeTab === 'annexes' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {annexes
                  .filter(a => !searchQuery || a.title?.toLowerCase().includes(searchQuery.toLowerCase()) || a.address?.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(annex => (
                    <div key={annex.id} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            annex.status === 'Approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            annex.status === 'Rejected' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                            'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                          }`}>
                            {annex.status || 'Pending'}
                          </span>
                          <span className="text-xs font-bold text-indigo-400">Rs. {parseFloat(annex.price || 0).toLocaleString()}/mo</span>
                        </div>

                        <h3 className="text-lg font-bold text-white mb-1 line-clamp-1">{annex.title}</h3>
                        <p className="text-xs text-slate-400 mb-3 line-clamp-2">{annex.address}</p>

                        <div className="flex flex-wrap gap-2 text-[10px] text-slate-400 font-medium mb-4">
                          <span className="inline-flex items-center gap-1"><LuFootprints size={12} /> {annex.walk_time_mins || annex.walkTimeMins || 5} mins walk</span>
                          <span>·</span>
                          <span>Owner: {annex.owner ? annex.owner.name : 'Unknown'} ({annex.owner ? annex.owner.phone : 'N/A'})</span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
                        <a href={`/annex/${annex.id}`} target="_blank" rel="noreferrer" className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-bold">
                          View <LuExternalLink size={12} />
                        </a>

                        <div className="flex items-center gap-2">
                          {annex.status !== 'Approved' && (
                            <button
                              onClick={() => handleAnnexStatus(annex.id, 'Approved')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                            >
                              <LuCheck size={14} /> Approve
                            </button>
                          )}
                          {annex.status !== 'Rejected' && (
                            <button
                              onClick={() => handleAnnexStatus(annex.id, 'Rejected')}
                              className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                            >
                              <LuX size={14} /> Reject
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteAnnex(annex.id)}
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-700 transition-colors cursor-pointer"
                            title="Delete Listing"
                          >
                            <LuTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* 2. Marketplace Tab */}
            {activeTab === 'market' && (
              <div className="flex flex-col gap-6">
                {/* Marketplace Sub-Navigation */}
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <button
                    onClick={() => setMarketSubTab('listings')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer border-none flex items-center gap-2 ${
                      marketSubTab === 'listings'
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <span>Item Listings</span>
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] bg-slate-800 text-slate-300">
                      {marketItems.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setMarketSubTab('orders')}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer border-none flex items-center gap-2 ${
                      marketSubTab === 'orders'
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <span>Official Store Orders</span>
                    {pendingMarketOrdersCount > 0 ? (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] bg-amber-500 text-slate-950 font-black">
                        {pendingMarketOrdersCount} Pending
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] bg-slate-800 text-slate-300">
                        {marketOrders.length}
                      </span>
                    )}
                  </button>
                </div>

                {/* SubTab 1: Item Listings */}
                {marketSubTab === 'listings' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {marketItems
                      .filter(m => !searchQuery || m.title?.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map(item => (
                        <div key={item.id} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                item.status === 'AVAILABLE' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                item.status === 'SUSPENDED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                                'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                              }`}>
                                {item.status}
                              </span>
                              <span className="text-xs font-bold text-purple-400">Rs. {parseFloat(item.price || 0).toLocaleString()}</span>
                            </div>

                            <h3 className="text-lg font-bold text-white mb-1 line-clamp-1">{item.title}</h3>
                            <p className="text-xs text-slate-400 mb-3 line-clamp-2">{item.description}</p>
                            <p className="text-[10px] text-slate-500 font-medium">Seller: {item.seller ? item.seller.name : 'Unknown'}</p>
                          </div>

                          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-end gap-2">
                            {item.status !== 'AVAILABLE' && (
                              <button
                                onClick={() => handleMarketStatus(item.id, 'AVAILABLE')}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                              >
                                <LuCheck size={14} /> Approve
                              </button>
                            )}
                            {item.status !== 'SUSPENDED' && (
                              <button
                                onClick={() => handleMarketStatus(item.id, 'SUSPENDED')}
                                className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                              >
                                <LuX size={14} /> Suspend
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteMarketItem(item.id)}
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-700 transition-colors cursor-pointer"
                              title="Delete Listing"
                            >
                              <LuTrash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {/* SubTab 2: Official Store Orders */}
                {marketSubTab === 'orders' && (
                  <div className="flex flex-col gap-4">
                    {marketOrders.length === 0 ? (
                      <div className="text-center py-16 bg-slate-900/40 border border-slate-800 rounded-3xl">
                        <LuShoppingBag className="mx-auto text-4xl text-slate-600 mb-3" />
                        <h4 className="text-sm font-black uppercase tracking-wider text-slate-400">No Orders Yet</h4>
                        <p className="text-xs text-slate-500 mt-1">Official store purchases will appear here for verification and delivery tracking.</p>
                      </div>
                    ) : (
                      marketOrders
                        .filter(o => {
                          if (!searchQuery) return true;
                          const q = searchQuery.toLowerCase();
                          return (
                            o.item?.title?.toLowerCase().includes(q) ||
                            o.buyer?.name?.toLowerCase().includes(q) ||
                            o.delivery_phone?.toLowerCase().includes(q) ||
                            o.delivery_location?.toLowerCase().includes(q)
                          );
                        })
                        .map(order => {
                          const item = order.item || {};
                          const buyer = order.buyer || {};
                          return (
                            <div key={order.id} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                              <div className="flex items-start gap-4 flex-1">
                                <div className="w-14 h-14 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                                  {item.images && item.images.length > 0 ? (
                                    <img
                                      src={item.images[0].startsWith('http') ? item.images[0] : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${item.images[0]}`}
                                      alt=""
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <LuShoppingBag className="text-slate-500 text-xl" />
                                  )}
                                </div>

                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="text-base font-bold text-white">{item.title || 'Official Item'}</h4>
                                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                      order.status === 'DELIVERED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                      order.status === 'PROCESSING' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                                      order.status === 'CANCELLED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                                      'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                                    }`}>
                                      {order.status}
                                    </span>
                                  </div>

                                  <p className="text-xs text-slate-400">
                                    Qty: <span className="font-bold text-white">{order.quantity}</span> • Total: <span className="font-bold text-purple-400">Rs. {parseFloat(order.total_price || 0).toLocaleString()}</span>
                                  </p>

                                  <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                                    <span>👤 Buyer: <strong className="text-slate-200">{buyer.name || 'Student'}</strong></span>
                                    <span>📞 <a href={`tel:${order.delivery_phone}`} className="text-indigo-400 hover:underline">{order.delivery_phone}</a></span>
                                    <span>📍 {order.delivery_location}</span>
                                    <span>💳 {order.payment_method === 'BANK_TRANSFER' ? 'Direct Bank Slip' : 'Cash on Delivery (COD)'}</span>
                                  </div>

                                  {order.notes && (
                                    <p className="text-[11px] text-slate-400 italic">Notes: "{order.notes}"</p>
                                  )}

                                  {order.payment_method === 'BANK_TRANSFER' && order.payment_slip && (
                                    <div className="pt-1">
                                      <a
                                        href={order.payment_slip.startsWith('http') ? order.payment_slip : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${order.payment_slip}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-bold underline"
                                      >
                                        <LuFileText size={12} /> View Uploaded Payment Slip
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Status Action Buttons */}
                              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                                {order.status === 'PENDING' && (
                                  <button
                                    onClick={() => handleMarketOrderStatus(order.id, 'PROCESSING')}
                                    className="px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-600 hover:text-white border border-indigo-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                                    title="Mark order as in-process/packaging"
                                  >
                                    <LuTruck size={14} /> Process
                                  </button>
                                )}

                                {order.status !== 'DELIVERED' && (
                                  <button
                                    onClick={() => handleMarketOrderStatus(order.id, 'DELIVERED')}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                                    title="Mark order as fulfilled & delivered"
                                  >
                                    <LuPackageCheck size={14} /> Deliver
                                  </button>
                                )}

                                {order.status !== 'CANCELLED' && (
                                  <button
                                    onClick={() => handleMarketOrderStatus(order.id, 'CANCELLED')}
                                    className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                                    title="Cancel order"
                                  >
                                    <LuX size={14} /> Cancel
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 3. Events Tab */}
            {activeTab === 'events' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {events
                  .filter(e => !searchQuery || e.title?.toLowerCase().includes(searchQuery.toLowerCase()) || e.uni?.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(event => (
                    <div key={event.id} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            (event.status || '').toLowerCase() === 'approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            (event.status || '').toLowerCase() === 'rejected' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                            'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                          }`}>
                            {event.status || 'Pending'}
                          </span>
                          <span className="text-xs font-bold text-rose-400">{event.uni}</span>
                        </div>

                        <h3 className="text-lg font-bold text-white mb-1 line-clamp-1">{event.title}</h3>
                        <p className="text-xs text-slate-400 mb-3 line-clamp-2">{event.description}</p>
                        <p className="text-[10px] text-slate-500 font-medium flex items-center gap-2">
                          <span className="inline-flex items-center gap-1"><LuMapPin size={11} /> {event.location}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1"><LuCalendar size={11} /> {event.date}</span>
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-end gap-2">
                        {(event.status || '').toLowerCase() !== 'approved' && (
                          <button
                            onClick={() => handleEventStatus(event.id, 'approved')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                          >
                            <LuCheck size={14} /> Approve
                          </button>
                        )}
                        {(event.status || '').toLowerCase() !== 'rejected' && (
                          <button
                            onClick={() => handleEventStatus(event.id, 'rejected')}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                          >
                            <LuX size={14} /> Reject
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* 4. Users Tab */}
            {activeTab === 'users' && (
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase tracking-widest text-[10px] font-black">
                    <tr>
                      <th className="p-4">User</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Verification Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {users
                      .filter(u => !searchQuery || u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || u.email?.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map(user => (
                        <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="p-4">
                            <p className="font-bold text-white text-sm">{user.name}</p>
                            <p className="text-slate-500 text-[11px]">{user.email}</p>
                          </td>
                          <td className="p-4 font-bold uppercase tracking-wider text-slate-300">
                            {user.role}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              {user.is_verified_student && (
                                <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-blue-500/20 text-blue-400 border border-blue-500/30 inline-flex items-center gap-1">
                                  <LuGraduationCap size={12} /> Verified University
                                </span>
                              )}
                              {user.is_verified_landlord && (
                                <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-amber-500/20 text-amber-400 border border-amber-500/30 inline-flex items-center gap-1">
                                  <LuHouse size={12} /> Verified Landlord
                                </span>
                              )}
                              {user.is_verified_professional && (
                                <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 inline-flex items-center gap-1">
                                  <LuBriefcase size={12} /> Verified Professional
                                </span>
                              )}
                              {!user.is_verified_student && !user.is_verified_landlord && !user.is_verified_professional && (
                                <span className="px-2.5 py-1 rounded-full text-[9px] font-black bg-slate-800 text-slate-400 border border-slate-700">
                                  Unverified
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex gap-2 justify-end">
                              {!user.is_verified_student && (
                                <button
                                  onClick={() => handleVerifyUser(user.id)}
                                  className="px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white border border-blue-500/30 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1"
                                >
                                  <LuUserCheck size={14} /> Student
                                </button>
                              )}
                              {!user.is_verified_professional && (
                                <button
                                  onClick={() => handleVerifyProfessional(user.id)}
                                  className="px-3 py-1.5 rounded-lg bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500 hover:text-white border border-yellow-500/30 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1"
                                >
                                  <LuUserCheck size={14} /> Professional
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 5. Feedbacks Tab */}
            {activeTab === 'feedbacks' && (
              feedbacks.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 text-slate-400">
                  <LuMessageSquare className="w-10 h-10 mx-auto mb-3 opacity-40 text-rose-400" />
                  <h3 className="text-base font-bold text-white mb-1">No Client Feedbacks Yet</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">When users submit review feedback on the Contact page, they will appear here for admin moderation and approval.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {feedbacks.map(fb => {
                    const isApproved = fb.status === 'Approved' || fb.is_approved === true;
                    const avatarSrc = fb.avatar
                      ? (fb.avatar.startsWith('http') ? fb.avatar : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${fb.avatar.startsWith('/') ? fb.avatar : '/' + fb.avatar}`)
                      : `https://ui-avatars.com/api/?name=${encodeURIComponent(fb.name || 'User')}&background=0D8ABC&color=fff`;

                    return (
                      <div key={fb.id} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                              isApproved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}>
                              {isApproved ? 'Homepage Approved' : 'Pending Review'}
                            </span>
                            <span className="text-amber-400 font-bold text-xs">⭐ {fb.rating}/5</span>
                          </div>

                          <p className="text-sm text-slate-200 italic mb-4">"{fb.comment}"</p>
                          <div className="flex items-center gap-3">
                            <img src={avatarSrc} alt={fb.name} className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                            <div>
                              <p className="text-xs font-bold text-white leading-tight">{fb.name}</p>
                              <p className="text-[10px] text-slate-400">{fb.institution || 'Verified Client'}</p>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleFeedbackApproval(fb.id, !isApproved)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                              isApproved
                                ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30'
                                : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30'
                            }`}
                          >
                            {isApproved ? <><LuX size={14} /> Hide</> : <><LuCheck size={14} /> Approve for Homepage</>}
                          </button>
                          <button
                            onClick={() => handleDeleteFeedback(fb.id)}
                            className="p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 bg-slate-800 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 border border-slate-700 hover:border-rose-500/30"
                            title="Delete Feedback"
                          >
                            <LuTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}

            {/* 6. Problems / Support Tickets Tab */}
            {activeTab === 'problems' && (
              problems.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 text-slate-400">
                  <LuLifeBuoy className="w-10 h-10 mx-auto mb-3 opacity-40 text-cyan-400" />
                  <h3 className="text-base font-bold text-white mb-1">No Support Tickets Found</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">No problems or inquiries have been reported yet. Incoming tickets from the Contact section will show here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {problems.map(prob => {
                    const isResolved = (prob.status || '').toUpperCase() === 'RESOLVED';
                    const replyContent = prob.admin_reply || prob.adminReply;
                    const repliedDate = prob.replied_at || prob.repliedAt;

                    return (
                      <div key={prob.id} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                              isResolved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                            }`}>
                              {isResolved ? 'RESOLVED' : 'PENDING REVIEW'}
                            </span>
                            <span className="text-xs font-bold text-indigo-400">{prob.inquiry_type || prob.inquiryType || 'General Problem'}</span>
                            {repliedDate && (
                              <span className="text-[10px] text-slate-500">Replied: {new Date(repliedDate).toLocaleDateString()}</span>
                            )}
                          </div>

                          <h4 className="text-base font-bold text-white mb-1">{prob.name} ({prob.email})</h4>
                          <p className="text-xs text-slate-300 leading-relaxed mb-2">{prob.message}</p>

                          {replyContent && (
                            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 mt-2">
                              <span className="font-bold">Admin Reply:</span> {replyContent}
                            </div>
                          )}
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          {!isResolved && (
                            <button
                              onClick={() => {
                                setSelectedProblem(prob);
                                setReplyModalOpen(true);
                              }}
                              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all cursor-pointer shadow-lg shadow-indigo-600/30 border-none flex items-center gap-2"
                            >
                              <LuMail size={14} /> Reply & Resolve
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteProblem(prob.id)}
                            className="p-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 bg-slate-800 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 border border-slate-700 hover:border-rose-500/30"
                            title="Delete Ticket"
                          >
                            <LuTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}

            {/* 7. Premium Payments Tab */}
            {activeTab === 'payments' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {payments
                  .filter(p => !searchQuery || p.reference_number?.toLowerCase().includes(searchQuery.toLowerCase()) || p.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(payment => (
                    <div key={payment.id} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            payment.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            payment.status === 'rejected' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                            'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                          }`}>
                            {payment.status || 'pending'}
                          </span>
                          <span className="text-xs font-bold text-amber-400">Rs. {payment.amount}</span>
                        </div>

                        <h3 className="text-lg font-bold text-white mb-1">User: {payment.user?.name}</h3>
                        <div className="flex items-center gap-2 mt-1 mb-2">
                          {payment.plan === 'vip_6m' || payment.duration_months === 6 ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                              👑 VIP Membership (6 Months) · Rs. 4,990
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                              ⭐ Classic Membership (3 Months) · Rs. 2,990
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mb-1">Email: {payment.user?.email}</p>
                        <p className="text-xs text-slate-400 mb-1">WhatsApp: {payment.whatsapp_number}</p>
                        <p className="text-[10px] text-slate-500 mt-2 font-medium">Ref: {payment.reference_number || 'N/A'} · Date: {new Date(payment.payment_date).toLocaleString()}</p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-800/80">
                        <a href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${payment.receipt_url}`} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-bold">
                          <LuExternalLink size={12} /> View Receipt
                        </a>

                        <div className="flex items-center justify-end gap-2 mt-4">
                          {payment.status !== 'approved' && (
                            <button
                              onClick={() => handlePaymentStatus(payment.id, 'approved')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                            >
                              <LuCheck size={14} /> Approve
                            </button>
                          )}
                          {payment.status !== 'rejected' && (
                            <button
                              onClick={() => handlePaymentStatus(payment.id, 'rejected')}
                              className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                            >
                              <LuX size={14} /> Reject
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* 8. Proposal ID Verifications Tab */}
            {activeTab === 'proposals' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-slate-400">
                    Showing <span className="font-bold text-white">{proposalProfiles.length}</span> Proposal Profiles registered on the platform.
                  </p>
                  <span className="px-3 py-1 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    {pendingProposalVerificationsCount} Pending NIC Review
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {proposalProfiles
                    .filter(p => !searchQuery || p.nic_number?.toLowerCase().includes(searchQuery.toLowerCase()) || p.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || p.district?.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map(profile => (
                      <div key={profile.id} className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                              profile.is_nic_verified || profile.verification_status === 'verified'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : profile.verification_status === 'rejected'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                            }`}>
                              {profile.verification_status === 'pending_review' ? '⏳ Pending Review' : profile.verification_status || 'unverified'}
                            </span>
                            <span className="text-xs font-mono font-bold text-indigo-400">
                              {profile.category_badge || 'Campus Graduate 🎓'}
                            </span>
                          </div>

                          <h3 className="text-lg font-bold text-white mb-1">
                            {profile.user?.name || 'Candidate Member'} <span className="text-xs font-normal text-slate-400">({profile.age} yrs, {profile.district})</span>
                          </h3>
                          <p className="text-xs text-slate-400 mb-1">Profession: <span className="text-white font-semibold">{profile.profession || 'Not Specified'}</span></p>
                          <p className="text-xs text-slate-400 mb-1">
                            NIC Number: <span className="text-amber-300 font-mono font-bold">{profile.nic_number || profile.nicNumber || 'Submitted with Photos'}</span>
                          </p>
                          <p className="text-xs text-slate-400 mb-1">Email: {profile.user?.email || 'N/A'}</p>
                        </div>

                        {/* NIC Front & Back Image Previews */}
                        <div className="pt-4 mt-4 border-t border-slate-800/80">
                          <p className="text-[11px] font-bold text-slate-300 mb-2">Government ID (NIC) Documents:</p>
                          <div className="grid grid-cols-2 gap-3 mb-4">
                            {profile.nic_front ? (
                              <a
                                href={profile.nic_front.startsWith('data:') || profile.nic_front.startsWith('http') ? profile.nic_front : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${profile.nic_front}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block rounded-xl overflow-hidden border border-slate-700 bg-slate-950/80 group relative"
                              >
                                <img
                                  src={profile.nic_front.startsWith('data:') || profile.nic_front.startsWith('http') ? profile.nic_front : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${profile.nic_front}`}
                                  alt="NIC Front"
                                  className="w-full h-24 object-cover group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-white">
                                  🔍 View Front
                                </div>
                              </a>
                            ) : (
                              <div className="h-24 rounded-xl border border-dashed border-slate-800 flex items-center justify-center text-[10px] text-slate-500">
                                No Front Image
                              </div>
                            )}

                            {profile.nic_back ? (
                              <a
                                href={profile.nic_back.startsWith('data:') || profile.nic_back.startsWith('http') ? profile.nic_back : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${profile.nic_back}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block rounded-xl overflow-hidden border border-slate-700 bg-slate-950/80 group relative"
                              >
                                <img
                                  src={profile.nic_back.startsWith('data:') || profile.nic_back.startsWith('http') ? profile.nic_back : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${profile.nic_back}`}
                                  alt="NIC Back"
                                  className="w-full h-24 object-cover group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-white">
                                  🔍 View Back
                                </div>
                              </a>
                            ) : (
                              <div className="h-24 rounded-xl border border-dashed border-slate-800 flex items-center justify-center text-[10px] text-slate-500">
                                No Back Image
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center justify-end gap-2">
                            {(!profile.is_nic_verified || profile.verification_status !== 'verified') && (
                              <button
                                onClick={() => handleVerifyProposalNIC(profile.id)}
                                className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                              >
                                <LuCheck size={14} /> Verify Citizen ID
                              </button>
                            )}
                            {profile.verification_status !== 'rejected' && (
                              <button
                                onClick={() => handleRejectProposalNIC(profile.id)}
                                className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                              >
                                <LuX size={14} /> Reject
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* ADVERTISEMENTS TAB */}
            {activeTab === 'advertisements' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-black text-white">Campaign Advertisements</h3>
                    <p className="text-xs text-slate-400">Review advertiser creative requests, activate live campaigns, and track impression analytics</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {advertisements.length} Campaigns Submitted
                  </span>
                </div>

                {(() => {
                  const filteredAds = advertisements.filter(a => {
                    const q = searchQuery.toLowerCase().trim();
                    const cleanQ = q.startsWith('ad-') ? q.replace(/^ad-/, '') : q;
                    return (
                      (a.id || '').toLowerCase().includes(q) ||
                      (a.id || '').toLowerCase().includes(cleanQ) ||
                      (a.company_name || '').toLowerCase().includes(q) ||
                      (a.ad_title || '').toLowerCase().includes(q) ||
                      (a.contact_email || '').toLowerCase().includes(q) ||
                      (a.contact_phone || '').toLowerCase().includes(q) ||
                      (a.placement_type || '').toLowerCase().includes(q) ||
                      (a.target_campus || '').toLowerCase().includes(q)
                    );
                  });

                  if (filteredAds.length === 0) {
                    return (
                      <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400 space-y-2">
                        <LuMegaphone className="w-10 h-10 mx-auto text-slate-600 mb-2 opacity-60" />
                        <p className="text-base font-bold text-slate-300">No advertisement campaigns found</p>
                        <p className="text-xs text-slate-500">
                          {searchQuery ? 'Try adjusting your search keywords' : 'Advertiser submissions will appear here for review.'}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredAds.map(ad => {
                        const status = (ad.status || '').toUpperCase();
                        const isPending = status === 'PENDING';
                        const isActive = status === 'ACTIVE';
                        const isPaused = status === 'PAUSED';
                        const isExpired = status === 'EXPIRED';

                        const rawImg = ad.image_url;
                        const imgSrc = rawImg
                          ? (rawImg.startsWith('http') || rawImg.startsWith('data:image')
                              ? rawImg
                              : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`)
                          : null;

                        return (
                          <div
                            key={ad.id}
                            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all space-y-4"
                          >
                            <div className="space-y-3">
                              {/* Artwork Image */}
                              {imgSrc && (
                                <div className="w-full aspect-[16/9] rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative group">
                                  <img src={imgSrc} alt={ad.ad_title} className="w-full h-full object-contain" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                                  <a
                                    href={imgSrc}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold gap-1 transition-opacity"
                                  >
                                    <LuExternalLink size={14} /> Full View Artwork
                                  </a>
                                </div>
                              )}

                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-black uppercase text-indigo-400 tracking-wider">
                                    {ad.company_name}
                                  </span>
                                  <h4 className="text-base font-bold text-white mt-0.5 line-clamp-1">{ad.ad_title}</h4>
                                </div>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                                    isActive
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                      : isPending
                                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                      : isPaused
                                      ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                                      : isExpired
                                      ? 'bg-slate-700/50 text-slate-400 border border-slate-700'
                                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                  }`}
                                >
                                  {status}
                                </span>
                              </div>

                              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{ad.ad_description}</p>

                              {/* Details Chips */}
                              <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-xs text-slate-300">
                                <div className="flex justify-between">
                                  <span className="text-slate-500">Placement:</span>
                                  <span className="font-bold text-indigo-300">{ad.placement_type}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-500">Duration:</span>
                                  <span className="font-bold">{ad.duration_days} Days</span>
                                </div>
                                {ad.target_campus && (
                                  <div className="flex justify-between">
                                    <span className="text-slate-500">Target Campus:</span>
                                    <span className="font-bold text-cyan-400 truncate max-w-[150px]">{ad.target_campus}</span>
                                  </div>
                                )}
                                {ad.target_link && (() => {
                                  const isSafeLink = !ad.target_link.toLowerCase().startsWith('javascript:') && !ad.target_link.toLowerCase().startsWith('data:');
                                  if (!isSafeLink) return null;
                                  return (
                                    <div className="flex justify-between items-center gap-2">
                                      <span className="text-slate-500">Destination:</span>
                                      <a
                                        href={ad.target_link.startsWith('http') ? ad.target_link : `https://${ad.target_link}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="font-bold text-indigo-400 hover:underline truncate max-w-[160px] inline-flex items-center gap-1"
                                        title={ad.target_link}
                                      >
                                        {ad.target_link.replace(/^https?:\/\//, '')} <LuExternalLink size={11} />
                                      </a>
                                    </div>
                                  );
                                })()}
                                {ad.end_date && (
                                  <div className="flex justify-between">
                                    <span className="text-slate-500">Expires:</span>
                                    <span className="font-bold text-slate-300">
                                      {new Date(ad.end_date).toLocaleDateString()}
                                    </span>
                                  </div>
                                )}
                                <div className="flex justify-between">
                                  <span className="text-slate-500">Stats:</span>
                                  <span className="font-bold text-slate-200">
                                    {ad.views || 0} views • {ad.clicks || 0} clicks
                                  </span>
                                </div>
                              </div>

                              {/* Contact Row */}
                              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] space-y-1">
                                <p className="text-slate-400 truncate">📧 {ad.contact_email}</p>
                                {ad.contact_phone && (() => {
                                  const clean = ad.contact_phone.replace(/[^0-9]/g, '');
                                  const waNum = clean.startsWith('0') ? `94${clean.slice(1)}` : clean;
                                  return (
                                    <p className="text-slate-400">
                                      📱 {ad.contact_phone}{' '}
                                      <a
                                        href={`https://wa.me/${waNum}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-emerald-400 font-bold ml-1 hover:underline"
                                      >
                                        (WhatsApp)
                                      </a>
                                    </p>
                                  );
                                })()}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                              <div className="flex gap-2">
                                {status !== 'ACTIVE' && (
                                  <button
                                    onClick={() => handleAdStatus(ad.id, 'ACTIVE')}
                                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <LuCheck size={13} /> {status === 'PAUSED' ? 'Resume Campaign' : 'Activate Live'}
                                  </button>
                                )}
                                {status === 'ACTIVE' && (
                                  <button
                                    onClick={() => handleAdStatus(ad.id, 'PAUSED')}
                                    className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-white border border-amber-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    Pause
                                  </button>
                                )}
                                {(status === 'PENDING' || status === 'PAUSED') && (
                                  <button
                                    onClick={() => handleAdStatus(ad.id, 'REJECTED')}
                                    className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <LuX size={13} /> Reject
                                  </button>
                                )}
                              </div>

                              <button
                                onClick={() => handleDeleteAd(ad.id)}
                                className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 hover:text-white text-slate-400 transition-all cursor-pointer"
                                title="Delete Campaign"
                              >
                                <LuTrash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reply Modal for Support Problems */}
      <AnimatePresence>
        {replyModalOpen && selectedProblem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4"
            >
              <h3 className="text-xl font-black text-white">Resolve Ticket & Reply to User</h3>
              <p className="text-xs text-slate-400">User Inquiry: "{selectedProblem.message}"</p>

              <textarea
                rows={4}
                value={adminReplyText}
                onChange={e => setAdminReplyText(e.target.value)}
                placeholder="Type resolution reply message..."
                className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-white focus:border-indigo-500 outline-none resize-none"
              />

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setReplyModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white text-xs font-bold border-none cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  disabled={isSubmittingReply}
                  onClick={handleSendProblemReply}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold border-none cursor-pointer"
                >
                  {isSubmittingReply ? 'Sending...' : 'Send & Resolve'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
