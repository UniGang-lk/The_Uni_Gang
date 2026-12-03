import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    LuCalendar, LuMapPin, LuGraduationCap,
    LuClock, LuMessageCircle, LuArrowRight, LuSparkles,
    LuTicket, LuPlus, LuSearch, LuX, LuChevronLeft, LuChevronRight
} from "react-icons/lu";
import { motion, AnimatePresence } from "framer-motion";
import TiltCard from '../../components/ui/TiltCard';
import { api } from '../../api';
import toast from 'react-hot-toast';
import PremiumPageLoader from '../../components/ui/PremiumPageLoader';
import PageBreadcrumb from '../../components/ui/PageBreadcrumb';
import AdBanner from '../../components/advertise/AdBanner';
import AdNativeFeed from '../../components/advertise/AdNativeFeed';
import SEO from '../../components/SEO';
import CreateEventModal from '../../components/events/CreateEventModal';
import { subscribeToEventUpdates } from '../../services/realtime';

const FloatingIcon = ({ icon: Icon, index }: { icon: React.ComponentType, index: number }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{
            opacity: [0.15, 0.4, 0.15],
            scale: [1, 1.2, 1],
            y: [0, -20, 0],
            rotate: [0, 10, -10, 0]
        }}
        transition={{
            duration: 5 + index,
            repeat: Infinity,
            ease: "easeInOut",
            delay: index * 0.5
        }}
        className="absolute text-blue-500/20 pointer-events-none"
        style={{
            left: `${15 + (index * 20)}%`,
            top: `${10 + (index * 15)}%`,
            fontSize: `${2 + (index % 3)}rem`
        }}
    >
        <Icon />
    </motion.div>
);

