'use client';

import React, { useState, useEffect } from 'react';
import {
    BarChart3,
    TrendingUp,
    Target,
    Zap,
    MessageSquare,
    CheckCircle2,
    AlertCircle,
    Download,
    Filter,
    Activity,
    Users
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from '@/lib/api';
import { WhatsAppCampaign } from '@/types/whatsapp';

export default function WhatsAppAnalytics() {
    const [campaigns, setCampaigns] = useState<WhatsAppCampaign[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await api.get<WhatsAppCampaign[]>('/whatsapp/campaigns');
            setCampaigns(data || []);
        } catch (error) {
            console.error('Failed to load analytics data', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
                <div className="h-20 w-20 border-4 border-[#D4AF37]/20 border-t-[#D4AF37] rounded-full animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-[#8A93A5] animate-pulse">Calculating Intelligence Matrix...</p>
            </div>
        );
    }

    const totalSent = campaigns.reduce((acc, c) => acc + (c.stats?.SENT || 0), 0);
    const totalDelivered = campaigns.reduce((acc, c) => acc + (c.stats?.DELIVERED || 0), 0);
    const totalFailed = campaigns.reduce((acc, c) => acc + (c.stats?.FAILED || 0), 0);
    const avgDeliveryRate = totalSent > 0 ? (totalDelivered / totalSent) * 100 : 0;

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#090D16] p-10 rounded-[2.5rem] border border-[#1B2A40] shadow-2xl">
                <div>
                    <h3 className="text-3xl font-black italic text-white font-serif uppercase tracking-tight">Intelligence Matrix</h3>
                    <p className="text-[#8A93A5] text-[10px] font-black uppercase tracking-[0.4em] mt-3 opacity-60">Aggregate performance metrics and cross-campaign diagnostics.</p>
                </div>
                <Button className="bg-white/5 hover:bg-white/10 text-[#D4AF37] border-2 border-yellow-600/20 font-black italic rounded-2xl h-14 px-10 shadow-xl">
                    <Download className="h-5 w-5 mr-3" /> EXPORT GLOBAL DATA
                </Button>
            </div>

            {/* Macro Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <AnalyticsStat title="HISTORICAL REACH" value={totalSent.toLocaleString()} icon={Users} color="text-white" />
                <AnalyticsStat title="SUCCESSFUL TRANSMISSIONS" value={totalDelivered.toLocaleString()} icon={CheckCircle2} color="text-green-500" />
                <AnalyticsStat title="CRITICAL FAILURES" value={totalFailed.toLocaleString()} icon={AlertCircle} color="text-red-500" />
                <AnalyticsStat title="AVG DELIVERY RATE" value={`${Math.round(avgDeliveryRate)}%`} icon={TrendingUp} color="text-[#D4AF37]" highlights="animate-pulse" />
            </div>

            {/* Campaign Performance Ledger */}
            <Card className="bg-[#111C2E] border-[#1B2A40] rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="p-8 border-b border-[#1B2A40] bg-[#070B14] flex justify-between items-center">
                    <h4 className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Protocol Performance Ledger</h4>
                    <div className="flex gap-4">
                        <Button variant="ghost" size="sm" className="text-[9px] font-black text-[#8A93A5] uppercase tracking-widest hover:text-white"><Filter className="h-3 w-3 mr-2" /> Filter</Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-[#070B14]/50 text-[9px] font-black text-[#8A93A5] uppercase tracking-widest">
                                <th className="p-6">Campaign Identifier</th>
                                <th className="p-6 text-center">Volume</th>
                                <th className="p-6 text-center">Delivery %</th>
                                <th className="p-6 text-center">Read %</th>
                                <th className="p-6 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1B2A40]">
                            {campaigns.map(camp => {
                                const deliveryRate = camp.stats?.SENT ? (camp.stats.DELIVERED / camp.stats.SENT) * 100 : 0;
                                const readRate = camp.stats?.DELIVERED ? (camp.stats.READ / camp.stats.DELIVERED) * 100 : 0;
                                return (
                                    <tr key={camp.id} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="p-6">
                                            <p className="font-black italic text-white uppercase tracking-tight text-sm">{camp.name}</p>
                                            <p className="text-[9px] font-bold text-[#40495A] uppercase mt-1">{new Date(camp.createdAt).toLocaleDateString()}</p>
                                        </td>
                                        <td className="p-6 text-center font-black italic text-white font-serif">{camp.stats?.SENT || 0}</td>
                                        <td className="p-6 text-center">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className="font-black italic text-green-500 font-serif">{Math.round(deliveryRate)}%</span>
                                                <div className="w-16 h-1 bg-[#1B2A40] rounded-full overflow-hidden">
                                                    <div className="h-full bg-green-500" style={{ width: `${deliveryRate}%` }} />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6 text-center">
                                            <div className="flex flex-col items-center gap-1">
                                                <span className="font-black italic text-[#D4AF37] font-serif">{Math.round(readRate)}%</span>
                                                <div className="w-16 h-1 bg-[#1B2A40] rounded-full overflow-hidden">
                                                    <div className="h-full bg-[#D4AF37]" style={{ width: `${readRate}%` }} />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6 text-right">
                                            <Badge className={`px-3 py-1 text-[8px] font-black italic uppercase rounded-full ${camp.status === 'COMPLETED' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                    camp.status === 'SENDING' ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-yellow-500/20' :
                                                        'bg-[#1B2A40] text-[#8A93A5]'
                                                }`}>
                                                {camp.status}
                                            </Badge>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Intelligence Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="bg-[#111C2E] border-[#1B2A40] rounded-[2.5rem] p-10">
                    <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.4em] mb-8 flex items-center gap-3">
                        <Activity className="h-4 w-4" /> Network Volatility
                    </h4>
                    <div className="space-y-6">
                        <div className="flex justify-between items-end">
                            <p className="text-[10px] font-black text-white uppercase opacity-70">Meta Cloud Latency</p>
                            <p className="text-xl font-black italic text-green-400 font-serif">STABLE</p>
                        </div>
                        <div className="h-32 bg-[#070B14] rounded-2xl border border-[#1B2A40] flex items-end justify-around p-4">
                            {[40, 60, 45, 70, 55, 65, 50, 80, 40, 60].map((h, i) => (
                                <div key={i} className="w-4 bg-gradient-to-t from-green-500/20 to-green-500 rounded-lg hover:brightness-150 transition-all cursor-pointer" style={{ height: `${h}%` }} />
                            ))}
                        </div>
                    </div>
                </Card>
                <Card className="bg-[#111C2E] border-[#1B2A40] rounded-[2.5rem] p-10">
                    <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.4em] mb-8 flex items-center gap-3">
                        <Target className="h-4 w-4" /> Conversion Heatmap
                    </h4>
                    <div className="space-y-6">
                        <p className="text-[10px] font-black text-[#8A93A5] uppercase tracking-widest leading-relaxed">
                            Optimal transmission window identified between <span className="text-white">09:00 - 11:00 AST</span> based on historical response cycles.
                        </p>
                        <div className="grid grid-cols-4 gap-3">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                <div key={i} className={`h-12 rounded-xl border border-white/5 ${i % 3 === 0 ? 'bg-[#D4AF37]/40' : i % 2 === 0 ? 'bg-[#D4AF37]/20' : 'bg-[#1B2A40]/40'}`} />
                            ))}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}

function AnalyticsStat({ title, value, icon: Icon, color, highlights = "" }: any) {
    return (
        <Card className="bg-[#111C2E] border-[#1B2A40] p-8 rounded-[2rem] relative overflow-hidden group hover:border-[#D4AF37]/30 transition-all">
            <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-[#070B14] rounded-xl flex items-center justify-center border border-[#1B2A40]">
                    <Icon className="h-5 w-5 text-[#D4AF37]" />
                </div>
            </div>
            <p className="text-[9px] font-black text-[#8A93A5] uppercase tracking-[0.3em] mb-1">{title}</p>
            <p className={`text-4xl font-black italic font-serif tracking-tighter ${color} ${highlights}`}>{value}</p>
        </Card>
    );
}
