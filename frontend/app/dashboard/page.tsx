'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
    Users,
    User as UserIcon,
    TrendingUp,
    CreditCard,
    ArrowRight,
    CheckCircle2,
    Filter,
    MessageSquare,
    Zap,
    Mail,
    Globe,
    CheckSquare,
    Calendar as CalendarIcon,
    HardDrive,
    Eraser,
    List,
    DollarSign,
    PieChart,
    Shield,
    Activity,
    LayoutDashboard
} from 'lucide-react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

interface Stats {
    totalLeads: number;
    myLeads: number;
    customersCount: number;
}

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
    const { user } = useAuth();
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await api.get<Stats>('/customers/stats');
                setStats(data);
            } catch (err) {
                console.error('Failed to load stats');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-6 sm:space-y-8 animate-in fade-in zoom-in-95 duration-700">
            {/* KEMET Luxury Header */}
            <div className="relative overflow-hidden rounded-3xl bg-[#030509] p-5 sm:p-8 md:p-10 border border-[#1B2A40]/50 shadow-2xl group">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#D4AF37]/5 rounded-full blur-[120px] pointer-events-none transition-transform duration-1000 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-br from-[#111C2E]/20 to-transparent pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-[#D4AF37] to-amber-200 bg-clip-text text-transparent tracking-tighter flex items-center gap-4 font-serif italic drop-shadow-sm">
                            {user?.organizationName ? `${user.organizationName}` : 'KEMET'}
                            <span className="text-[10px] sm:text-xs bg-[#D4AF37]/10 text-[#D4AF37] px-3 py-1 rounded-md font-mono font-black uppercase tracking-widest border border-[#D4AF37]/20 not-italic shadow-[inset_0_1px_0_0_rgba(212,175,55,0.2)]">Engine v2.0</span>
                        </h1>
                        <p className="text-[#8A93A5] font-bold text-sm mt-3 uppercase tracking-widest opacity-80">Command Center · <span className="text-[#D4AF37] font-black">{user?.organizationName || 'Master Organization'}</span></p>
                    </div>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-3 px-5 py-2.5 bg-[#0A0F1A] border border-[#1B2A40] rounded-xl shadow-inner">
                            <div className="w-2.5 h-2.5 bg-[#1FBF75] rounded-full animate-pulse shadow-[0_0_12px_#1FBF75]" />
                            <span className="text-xs font-black text-[#E6EAF0] uppercase tracking-widest">System Optimal</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-[#0A0F1A]/80 backdrop-blur-xl border-[#1B2A40]/80 shadow-2xl group hover:border-[#D4AF37]/30 transition-all rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.02] rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150" />
                    <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0 relative z-10">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8A93A5] group-hover:text-[#D4AF37] transition-colors font-serif italic">
                            {user?.role === 'EMPLOYEE' ? 'Target Leads' : 'Global Leads'}
                        </CardTitle>
                        <Users className="h-5 w-5 text-[#8A93A5] group-hover:text-[#D4AF37] transition-colors" />
                    </CardHeader>
                    <CardContent className="relative z-10">
                        <div className="text-4xl font-black text-[#E6EAF0] italic tracking-tighter">
                            {loading ? '...' : stats?.totalLeads || 0}
                        </div>
                        <p className="text-[10px] font-bold text-[#8A93A5] mt-2 uppercase tracking-widest">
                            {user?.role === 'EMPLOYEE' ? 'Directly Managed' : 'Organization Wide'}
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-[#0A0F1A]/80 backdrop-blur-xl border-[#1B2A40]/80 shadow-2xl border-l-4 border-l-[#D4AF37] group hover:border-[#D4AF37] transition-all rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/[0.03] rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150" />
                    <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0 relative z-10">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D4AF37] font-serif italic">Personalized</CardTitle>
                        <UserIcon className="h-5 w-5 text-[#D4AF37]" />
                    </CardHeader>
                    <CardContent className="relative z-10">
                        <div className="text-4xl font-black text-[#E6EAF0] italic tracking-tighter">{loading ? '...' : stats?.myLeads}</div>
                        <p className="text-[10px] font-bold text-[#D4AF37]/80 mt-2 uppercase tracking-widest font-mono">Assigned Assets</p>
                    </CardContent>
                </Card>

                <Card className="bg-[#0A0F1A]/80 backdrop-blur-xl border-[#1B2A40]/80 shadow-2xl group hover:border-[#1FBF75]/50 transition-all border-l-4 border-l-[#1FBF75]/80 hover:border-l-[#1FBF75] rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#1FBF75]/[0.03] rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150" />
                    <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0 relative z-10">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8A93A5] group-hover:text-[#1FBF75] transition-colors font-serif italic">Converted</CardTitle>
                        <CheckCircle2 className="h-5 w-5 text-[#8A93A5] group-hover:text-[#1FBF75] transition-colors" />
                    </CardHeader>
                    <CardContent className="relative z-10">
                        <div className="text-4xl font-black text-[#E6EAF0] italic tracking-tighter">{loading ? '...' : stats?.customersCount}</div>
                        <p className="text-[10px] font-bold text-[#1FBF75]/80 mt-2 uppercase tracking-widest font-mono">Enterprise Clients</p>
                    </CardContent>
                </Card>

                <Card className="bg-[#030509]/90 backdrop-blur-xl border-[#1B2A40]/80 shadow-2xl transition-all border-r-4 border-r-[#D4AF37]/80 hover:border-[#D4AF37]/30 hover:border-r-[#D4AF37] group rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.01] rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150" />
                    <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0 relative z-10">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-[#D4AF37] font-serif italic">Engine Status</CardTitle>
                        <TrendingUp className="h-5 w-5 text-[#D4AF37]" />
                    </CardHeader>
                    <CardContent className="relative z-10">
                        <div className="text-4xl font-black text-[#D4AF37] italic tracking-tighter drop-shadow-[0_0_15px_rgba(212,175,55,0.3)]">100%</div>
                        <p className="text-[10px] font-bold text-[#D4AF37]/80 mt-2 uppercase tracking-widest font-mono">Optimal Flow</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="bg-[#0A0F1A]/80 backdrop-blur-xl border border-[#D4AF37]/20 shadow-2xl overflow-hidden relative group rounded-3xl">
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 bg-[#D4AF37]/5 rounded-full blur-3xl transition-transform duration-1000 group-hover:scale-150" />
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
                    <CardHeader className="relative z-10 p-5 sm:p-8 md:p-10 pb-4">
                        <CardTitle className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-[#D4AF37] to-amber-200 bg-clip-text text-transparent italic uppercase tracking-tighter">System Readiness</CardTitle>
                        <CardDescription className="text-[#8A93A5] font-medium mt-2 text-sm sm:text-base leading-relaxed">KEMET is expanding. All premium CRM modules are successfully integrated into the Obsidian architecture.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6 sm:space-y-8 relative z-10 p-5 sm:p-8 md:p-10 pt-4">
                        <div className="flex flex-wrap gap-3">
                            <Badge className="bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 font-black uppercase tracking-widest text-[10px] px-3 py-1.5 shadow-[inset_0_1px_0_0_rgba(212,175,55,0.2)]">Sales Pipeline: ACTIVE</Badge>
                            <Badge className="bg-[#111C2E] text-[#8A93A5] border border-[#1B2A40] font-black uppercase tracking-widest text-[10px] px-3 py-1.5">WhatsApp UI: ACTIVE</Badge>
                            <Badge className="bg-[#111C2E] text-[#8A93A5] border border-[#1B2A40] font-black uppercase tracking-widest text-[10px] px-3 py-1.5">GraphQL Gateway: ACTIVE</Badge>
                        </div>
                        <Button asChild className="w-full bg-[#111C2E] hover:bg-[#1B2A40] text-[#D4AF37] border border-[#1B2A40] hover:border-[#D4AF37]/30 h-14 font-black uppercase tracking-wider group rounded-xl transition-all shadow-lg hover:shadow-[#D4AF37]/10">
                            <Link href="/dashboard/customers">
                                ENTER PIPELINE <ArrowRight className="ml-3 h-5 w-5 transition-transform group-hover:translate-x-2" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card className="bg-[#0A0F1A]/80 backdrop-blur-xl border border-[#1B2A40]/80 shadow-2xl rounded-3xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.01] to-transparent pointer-events-none" />
                    <CardHeader className="p-5 sm:p-8 md:p-10 pb-4 border-b border-[#1B2A40]/50 relative z-10">
                        <CardTitle className="text-xl font-bold text-[#E6EAF0]">Activity Stream</CardTitle>
                        <CardDescription className="text-[#8A93A5]">Real-time status of modular services.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 relative z-10">
                        <div className="flex items-center gap-4 sm:gap-5 text-sm text-[#8A93A5] p-5 sm:p-6 md:px-10 border-b border-[#1B2A40]/30 transition-colors hover:bg-white/[0.02]">
                            <div className="h-10 w-10 shrink-0 rounded-xl bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37] shadow-inner border border-[#D4AF37]/20"><CheckSquare className="h-5 w-5" /></div>
                            <div className="flex-1">
                                Core <span className="font-bold text-[#E6EAF0] uppercase tracking-tighter italic">Kanban Integration</span> successfully deployed.
                            </div>
                            <span className="text-[10px] text-[#1FBF75] font-black uppercase tracking-widest bg-[#1FBF75]/10 px-2 py-1 rounded">LIVE</span>
                        </div>
                        <div className="flex items-center gap-4 sm:gap-5 text-sm text-[#8A93A5] p-5 sm:p-6 md:px-10 border-b border-[#1B2A40]/30 transition-colors hover:bg-white/[0.02]">
                            <div className="h-10 w-10 shrink-0 rounded-xl bg-[#111C2E] flex items-center justify-center text-[#8A93A5] shadow-inner border border-[#1B2A40]"><MessageSquare className="h-5 w-5" /></div>
                            <div className="flex-1">
                                <span className="font-bold text-[#E6EAF0]">WhatsApp Engine</span> asynchronous queues engaged.
                            </div>
                            <span className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest bg-[#D4AF37]/10 px-2 py-1 rounded">ACTIVE</span>
                        </div>
                        <div className="flex items-center gap-4 sm:gap-5 text-sm text-[#8A93A5] p-5 sm:p-6 md:px-10 transition-colors hover:bg-white/[0.02]">
                            <div className="h-10 w-10 shrink-0 rounded-xl bg-[#111C2E] flex items-center justify-center text-[#8A93A5] shadow-inner border border-[#1B2A40]"><Globe className="h-5 w-5" /></div>
                            <div className="flex-1">
                                <span className="font-bold text-[#E6EAF0]">Command Palette</span> (Ctrl+K) indexed and searching.
                            </div>
                            <span className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest bg-[#D4AF37]/10 px-2 py-1 rounded">ACTIVE</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