const EventList: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [, setIsScrolled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [events, setEvents] = useState<any[]>([]);
    const [communityStats, setCommunityStats] = useState<{
        totalStudents: number;
        recentAvatars: { name: string; profilePic: string }[];
    }>({ totalStudents: 0, recentAvatars: [] });
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');

    const CATEGORY_TABS = ['All', 'Tech', 'Culture', 'Sports', 'Business', 'Academic', 'Lifestyle'];

    useEffect(() => {
        const cat = searchParams.get('category');
        if (cat) setSelectedCategory(cat);
        const q = searchParams.get('q');
        if (q) setSearchTerm(q);
    }, [searchParams]);

    const loadEvents = async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            const [data, statsData] = await Promise.all([
                api.getApprovedEvents(),
                api.getPublicStats()
            ]);
            setEvents(Array.isArray(data) ? data : []);
            if (statsData) {
                setCommunityStats({
                    totalStudents: Number(statsData.totalStudents) || 0,
                    recentAvatars: Array.isArray(statsData.recentAvatars) ? statsData.recentAvatars : []
                });
            }
        } catch (err) {
            console.error("Failed to load approved events:", err);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        loadEvents();
        const interval = setInterval(() => loadEvents(true), 15000);
        const unsubscribe = subscribeToEventUpdates(() => {
            loadEvents(true);
        });
        return () => {
            clearInterval(interval);
            unsubscribe();
        };
    }, []);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 9;

    const filteredEvents = events.filter((e) => {
        const term = searchTerm.toLowerCase().trim();
        const matchesSearch = !term ||
            (e.title || '').toLowerCase().includes(term) ||
            (e.location || '').toLowerCase().includes(term) ||
            (e.uni || e.university || '').toLowerCase().includes(term) ||
            (e.faculty || '').toLowerCase().includes(term) ||
            (e.description || '').toLowerCase().includes(term) ||
            (e.category || '').toLowerCase().includes(term);

        const matchesCategory = selectedCategory === 'All' ||
            (e.category || '').toLowerCase() === selectedCategory.toLowerCase();

        return matchesSearch && matchesCategory;
    });

    // Reset to page 1 whenever filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedCategory]);

    const totalPages = Math.ceil(filteredEvents.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedEvents = filteredEvents.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const displayEvents = paginatedEvents;
    const featuredEvent = events.length > 0
        ? [...events].sort((a, b) => {
            const timeA = new Date(a.createdAt || a.created_at || 0).getTime();
            const timeB = new Date(b.createdAt || b.created_at || 0).getTime();
            return timeB - timeA;
        })[0]
        : null;
    const featuredImageUrl = featuredEvent?.image
        ? ((featuredEvent.image.startsWith('http') || featuredEvent.image.startsWith('data:')) ? featuredEvent.image : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${featuredEvent.image}`)
        : "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1200";

    const communityAvatars = communityStats.recentAvatars.length > 0
        ? communityStats.recentAvatars.slice(0, 4)
        : [
            { name: 'Student 1', profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=UniStudent1' },
            { name: 'Student 2', profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=UniStudent2' },
            { name: 'Student 3', profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=UniStudent3' },
            { name: 'Student 4', profilePic: 'https://api.dicebear.com/7.x/avataaars/svg?seed=UniStudent4' },
        ];
    const formattedStudentBadge = communityStats.totalStudents >= 1000
        ? `+${(communityStats.totalStudents / 1000).toFixed(1).replace(/\.0$/, '')}K`
        : `${communityStats.totalStudents}`;

    const handleStartChat = async (e: React.MouseEvent, eventId: string) => {
        e.stopPropagation();
        const token = localStorage.getItem('userToken');
        if (!token) {
            toast.error("Please login to chat with the host.");
            return;
        }
        try {
            const chat = await api.startEventChat(eventId);
            navigate(`/profile?tab=inbox&chatId=${chat.id}&type=event`);
        } catch (err: any) {
            if (err?.message?.includes('organizer') || err?.message?.includes('yourself')) {
                toast.error("You are the organizer of this event.");
                return;
            }
            navigate(`/profile?tab=inbox&type=event&eventId=${eventId}`);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-500 pb-20">
            <SEO
                title="University Events & Tech Meetups - The Uni Gang"
                description="Discover the latest university events, tech summits, hackathons, and cultural nights across Sri Lanka."
            />
            <PremiumPageLoader isLoading={loading} message="Syncing with the campus heartbeat..." />

            <AnimatePresence>
                {!loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        {/* Background Ambient Glows */}
                        <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                            <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-blue-500/10 dark:bg-blue-600/10 rounded-full blur-[140px]" />
                            <div className="absolute bottom-[20%] left-[-10%] w-[500px] h-[500px] bg-cyan-500/10 dark:bg-cyan-600/10 rounded-full blur-[120px]" />
                        </div>

                        {/* Top Breadcrumb Navigation */}
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 relative z-10">
                            <PageBreadcrumb
                                items={[
                                    { label: 'Campus Events', active: true }
                                ]}
                                backTo="/"
                                backLabel="Back to Home"
                                shareTitle="Discover University Events & Tech Meetups across Sri Lanka - The Uni Gang"
                            />
                        </div>

                        {/* Top Hero Section */}
                        <section className="relative pt-2 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10">
                            <div className="grid lg:grid-cols-12 gap-10 items-center">

                                {/* Left Column: Headline and Proof */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8 }}
                                    className="lg:col-span-7 space-y-6 text-center lg:text-left"
                                >
                                    <h1 className="text-5xl sm:text-7xl font-black text-slate-900 dark:text-white leading-[0.95] tracking-tight">
                                        University <br />
                                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500">Pulse.</span>
                                    </h1>

                                    <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                                        The unified stage for hackathons, cultural festivals, tech summits, and sports derbies across Sri Lankan universities. Never miss a landmark campus moment.
                                    </p>

                                    {/* Stats & Trust Row */}
                                    <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-6">
                                        <div className="flex items-center gap-3">
                                            <div className="flex -space-x-3">
                                                {communityAvatars.map((u, idx) => (
                                                    <img
                                                        key={idx}
                                                        src={u.profilePic}
                                                        onError={(e) => {
                                                            (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.name || `Student${idx}`)}`;
                                                        }}
                                                        className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-900 object-cover shadow-sm bg-slate-100 dark:bg-slate-800"
                                                        alt={u.name || 'student'}
                                                    />
                                                ))}
                                                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center border-2 border-white dark:border-slate-900 text-white text-[11px] font-black shadow-sm">
                                                    {formattedStudentBadge}
                                                </div>
                                            </div>
                                            <div className="flex flex-col text-left">
                                                <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight">
                                                    {communityStats.totalStudents.toLocaleString()} {communityStats.totalStudents === 1 ? 'Student' : 'Students'}
                                                </span>
                                                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Active Campus Community</span>
                                            </div>
                                        </div>

                                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                            <span>{events.length} Active University Events Live</span>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Right Column: Dynamic Featured Event Spotlight */}
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.8, delay: 0.1 }}
                                    className="lg:col-span-5 relative"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 via-indigo-600/20 to-cyan-500/20 rounded-[2.5rem] blur-2xl pointer-events-none" />

                                    <FloatingIcon icon={LuCalendar} index={0} />
                                    <FloatingIcon icon={LuSparkles} index={1} />
                                    <FloatingIcon icon={LuGraduationCap} index={2} />

                                    {featuredEvent ? (
                                        <TiltCard>
                                            <div
                                                onClick={() => navigate(`/events/${featuredEvent.id}`)}
                                                className="group cursor-pointer relative rounded-[2rem] overflow-hidden border border-white/60 dark:border-white/10 shadow-2xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-4 sm:p-5 transition-all duration-300 hover:border-blue-500/50"
                                            >
                                                <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden mb-4">
                                                    <img
                                                        src={featuredImageUrl}
                                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                        alt={featuredEvent.title}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                                                    <div className="absolute top-3.5 left-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5">
                                                        <LuSparkles className="w-3 h-3" /> Spotlight Event
                                                    </div>

                                                    <div className="absolute top-3.5 right-3.5 bg-black/50 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                                                        {featuredEvent.category || 'Event'}
                                                    </div>

                                                    <div className="absolute bottom-4 left-4 right-4">
                                                        <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-1">
                                                            <LuGraduationCap className="text-sm" /> {featuredEvent.uni || featuredEvent.university || 'Campus Fest'}{featuredEvent.faculty ? ` - ${featuredEvent.faculty}` : ''}
                                                        </div>
                                                        <h3 className="text-2xl font-black text-white tracking-tight leading-tight group-hover:text-cyan-300 transition-colors">
                                                            {featuredEvent.title}
                                                        </h3>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between pt-1 px-1">
                                                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                                        <span className="flex items-center gap-1 text-slate-700 dark:text-slate-200">
                                                            <LuCalendar className="text-blue-500" /> {featuredEvent.date ? (isNaN(new Date(featuredEvent.date).getTime()) ? featuredEvent.date : new Date(featuredEvent.date).toLocaleDateString()) : 'Upcoming'}
                                                        </span>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1">
                                                            <LuMapPin className="text-blue-500" /> {featuredEvent.location}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs font-black text-blue-600 dark:text-cyan-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                                        View Details & Join <LuArrowRight className="w-3.5 h-3.5" />
                                                    </span>
                                                </div>
                                            </div>
                                        </TiltCard>
                                    ) : (
                                        <div className="relative rounded-[2rem] overflow-hidden border border-dashed border-white/20 dark:border-white/10 shadow-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 text-center flex flex-col items-center justify-center min-h-[320px]">
                                            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-3">
                                                <LuCalendar size={28} />
                                            </div>
                                            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Campus Spotlight</h3>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mb-5">Be the first to publish your campus event and claim the spotlight banner across Sri Lanka.</p>
                                            <button
                                                onClick={() => setIsCreateModalOpen(true)}
                                                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/25 border-none cursor-pointer"
                                            >
                                                Post Campus Event
                                            </button>
                                        </div>
                                    )}
                                </motion.div>

                            </div>
                        </section>

                        {/* Events Main Hub */}
                        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 relative z-10">

                            {/* Ad Banner */}
                            <div className="mb-8">
                                <AdBanner placement="BANNER" />
                            </div>

                            {/* Section Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                        Upcoming University Events
                                    </h2>
                                    <p className="text-slate-500 dark:text-slate-400 font-semibold text-xs mt-1">
                                        Showing {displayEvents.length} {displayEvents.length === 1 ? 'event' : 'events'} {events.length !== displayEvents.length ? `(filtered from ${events.length} total)` : 'live'}
                                    </p>
                                </div>

                                {/* Post Campus Event Action Button */}
                                <motion.button
                                    whileHover={{ scale: 1.03, y: -2 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => setIsCreateModalOpen(true)}
                                    className="group relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:via-indigo-500 hover:to-cyan-400 text-white font-extrabold text-xs sm:text-sm shadow-xl shadow-blue-500/25 hover:shadow-cyan-500/35 transition-all duration-300 border border-white/20 cursor-pointer overflow-hidden self-start sm:self-auto shrink-0"
                                >
                                    {/* Shimmer sweep effect */}
                                    <span className="absolute inset-0 w-1/2 h-full bg-white/25 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 ease-out pointer-events-none" />

                                    <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-sm shadow-inner group-hover:rotate-90 transition-transform duration-300">
                                        <LuPlus className="w-4 h-4 text-white" />
                                    </div>
                                    <span>Post Campus Event</span>
                                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-white/20 text-[10px] font-black uppercase tracking-wider text-cyan-200">
                                        Free
                                    </span>
                                </motion.button>
                            </div>

                            {/* Search Bar & Category Filters */}
                            <div className="space-y-4 mb-8">
                                <div className="relative">
                                    <LuSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-5 h-5 pointer-events-none" />
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Search by event title, university (UOM, SLIIT, Colombo...), or category..."
                                        className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                                    />
                                    {searchTerm && (
                                        <button
                                            onClick={() => setSearchTerm('')}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 border-none bg-transparent cursor-pointer"
                                        >
                                            <LuX className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>

                                {/* Category Pills */}
                                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                                    {CATEGORY_TABS.map((cat) => (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedCategory(cat)}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${selectedCategory === cat
                                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/25'
                                                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-blue-400/50 hover:bg-slate-50 dark:hover:bg-slate-800'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Events Grid */}
                            <AnimatePresence mode="popLayout">
                                <motion.div
                                    layout
                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
                                >
                                    {displayEvents.map((event, index) => {
                                        const imageUrl = event.image
                                            ? ((event.image.startsWith('http') || event.image.startsWith('data:')) ? event.image : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${event.image}`)
                                            : 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800';

                                        const eventDate = new Date(event.date);
                                        const dayStr = isNaN(eventDate.getTime()) ? event.date : String(eventDate.getDate());
                                        const monthStr = isNaN(eventDate.getTime()) ? 'OCT' : eventDate.toLocaleString('default', { month: 'short' }).toUpperCase();

                                        return (
                                            <React.Fragment key={event.id}>
                                                <motion.div
                                                    layout
                                                    initial={{ opacity: 0, y: 25 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                                                    transition={{ duration: 0.4, delay: index * 0.05 }}
                                                >
                                                    <div className="h-full">
                                                        <div
                                                            onClick={() => navigate(`/events/${event.id}`)}
                                                            className="group h-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 rounded-3xl p-5 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col relative overflow-hidden cursor-pointer"
                                                        >

                                                            {/* Image Capsule */}
                                                            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-5 bg-slate-100 dark:bg-slate-800">
                                                                <img
                                                                    src={imageUrl}
                                                                    alt={event.title}
                                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                                />
                                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                                                                {/* Date Badge - Ultra Crisp Calendar Pill */}
                                                                <div className="absolute top-3.5 left-3.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl overflow-hidden flex flex-col items-center border border-white/60 dark:border-slate-700/60 shadow-xl min-w-[3.2rem]">
                                                                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 w-full py-1 text-center">
                                                                        <span className="text-[9px] font-black uppercase tracking-wider text-white leading-none block">{monthStr}</span>
                                                                    </div>
                                                                    <div className="px-2.5 py-1 flex items-center justify-center">
                                                                        <span className="text-xl font-black text-slate-900 dark:text-white leading-none tracking-tight">{dayStr}</span>
                                                                    </div>
                                                                </div>

                                                                {/* Category Tag */}
                                                                <div className="absolute top-3.5 right-3.5 bg-slate-900/80 dark:bg-white/15 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20 shadow-md">
                                                                    {event.category || 'Event'}
                                                                </div>

                                                                {/* University & Faculty Badge on Image Bottom */}
                                                                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 text-white/95 text-xs font-bold truncate">
                                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-md border border-white/15 text-[11px]">
                                                                        <LuGraduationCap className="text-cyan-400 shrink-0" />
                                                                        <span className="truncate">{event.uni}{event.faculty ? ` • ${event.faculty}` : ''}</span>
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            {/* Content */}
                                                            <div className="flex flex-col flex-grow">
                                                                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight leading-snug group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-1 mb-2">
                                                                    {event.title}
                                                                </h3>

                                                                {/* Time & Location */}
                                                                <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-3">
                                                                    <div className="flex items-center gap-1.5">
                                                                        <LuMapPin className="text-blue-500 shrink-0" />
                                                                        <span className="truncate">{event.location}</span>
                                                                    </div>
                                                                    <span className="text-slate-300 dark:text-slate-700">•</span>
                                                                    <div className="flex items-center gap-1.5">
                                                                        <LuClock className="text-blue-500 shrink-0" />
                                                                        <span>{event.time || '09:00 AM'}</span>
                                                                    </div>
                                                                </div>

                                                                <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed font-normal line-clamp-2 mb-4 flex-grow">
                                                                    {event.description}
                                                                </p>

                                                                {/* Capacity Progress Bar (if exists) */}
                                                                {event.capacity && (
                                                                    <div className="mb-4 pt-3 border-t border-slate-100 dark:border-white/5 flex flex-col gap-1.5">
                                                                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                                            <span>Available Spots</span>
                                                                            <span className="text-blue-600 dark:text-cyan-400">{event.attendees?.length || 0} / {event.capacity} Taken</span>
                                                                        </div>
                                                                        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                                            <div
                                                                                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                                                                                style={{ width: `${Math.min(((event.attendees?.length || 0) / event.capacity) * 100, 100)}%` }}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* Interaction Buttons */}
                                                                <div className="pt-3 border-t border-slate-100 dark:border-white/5 grid grid-cols-[1fr_auto] gap-2.5 mt-auto">
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            navigate(`/events/${event.id}`);
                                                                        }}
                                                                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer border-none"
                                                                    >
                                                                        <LuTicket className="w-3.5 h-3.5" /> View & Join
                                                                    </button>
                                                                    <button
                                                                        onClick={(e) => handleStartChat(e, event.id.toString())}
                                                                        className="flex items-center justify-center p-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all active:scale-95 cursor-pointer border-none"
                                                                        title="Chat with Event Organizer"
                                                                    >
                                                                        <LuMessageCircle className="w-4 h-4" />
                                                                    </button>
                                                                </div>

                                                            </div>

                                                        </div>
                                                    </div>
                                                </motion.div>

                                                {(index + 1) % 6 === 0 && (
                                                    <div key={`ad-${index}`} className="col-span-1 md:col-span-2 lg:col-span-3">
                                                        <AdNativeFeed adIndex={Math.floor((index + 1) / 6) - 1} />
                                                    </div>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </motion.div>
                            </AnimatePresence>

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-6 rounded-2xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 shadow-sm">
                                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                        Showing <span className="font-bold text-slate-900 dark:text-white">{startIndex + 1}</span> to <span className="font-bold text-slate-900 dark:text-white">{Math.min(startIndex + ITEMS_PER_PAGE, filteredEvents.length)}</span> of <span className="font-bold text-slate-900 dark:text-white">{filteredEvents.length}</span> campus events
                                    </p>

                                    <div className="flex items-center gap-1.5">
                                        <button
                                            onClick={() => {
                                                setCurrentPage(prev => Math.max(1, prev - 1));
                                                window.scrollTo({ top: 400, behavior: 'smooth' });
                                            }}
                                            disabled={currentPage === 1}
                                            className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-all cursor-pointer shadow-xs"
                                            title="Previous Page"
                                        >
                                            <LuChevronLeft className="w-4 h-4" />
                                        </button>

                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                            <button
                                                key={page}
                                                onClick={() => {
                                                    setCurrentPage(page);
                                                    window.scrollTo({ top: 400, behavior: 'smooth' });
                                                }}
                                                className={`min-w-[2.25rem] h-9 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${currentPage === page
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/25'
                                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-blue-400/50'
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        <button
                                            onClick={() => {
                                                setCurrentPage(prev => Math.min(totalPages, prev + 1));
                                                window.scrollTo({ top: 400, behavior: 'smooth' });
                                            }}
                                            disabled={currentPage === totalPages}
                                            className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-700 transition-all cursor-pointer shadow-xs"
                                            title="Next Page"
                                        >
                                            <LuChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Empty State */}
                            {displayEvents.length === 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-white via-slate-50/80 to-blue-50/30 dark:from-slate-900 dark:via-slate-900/90 dark:to-blue-950/20 border border-slate-200/80 dark:border-white/10 shadow-2xl p-8 sm:p-12 text-center my-8"
                                >
                                    <div className="w-20 h-20 rounded-3xl bg-blue-500/10 text-blue-600 dark:text-cyan-400 flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
                                        <LuCalendar className="w-9 h-9" />
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                                        No Events Scheduled
                                    </h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
                                        There are currently no active campus events. Be the first to publish your campus event!
                                    </p>
                                    <button
                                        onClick={() => setIsCreateModalOpen(true)}
                                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-blue-500/25 cursor-pointer border-none"
                                    >
                                        <LuPlus className="w-4 h-4" /> Post Your Event
                                    </button>
                                </motion.div>
                            )}

                        </section>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Create Campus Event Modal (kept outside loading gate so 5s review modal is never unmounted on refresh) */}
            <CreateEventModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={() => loadEvents(true)}
            />
        </div>
    );
};

export default EventList;
