'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    MessageSquare,
    UserCheck,
    AlertCircle,
    CheckCircle2,
    Clock,
    Search,
    Download,
    RefreshCcw,
    Zap,
    Shield,
    BarChart3,
    Activity
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { api } from '@/lib/api';
import { WhatsAppCampaign, WhatsAppMessageLog } from '@/types/whatsapp';
import { toast } from 'sonner';

export default function CampaignDetails() {
    const { id } = useParams();
    const router = useRouter();
    const [campaign, setCampaign] = useState<WhatsAppCampaign | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('ALL');

    useEffect(() => {
        fetchDetails();
        const interval = setInterval(fetchDetails, 10000); // Polling for live updates
        return () => clearInterval(interval);
    }, [id]);

    const fetchDetails = async () => {
        try {
            const data = await api.get<WhatsAppCampaign>(`/whatsapp/campaigns/${id}`);
            setCampaign(data);
        } catch (error) {
            console.error('Failed to load campaign details', error);
            toast.error('Failed to load session data');
        } finally {
            setLoading(false);
        }
    };

    if (loading || !campaign) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
                <div className="h-16 w-16 border-4 border-[#D4AF37]/20 border-t-[#D4AF37] rounded-full animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-[#8A93A5]">Accessing Log Matrix...</p>
            </div>
        );
    }

    const filteredLogs = campaign.logs?.filter(log => {
        const matchesSearch = log.recipient?.phone?.includes(searchQuery) || log.recipient?.name?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'ALL' || log.status === filterStatus;
        return matchesSearch && matchesStatus;
    }) || [];

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                        className="h-12 w-12 bg-[#111C2E] border border-[#1B2A40] text-[#D4AF37] rounded-2xl hover:bg-white/5"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h2 className="text-3xl font-black italic text-white font-serif uppercase tracking-tight">{campaign.name}</h2>
                        <div className="flex items-center gap-4 mt-2">
                            <Badge className="bg-green-500/10 text-green-500 border-green-500/20 font-black italic rounded-full text-[9px] px-3">{campaign.status}</Badge>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#8A93A5] opacity-60 flex items-center gap-2">
                                <Clock className="h-3 w-3" /> INITIALIZED: {new Date(campaign.createdAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="flex gap-4">
                    <Button className="bg-[#D4AF37] hover:bg-[#B8860B] text-[#070B14] font-black italic px-8 h-12 rounded-xl">
                        <Download className="h-4 w-4 mr-2" /> EXPORT LOGS
                    </Button>
                </div>
            </div>

            {/* Live Stats Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatMetric title="RECIPIENTS" value={campaign.totalRecipients || 0} icon={MessageSquare} />
                <StatMetric title="DELIVERED" value={campaign.stats?.DELIVERED || 0} icon={UserCheck} color="text-green-500" />
                <StatMetric title="PENDING" value={campaign.stats?.SENT || 0} icon={Clock} color="text-[#D4AF37]" />
                <StatMetric title="CRITICAL FAILURES" value={campaign.stats?.FAILED || 0} icon={AlertCircle} color="text-red-500" highlights={campaign.stats?.FAILED ? 'animate-pulse' : ''} />
            </div>

            {/* Error Deep-Dive */}
            {campaign.stats?.FAILED! > 0 && (
                <Card className="bg-red-500/5 border border-red-500/10 rounded-[2.5rem] overflow-hidden">
                    <CardContent className="p-8 space-y-4">
                        <div className="flex items-center gap-3">
                            <Zap className="h-5 w-5 text-red-500" />
                            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Error Analysis Node</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {Array.from(new Set(campaign.logs?.filter(l => l.status === 'FAILED').map(l => l.errorMessage))).map((err, i) => (
                                <div key={i} className="bg-[#070B14] p-4 rounded-xl border border-red-500/20">
                                    <p className="text-red-500 text-[10px] font-black uppercase mb-1 tracking-widest">META REJECTION</p>
                                    <p className="text-sm font-bold text-[#8A93A5]">{err || 'Unknown Internal Protocol Error'}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Log Table */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#090D16] p-8 rounded-[2rem] border border-[#1B2A40]">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A93A5]" />
                        <Input
                            placeholder="SEARCH RECIPIENT OR PHONE..."
                            className="bg-[#070B14] border-[#1B2A40] pl-12 h-12 text-[10px] font-black italic tracking-widest uppercase focus:border-[#D4AF37] rounded-xl"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        {['ALL', 'SENT', 'DELIVERED', 'READ', 'FAILED'].map(s => (
                            <Button
                                key={s}
                                variant={filterStatus === s ? 'default' : 'outline'}
                                onClick={() => setFilterStatus(s)}
                                className={`text-[9px] font-black italic px-4 h-10 rounded-xl transition-all ${filterStatus === s ? 'bg-[#D4AF37] text-[#070B14]' : 'border-[#1B2A40] text-[#8A93A5] hover:text-white'
                                    }`}
                            >
                                {s}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="bg-[#111C2E] border border-[#1B2A40] rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#070B14] border-b border-[#1B2A40]">
                                <th className="p-6 text-[10px] font-black text-[#8A93A5] uppercase tracking-widest">Recipient</th>
                                <th className="p-6 text-[10px] font-black text-[#8A93A5] uppercase tracking-widest">Protocol Status</th>
                                <th className="p-6 text-[10px] font-black text-[#8A93A5] uppercase tracking-widest">Time Hash</th>
                                <th className="p-6 text-[10px] font-black text-[#8A93A5] uppercase tracking-widest">Diagnostics</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1B2A40]">
                            {filteredLogs.map(log => (
                                <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="p-6">
                                        <p className="font-black italic text-white uppercase tracking-tight">{log.recipient?.name || 'Unknown Subject'}</p>
                                        <p className="text-[10px] font-mono text-[#8A93A5]">{log.recipient?.phone}</p>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center gap-3">
                                            <div className={`h-2 w-2 rounded-full ${log.status === 'DELIVERED' || log.status === 'READ' ? 'bg-green-500' :
                                                log.status === 'FAILED' ? 'bg-red-500' : 'bg-yellow-500'
                                                }`} />
                                            <span className={`text-[10px] font-black italic uppercase tracking-widest ${log.status === 'DELIVERED' || log.status === 'READ' ? 'text-green-500' :
                                                log.status === 'FAILED' ? 'text-red-500' : 'text-[#8A93A5]'
                                                }`}>{log.status}</span>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <p className="text-[10px] font-black text-[#8A93A5] uppercase">{new Date(log.createdAt).toLocaleTimeString()}</p>
                                        <p className="text-[8px] font-bold text-[#40495A] uppercase">{new Date(log.createdAt).toLocaleDateString()}</p>
                                    </td>
                                    <td className="p-6">
                                        {log.errorMessage ? (
                                            <span className="text-red-500/70 text-[9px] font-bold uppercase tracking-widest italic">{log.errorMessage}</span>
                                        ) : (
                                            <span className="text-[#8A93A5]/30 text-[9px] font-bold uppercase tracking-widest italic">Stable Transmission</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function StatMetric({ title, value, icon: Icon, color = "text-white", highlights = "" }: any) {
    return (
        <Card className="bg-[#111C2E] border-[#1B2A40] p-8 rounded-[2rem] shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-3xl rounded-full" />
            <div className="flex items-center justify-between mb-4 relative z-10">
                <div className="h-10 w-10 bg-[#070B14] rounded-xl flex items-center justify-center border border-[#1B2A40]">
                    <Icon className={`h-5 w-5 ${color === 'text-white' ? 'text-[#D4AF37]' : color}`} />
                </div>
            </div>
            <p className="text-[9px] font-black text-[#8A93A5] uppercase tracking-[0.3em] mb-1">{title}</p>
            <p className={`text-4xl font-black italic font-serif tracking-tighter ${color} ${highlights}`}>{value}</p>
        </Card>
    );
}
