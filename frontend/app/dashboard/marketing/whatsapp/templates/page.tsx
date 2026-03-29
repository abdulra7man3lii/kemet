'use client';

import React, { useState, useEffect } from 'react';
import {
    Layers,
    Search,
    CheckCircle2,
    MessageSquare,
    Smartphone,
    Languages,
    Tag,
    Eye,
    Check,
    Loader2
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { api } from '@/lib/api';
import { WhatsAppTemplate } from '@/types/whatsapp';

export default function WhatsAppTemplates() {
    const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplate | null>(null);

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        setLoading(true);
        try {
            const data = await api.get<WhatsAppTemplate[]>('/whatsapp/templates');
            setTemplates(data || []);
            if (data?.length > 0) setSelectedTemplate(data[0]);
        } catch (error) {
            console.error('Failed to load templates', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredTemplates = templates.filter(t =>
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#090D16] p-10 rounded-[2.5rem] border border-[#1B2A40] shadow-2xl">
                <div>
                    <h3 className="text-3xl font-black italic text-white flex items-center gap-4 font-serif uppercase tracking-tight"> Blueprint Repository</h3>
                    <p className="text-[#8A93A5] text-[10px] font-black uppercase tracking-[0.4em] mt-3 opacity-60">Synchronized Meta WhatsApp templates and interactive payloads.</p>
                </div>
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A93A5]" />
                    <Input
                        placeholder="FILTER BY NAME..."
                        className="bg-[#070B14] border-[#1B2A40] pl-12 h-14 text-[10px] font-black italic tracking-widest uppercase focus:border-[#D4AF37] rounded-2xl"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 min-h-[600px]">
                {/* List */}
                <Card className="bg-[#111C2E] border-[#1B2A40] rounded-[2.5rem] overflow-hidden shadow-2xl h-full">
                    <CardContent className="p-8 h-full flex flex-col">
                        <h4 className="text-[10px] font-black text-[#8A93A5] uppercase tracking-[0.3em] mb-8 px-2 flex items-center gap-3">
                            <Layers className="h-4 w-4 text-[#D4AF37]" /> Active Library
                        </h4>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                            {loading ? (
                                <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" /></div>
                            ) : filteredTemplates.length === 0 ? (
                                <p className="text-center py-20 text-[#8A93A5] text-[10px] font-black uppercase tracking-widest">No matching blueprints</p>
                            ) : filteredTemplates.map(t => (
                                <div
                                    key={t.id}
                                    onClick={() => setSelectedTemplate(t)}
                                    className={`p-6 rounded-3xl border-2 cursor-pointer transition-all duration-300 ${selectedTemplate?.id === t.id
                                        ? 'bg-yellow-500/10 border-[#D4AF37] shadow-lg shadow-yellow-600/10 scale-[1.02]'
                                        : 'bg-[#070B14] border-[#1B2A40] hover:border-[#D4AF37]/40'
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <Badge className="bg-[#1B2A40] text-[#D4AF37] font-black italic rounded-lg text-[8px] px-2">{t.category}</Badge>
                                        <Badge className="bg-green-500/10 text-green-500 border-none rounded-full"><CheckCircle2 className="h-3 w-3" /></Badge>
                                    </div>
                                    <h5 className="text-sm font-black italic text-white uppercase tracking-tighter truncate">{t.name}</h5>
                                    <div className="flex items-center gap-3 mt-4 text-[9px] font-black text-[#8A93A5] uppercase tracking-widest opacity-60">
                                        <span className="flex items-center gap-1.5"><Languages className="h-3 w-3" /> {t.language}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Preview */}
                <Card className="lg:col-span-2 bg-[#070B14] border-[#1B2A40] rounded-[2.5rem] overflow-hidden shadow-2xl relative">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-500/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                    <CardContent className="h-full flex flex-col lg:flex-row p-0">
                        {selectedTemplate ? (
                            <>
                                <div className="flex-1 p-12 space-y-10 border-r border-[#1B2A40]/50 relative z-10">
                                    <div className="space-y-4">
                                        <p className="text-[#D4AF37] text-[10px] font-black uppercase tracking-[0.5em] italic">Deep Analysis</p>
                                        <h3 className="text-4xl font-black italic text-white font-serif uppercase tracking-tighter">{selectedTemplate.name}</h3>
                                        <div className="flex flex-wrap gap-4 mt-8">
                                            <MetricSmall label="Category" value={selectedTemplate.category} />
                                            <MetricSmall label="Language" value={selectedTemplate.language} />
                                            <MetricSmall label="Status" value="VERIFIED" color="text-green-500" />
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <h5 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                                            <Tag className="h-4 w-4 text-[#D4AF37]" /> Data Breakdown
                                        </h5>
                                        <div className="space-y-4">
                                            {selectedTemplate.components.map((c: any, i: number) => (
                                                <div key={i} className="p-5 bg-[#111C2E] border border-[#1B2A40] rounded-2xl">
                                                    <p className="text-white text-[10px] font-black uppercase tracking-widest mb-1.5">{c.type}</p>
                                                    <p className="text-[#8A93A5] text-xs font-bold leading-relaxed">{c.text || '(Dynamic Payload)'}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="w-full lg:w-[450px] bg-[#111C2E]/40 p-12 flex items-center justify-center">
                                    <WhatsAppPreview template={selectedTemplate} />
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center p-20 text-center space-y-6">
                                <Smartphone className="h-20 w-20 text-[#1B2A40]" />
                                <p className="text-[10px] font-black text-[#8A93A5] uppercase tracking-[0.5em]">Blueprint Inspection Required</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function MetricSmall({ label, value, color = "text-white" }: any) {
    return (
        <div className="bg-[#111C2E] border border-[#1B2A40] px-5 py-3 rounded-2xl">
            <p className="text-[8px] font-black text-[#8A93A5] uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-[10px] font-black italic uppercase ${color}`}>{value}</p>
        </div>
    );
}

// Preview Mockup
function WhatsAppPreview({ template }: { template: any }) {
    const body = template.components?.find((c: any) => c.type === 'BODY');
    const footer = template.components?.find((c: any) => c.type === 'FOOTER');
    const buttons = template.components?.find((c: any) => c.type === 'BUTTONS');

    return (
        <div className="relative w-[300px] h-[550px] bg-[#070B14] rounded-[3rem] border-[8px] border-[#1B2A40] shadow-2xl overflow-hidden flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 bg-[url('https://w0.peakpx.com/wallpaper/325/471/HD-wallpaper-whatsapp-background-dark-pattern-whatsapp-pattern-black-background.jpg')] bg-repeat">
                <div className="bg-[#1B2A40] rounded-2xl p-4 shadow-xl border border-white/5 relative mb-6">
                    <p className="text-[11px] text-white/90 leading-relaxed font-medium">
                        {body?.text?.replace(/\{\{\d+\}\}/g, '•')}
                    </p>
                    {footer?.text && <p className="text-[9px] text-white/30 mt-2 font-bold uppercase">{footer.text}</p>}
                </div>

                {buttons?.buttons?.map((btn: any, i: number) => (
                    <div key={i} className="bg-white/5 backdrop-blur-md rounded-xl p-3 mb-2 border border-white/10 text-center text-[10px] font-black text-[#D4AF37] uppercase italic">
                        {btn.text}
                    </div>
                ))}
            </div>
        </div>
    );
}
