'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, Layers, Search, X, Plus, Kanban, LayoutList, Sparkles, Phone, CheckCircle2, Send, Trophy, XCircle } from 'lucide-react';

interface StageStats {
    total: number;
    myLeads: number;
    stages: Record<string, number>;
}

const STAGE_UI_CONFIG: Record<string, any> = {
    NEW: { icon: Sparkles },
    CONTACTED: { icon: Phone },
    QUALIFIED: { icon: CheckCircle2 },
    PROPOSAL: { icon: Send },
    WON: { icon: Trophy },
    LOST: { icon: XCircle },
    DEFAULT: { icon: Sparkles }
};

const COLOR_MAP: Record<string, any> = {
    purple: { color: 'text-purple-700', bgColor: 'bg-purple-50', borderColor: 'border-purple-200' },
    blue: { color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    cyan: { color: 'text-cyan-700', bgColor: 'bg-cyan-50', borderColor: 'border-cyan-200' },
    yellow: { color: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
    green: { color: 'text-green-700', bgColor: 'bg-green-50', borderColor: 'border-green-200' },
    red: { color: 'text-red-700', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
    orange: { color: 'text-orange-700', bgColor: 'bg-orange-50', borderColor: 'border-orange-200' },
    pink: { color: 'text-pink-700', bgColor: 'bg-pink-50', borderColor: 'border-pink-200' },
    slate: { color: 'text-slate-700', bgColor: 'bg-slate-50', borderColor: 'border-slate-200' },
};

function LayoutContent({ children }: { children: React.ReactNode }) {
    const { user } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [stages, setStages] = useState<any[]>([]);
    const [stats, setStats] = useState<StageStats | null>(null);

    const filter = searchParams.get('filter') || 'all';
    const statusFilter = searchParams.get('status') || 'all';
    const searchQuery = searchParams.get('search') || '';
    const [localSearch, setLocalSearch] = useState(searchQuery);

    const isPipeline = pathname.includes('/pipeline');

    useEffect(() => {
        const loadStages = async () => {
            try {
                const data = await api.get<any[]>('/pipeline/stages');
                setStages(data);
            } catch (err) {
                console.error('Failed to load stages');
            }
        };
        loadStages();
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const data = await api.get<StageStats>('/customers/stats');
            setStats(data);
        } catch (err) {
            console.error('Failed to load stats');
        }
    };

    const getStageConfig = (status: string) => {
        const stage = stages.find(s => s.name === status);
        if (!stage) return null;

        const ui = STAGE_UI_CONFIG[stage.name] || STAGE_UI_CONFIG.DEFAULT;
        const colors = COLOR_MAP[stage.color || 'blue'];

        return {
            label: stage.name,
            icon: ui.icon,
            ...colors
        };
    };

    const createQueryString = useCallback(
        (name: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString());
            if (value && value !== 'all') {
                params.set(name, value);
            } else {
                params.delete(name);
            }
            return params.toString();
        },
        [searchParams]
    );

    const handleFilterChange = (value: string) => {
        router.push(pathname + '?' + createQueryString('filter', value), { scroll: false });
    };

    const handleStatusChange = (value: string) => {
        router.push(pathname + '?' + createQueryString('status', value), { scroll: false });
    };

    // Debounce internal search updates
    useEffect(() => {
        const timer = setTimeout(() => {
            if (localSearch !== (searchParams.get('search') || '')) {
                router.push(pathname + '?' + createQueryString('search', localSearch), { scroll: false });
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [localSearch, pathname, router, createQueryString, searchParams]);

    const clearFilters = () => {
        setLocalSearch('');
        router.push(pathname, { scroll: false });
    };

    const hasActiveFilters = searchQuery !== '' || statusFilter !== 'all' || filter !== 'all';

    return (
        <div className="px-4 py-6 md:p-8 h-[calc(100vh-64px)] flex flex-col w-full mx-auto animate-in fade-in duration-700">
            {/* Header section max 20% visual context but allowed to shrink, using flex layout */}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 shrink-0">
                <div>
                    <h1 className="text-4xl font-light tracking-tight text-white mb-2">
                        LEAD <span className="text-amber-500 font-medium">PIPELINE</span>
                    </h1>
                    <p className="text-zinc-400">Manage and convert your leads across stages.</p>
                </div>
                <div className="flex items-center gap-4">
                    {isPipeline ? (
                        <Link
                            href="/dashboard/customers"
                            className="flex items-center gap-2 px-4 py-2 bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-all"
                        >
                            <LayoutList size={18} />
                            <span className="text-sm font-medium">Table View</span>
                        </Link>
                    ) : (
                        <Link
                            href="/dashboard/customers/pipeline"
                            className="flex items-center gap-2 px-4 py-2 bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-all"
                        >
                            <Kanban size={18} />
                            <span className="text-sm font-medium">Kanban View</span>
                        </Link>
                    )}
                    <Link
                        href="/dashboard/customers/new"
                        className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black px-5 py-2.5 rounded-xl font-medium transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-amber-500/20"
                    >
                        <Plus size={18} />
                        <span className="hidden sm:inline">Add Lead</span>
                    </Link>
                </div>
            </div>

            {/* Stage Stats */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3 mb-6 shrink-0">
                    <button
                        onClick={() => handleStatusChange('all')}
                        className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition-all backdrop-blur-xl ${statusFilter === 'all' ? 'border-amber-500/50 bg-amber-500/10 ring-1 ring-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-800/50'}`}
                    >
                        <div className="text-2xl font-black text-zinc-100 italic">{stats.total}</div>
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">All Leads</div>
                        <div className="absolute top-2 right-2 h-6 w-6 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center"><Layers className="h-3 w-3 text-zinc-400" /></div>
                    </button>
                    {stages.map((stage) => {
                        const config = getStageConfig(stage.name);
                        if (!config) return null;
                        const Icon = config.icon;
                        const count = stats.stages[stage.name] || 0;
                        return (
                            <button
                                key={stage.id}
                                onClick={() => handleStatusChange(statusFilter === stage.name ? 'all' : stage.name)}
                                className={`group relative overflow-hidden rounded-2xl border p-3 text-left transition-all backdrop-blur-xl ${statusFilter === stage.name ? 'border-amber-500/50 bg-amber-500/5 ring-1 ring-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-800/50'}`}
                            >
                                <div className="text-2xl font-black text-zinc-100 italic">{count}</div>
                                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">{config.label}</div>
                                <div className="absolute top-2 right-2 h-6 w-6 rounded-lg bg-zinc-800/50 border border-zinc-700/50 flex items-center justify-center"><Icon className="h-3 w-3 text-zinc-400" /></div>
                            </button>
                        );
                    })}
                </div>
            )
            }

            {/* Filters Bar */}
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-4 mb-6 shrink-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {user?.role !== 'EMPLOYEE' ? (
                    <Tabs value={filter} onValueChange={handleFilterChange} className="w-full lg:w-auto">
                        <TabsList className="grid w-full grid-cols-2 bg-zinc-950 border border-zinc-800 p-1 rounded-xl">
                            <TabsTrigger value="all" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-amber-500 data-[state=active]:shadow-sm font-bold text-zinc-400 rounded-lg">
                                <Layers className="h-4 w-4 mr-2" /> All Leads
                            </TabsTrigger>
                            <TabsTrigger value="mine" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-amber-500 data-[state=active]:shadow-sm font-bold text-zinc-400 rounded-lg">
                                <Users className="h-4 w-4 mr-2" /> My Leads
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                ) : (
                    <div className="flex items-center gap-2 text-amber-500 font-bold bg-amber-500/10 px-4 py-2 rounded-xl border border-amber-500/20 shadow-inner">
                        <Users className="h-5 w-5" />
                        <span>My Assignments & Leads</span>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row flex-1 items-center gap-3 justify-end w-full lg:max-w-3xl">
                    <div className="relative w-full sm:flex-1 sm:max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <Input
                            placeholder="Search leads..."
                            className="pl-10 bg-zinc-950 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:ring-amber-500/20 focus:border-amber-500/50 rounded-xl"
                            value={localSearch}
                            onChange={(e) => setLocalSearch(e.target.value)}
                        />
                        {localSearch && (
                            <button
                                onClick={() => setLocalSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <Select value={statusFilter} onValueChange={handleStatusChange}>
                        <SelectTrigger className="w-full sm:w-[180px] bg-zinc-950 border-zinc-800 text-zinc-100 rounded-xl">
                            <SelectValue placeholder="Stage" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                            <SelectItem value="all" className="focus:bg-zinc-800 focus:text-amber-500">All Stages</SelectItem>
                            {stages.map((stage) => (
                                <SelectItem key={stage.id} value={stage.name} className="focus:bg-zinc-800 focus:text-amber-500">{stage.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {hasActiveFilters && (
                        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-zinc-400 hover:text-amber-500 hover:bg-amber-500/10 font-bold rounded-lg px-4">
                            Clear
                        </Button>
                    )}
                </div>
            </div>

            {/* Child content (Table or Pipeline) taking remaining space */}
            <div className="flex-1 overflow-hidden flex flex-col min-h-0 bg-transparent">
                {children}
            </div>
        </div >
    );
}

export default function CustomersBoardLayout({ children }: { children: React.ReactNode }) {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-screen">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mb-4"></div>
            </div>
        }>
            <LayoutContent>{children}</LayoutContent>
        </Suspense>
    );
}
