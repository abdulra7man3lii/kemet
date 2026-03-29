'use client';

import React, { useState, useEffect } from 'react';
import {
    Layers,
    UserCheck,
    BarChart3,
    Shield,
    Zap,
    MessageSquare,
    TrendingUp,
    Activity
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from '@/lib/api';
import { WhatsAppCampaign, WhatsAppAccount } from '@/types/whatsapp';

export default function WhatsAppOverview() {
    const [campaigns, setCampaigns] = useState<WhatsAppCampaign[]>([]);
    const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [accs, camps] = await Promise.all([
                api.get<WhatsAppAccount[]>('/whatsapp/accounts'),
                api.get<WhatsAppCampaign[]>('/whatsapp/campaigns')
            ]);
            setAccounts(accs || []);
            setCampaigns(camps || []);
        } catch (error) {
            console.error('Failed to load WhatsApp data', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
                <div className="h-20 w-20 border-4 border-[#D4AF37]/20 border-t-[#D4AF37] rounded-full animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-[#8A93A5] animate-pulse">Syncing Nexus Data...</p>
            </div>
        );
    }

    const totalDelivered = campaigns.reduce((acc, c) => acc + (c.stats?.DELIVERED || 0), 0);
    const totalSent = campaigns.reduce((acc, c) => acc + (c.stats?.SENT || 0), 0);
    const successRate = totalSent > 0 ? Math.round((totalDelivered / totalSent) * 100) : 0;

    return (
        <div className="space-y-10">
            {/* Top Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                    title="GLOBAL REACH"
                    value={campaigns.length}
                    icon={Layers}
                    trend="active protocols"
                    color="text-white"
                />
                <StatCard
                    title="MESSAGES DELIVERED"
                    value={totalDelivered.toLocaleString()}
                    icon={UserCheck}
                    trend="+12% from last cycle"
                    color="text-[#D4AF37]"
                />
                <StatCard
                    title="EFFICIENCY RATING"
                    value={`${successRate}%`}
                    icon={BarChart3}
                    trend="OPTIMAL"
                    color="text-green-500"
                />
                <StatCard
                    title="NETWORK HEALTH"
                    value={accounts.filter(a => a.isActive).length}
                    icon={Shield}
                    trend="ALL SYSTEMS GO"
                    color="text-yellow-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Protocol Summary */}
                <Card className="lg:col-span-2 bg-[#111C2E] border-[#1B2A40] rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <CardContent className="p-10 space-y-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-2xl font-black italic tracking-tighter text-white font-serif uppercase">Transmission Performance</h3>
                                <p className="text-[#8A93A5] text-[10px] font-black uppercase tracking-widest mt-1 opacity-60">Real-time aggregate data visualization</p>
                            </div>
                            <Activity className="h-6 w-6 text-[#D4AF37] animate-pulse" />
                        </div>

                        <div className="h-[300px] flex items-end justify-between gap-4 pt-10">
                            {campaigns.slice(0, 7).reverse().map((c, i) => {
                                const height = c.stats?.SENT ? Math.min(100, (c.stats.SENT / 100) * 100) : 10;
                                return (
                                    <div key={i} className="flex-1 group relative">
                                        <div
                                            className="w-full bg-gradient-to-t from-[#D4AF37]/20 to-[#D4AF37] rounded-t-xl transition-all duration-500 group-hover:brightness-125"
                                            style={{ height: `${height}%` }}
                                        >
                                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#070B14] border border-[#1B2A40] px-3 py-1 rounded text-[9px] font-black text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                                {c.stats?.SENT} MSGS
                                            </div>
                                        </div>
                                        <p className="mt-4 text-[8px] font-black text-[#8A93A5] uppercase text-center truncate">{c.name}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <div className="space-y-8">
                    <Card className="bg-gradient-to-br from-[#1B2A40] to-[#111C2E] border-[#1B2A40] rounded-[2.5rem] overflow-hidden shadow-2xl relative group">
                        <div className="absolute inset-0 bg-yellow-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <CardContent className="p-10 flex flex-col items-center text-center space-y-6 relative z-10">
                            <div className="h-20 w-20 bg-[#070B14] rounded-3xl flex items-center justify-center border border-[#1B2A40] shadow-2xl group-hover:rotate-6 transition-transform">
                                <Zap className="h-10 w-10 text-[#D4AF37]" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black italic text-white uppercase tracking-tight font-serif">Quick Dispatch</h3>
                                <p className="text-[10px] font-bold text-[#8A93A5] uppercase tracking-widest mt-2 leading-relaxed opacity-60">
                                    Initialize an immediate high-priority broadcast protocol.
                                </p>
                            </div>
                            <Button className="w-full bg-[#D4AF37] hover:bg-[#B8860B] text-[#070B14] font-black italic rounded-2xl h-14 shadow-xl">
                                NEW CAMPAIGN
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-[#111C2E] border-[#1B2A40] rounded-[2.5rem] overflow-hidden shadow-2xl">
                        <CardContent className="p-8">
                            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                                <TrendingUp className="h-4 w-4 text-[#D4AF37]" /> System Alerts
                            </h4>
                            <div className="space-y-4">
                                {accounts.filter(a => !a.isActive).length > 0 ? (
                                    <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl flex items-center gap-4">
                                        <div className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                                        <p className="text-[10px] font-black text-red-500 uppercase">Numbers Offline: {accounts.filter(a => !a.isActive).length}</p>
                                    </div>
                                ) : (
                                    <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-2xl flex items-center gap-4">
                                        <div className="h-2 w-2 rounded-full bg-green-500" />
                                        <p className="text-[10px] font-black text-green-500 uppercase">All Channels Operational</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, trend, color }: any) {
    return (
        <Card className="bg-[#111C2E] border-[#1B2A40] shadow-2xl group hover:border-[#D4AF37]/40 transition-all duration-500 rounded-[2rem] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#D4AF37]/0 group-hover:bg-[#D4AF37]/100 transition-all duration-500" />
            <div className="absolute top-4 right-4 h-24 w-24 bg-white/5 blur-[40px] rounded-full pointer-events-none" />
            <CardContent className="p-8 relative z-10">
                <div className="flex items-center justify-between mb-8">
                    <div className="h-14 w-14 bg-[#070B14] rounded-2xl flex items-center justify-center border border-[#1B2A40] group-hover:scale-110 transition-all duration-300 shadow-xl">
                        <Icon className="h-7 w-7 text-[#D4AF37]" />
                    </div>
                </div>
                <h4 className="text-[10px] font-black text-[#8A93A5] uppercase tracking-[0.4em] mb-2 opacity-80">{title}</h4>
                <div className="flex items-baseline gap-3">
                    <p className={`text-4xl font-black italic tracking-tighter ${color} font-serif`}>{value}</p>
                </div>
                <p className="text-[9px] font-black text-[#8A93A5] uppercase tracking-widest mt-4 opacity-40">{trend}</p>
            </CardContent>
        </Card>
    );
}
