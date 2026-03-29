'use client';

import { useEffect, useState } from 'react';
import { Customer } from '@/types';
import { api } from '@/lib/api';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { User as UserIcon, CheckCircle2, Phone, Send, Trophy, XCircle, Sparkles, Megaphone, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

// Keep STAGE_UI_CONFIG and COLOR_MAP for badges, or import if shared. Since they are small, we can keep them here for now, or just assume they exist.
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

export default function CustomerListPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [stages, setStages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const filter = searchParams.get('filter') || 'all';
    const statusFilter = searchParams.get('status') || 'all';
    const searchQuery = searchParams.get('search') || '';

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
    }, []);

    useEffect(() => {
        const fetchCustomers = async () => {
            setLoading(true);
            try {
                let queryParams = new URLSearchParams();
                if (filter === 'mine') queryParams.append('handlerId', 'me');
                if (statusFilter !== 'all') queryParams.append('status', statusFilter);
                if (searchQuery) queryParams.append('search', searchQuery);

                const endpoint = `/customers?${queryParams.toString()}`;
                const data = await api.get<Customer[]>(endpoint);
                setCustomers(data);
            } catch (err) {
                console.error('Failed to load customers');
            } finally {
                setLoading(false);
            }
        };
        fetchCustomers();
    }, [filter, statusFilter, searchQuery]);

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

    const getStatusBadge = (status: string) => {
        const config = getStageConfig(status);
        if (!config) return <Badge variant="outline">{status}</Badge>;
        const Icon = config.icon;
        return (
            <Badge className={`${config.bgColor} ${config.color} hover:${config.bgColor} border ${config.borderColor} px-2.5 py-0.5 font-bold text-[10px] tracking-wide`}>
                <Icon className="h-3 w-3 mr-1" /> {config.label}
            </Badge>
        );
    };

    const getSourceBadge = (source?: string) => {
        if (!source) return <span className="text-slate-300 italic text-xs">—</span>;
        if (source.startsWith('Campaign:')) return <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50 border border-blue-200 text-[10px] font-bold px-2"><Megaphone className="h-3 w-3 mr-1" />{source.split('|')[0].trim()}</Badge>;
        if (source.startsWith('WhatsApp:')) return <Badge className="bg-green-50 text-green-700 hover:bg-green-50 border border-green-200 text-[10px] font-bold px-2"><MessageCircle className="h-3 w-3 mr-1" />WhatsApp</Badge>;
        if (source.startsWith('User:')) return <Badge className="bg-yellow-50 text-yellow-800 hover:bg-yellow-50 border border-yellow-200 text-[10px] font-bold px-2"><UserIcon className="h-3 w-3 mr-1" />Manual</Badge>;
        return <Badge variant="outline" className="text-[10px]">{source}</Badge>;
    };

    return (
        <Card className="border-0 shadow-none overflow-hidden bg-transparent rounded-none h-full flex flex-col">
            <CardContent className="p-0 flex-1 overflow-auto custom-scrollbar relative">
                {loading ? (
                    <div className="p-16 text-center text-zinc-500 italic flex flex-col items-center justify-center h-full">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mb-4"></div>
                        <p className="tracking-widest uppercase text-xs font-black">Loading Leads...</p>
                    </div>
                ) : (
                    <div className="min-w-[800px] h-full">
                        <Table>
                            <TableHeader className="bg-zinc-900 border-b border-zinc-800 sticky top-0 z-[10] shadow-sm backdrop-blur-xl">
                                <TableRow className="border-none hover:bg-transparent">
                                    <TableHead className="py-4 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Name</TableHead>
                                    <TableHead className="py-4 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Stage</TableHead>
                                    <TableHead className="py-4 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Source</TableHead>
                                    <TableHead className="py-4 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Company</TableHead>
                                    <TableHead className="py-4 font-black text-zinc-400 uppercase tracking-widest text-[10px]">Handlers</TableHead>
                                    <TableHead className="py-4 font-black text-zinc-400 uppercase tracking-widest text-[10px] text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customers.length === 0 ? (
                                    <TableRow className="border-none hover:bg-transparent">
                                        <TableCell colSpan={6} className="h-40 text-center text-zinc-600 italic text-sm">
                                            No leads detected matching your criteria.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    customers.map((customer) => (
                                        <TableRow
                                            key={customer.id}
                                            className="hover:bg-zinc-900/40 border-b border-zinc-800/50 transition-colors group cursor-pointer"
                                            onClick={() => router.push(`/dashboard/customers/${customer.id}`)}
                                        >
                                            <TableCell className="py-4 font-medium text-zinc-200">
                                                <div className="flex flex-col">
                                                    <span className="font-bold group-hover:text-amber-500 transition-colors">{customer.name}</span>
                                                    {customer.projectName && <span className="text-[10px] text-amber-500 font-bold uppercase tracking-tighter">{customer.projectName}</span>}
                                                    <span className="text-xs text-zinc-500 font-normal">{customer.email}</span>
                                                    {customer.phone && <span className="text-xs text-zinc-600 font-mono mt-0.5">{customer.phone}</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-4">
                                                {getStatusBadge(customer.status)}
                                            </TableCell>
                                            <TableCell className="py-4">
                                                {getSourceBadge(customer.source)}
                                            </TableCell>
                                            <TableCell className="py-4 text-zinc-400">
                                                {customer.company || <span className="text-zinc-600 italic text-xs">Private</span>}
                                            </TableCell>
                                            <TableCell className="py-4">
                                                <div className="flex -space-x-2">
                                                    {customer.handlers && customer.handlers.length > 0 ? (
                                                        customer.handlers.map((h, i) => (
                                                            <div key={h.id} className="h-8 w-8 rounded-full bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center text-[10px] font-black text-amber-500 shadow-inner" title={h.name || h.email}>
                                                                {(h.name?.[0] || h.email[0]).toUpperCase()}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-zinc-600">-</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-4 text-right">
                                                <Button variant="ghost" size="sm" asChild className="text-zinc-400 group-hover:text-amber-500 hover:bg-amber-500/10 font-bold transition-all border border-transparent group-hover:border-amber-500/20 rounded-lg">
                                                    <Link href={`/dashboard/customers/${customer.id}`}>View</Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
