'use client';

import React, { useState, useEffect } from 'react';
import {
    Plus,
    Search,
    MoreVertical,
    ExternalLink,
    Trash2,
    Play,
    History,
    Users,
    MessageSquare,
    ArrowRight,
    CheckCircle2,
    Shield,
    Phone,
    Layers,
    Clock,
    Zap,
    Image,
    Video,
    FileText,
    Check,
    Loader2,
    BarChart3,
    Upload,
    Pause
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { api } from '@/lib/api';
import { WhatsAppCampaign, WhatsAppAccount, WhatsAppTemplate } from '@/types/whatsapp';
import { toast } from 'sonner';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function WhatsAppCampaigns() {
    const router = useRouter();
    const [campaigns, setCampaigns] = useState<WhatsAppCampaign[]>([]);
    const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
    const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
    const [contactLists, setContactLists] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Wizard State
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [wizardStep, setWizardStep] = useState(1);
    const [wizardLoading, setWizardLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [campaignName, setCampaignName] = useState('');
    const [selectedListId, setSelectedListId] = useState('');
    const [selectedAccountIds, setSelectedAccountIds] = useState<number[]>([]);
    const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
    const [batchSettings, setBatchSettings] = useState({
        batchMode: 'INSTANT',
        qtyPerSecond: 1,
        headerImageUrl: '',
        headerVideoUrl: '',
        headerDocUrl: '',
        bodyParams: [] as string[]
    });

    useEffect(() => {
        fetchData();
        fetchAuxData();
    }, []);

    const fetchData = async (isSilent = false) => {
        if (!isSilent) setLoading(true);
        try {
            const [accs, camps, temps] = await Promise.all([
                api.get<WhatsAppAccount[]>('/whatsapp/accounts'),
                api.get<WhatsAppCampaign[]>('/whatsapp/campaigns'),
                api.get<WhatsAppTemplate[]>('/whatsapp/templates')
            ]);
            setAccounts(accs || []);
            setCampaigns(camps || []);
            setTemplates(temps || []);
        } catch (error) {
            console.error('Failed to load WhatsApp data', error);
        } finally {
            if (!isSilent) setLoading(false);
        }
    };

    const fetchAuxData = async () => {
        try {
            const lists = await api.get<any[]>('/laundry/lists');
            setContactLists(lists || []);
        } catch (error) {
            console.error('Failed to load aux data', error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Permanently decommission this campaign?')) return;
        try {
            await api.delete(`/whatsapp/campaigns/${id}`);
            toast.success('Campaign purged');
            fetchData(true);
        } catch (error) {
            toast.error('Deletion failed');
        }
    };

    const handleSend = async (id: number) => {
        try {
            await api.post(`/whatsapp/campaigns/${id}/send`, {});
            toast.success('Broadcast protocols initiated');
            fetchData(true);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Dispatch failed');
        }
    };

    const handleToggleStatus = async (id: number, action: 'PAUSE' | 'RESUME') => {
        try {
            await api.post(`/whatsapp/campaigns/${id}/toggle`, { action });
            toast.success(`Campaign ${action === 'PAUSE' ? 'paused' : 'resumed'} successfully`);
            fetchData(true);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Update failed');
        }
    };

    const handleNextStep = async () => {
        if (wizardStep === 1 && (!campaignName || !selectedListId)) return toast.error('Required fields missing');

        if (wizardStep === 2) {
            if (selectedAccountIds.length === 0) return toast.error('Select at least one account');
            setWizardLoading(true);
            try {
                const validTemplates = await api.get<WhatsAppTemplate[]>(`/whatsapp/templates/valid?accountIds=${selectedAccountIds.join(',')}`);
                setTemplates(validTemplates || []);
                if (validTemplates.length === 0) {
                    toast.warning('No blueprints verified across all chosen channels');
                }
                // Reset template selection if no longer valid
                if (selectedTemplateId && !validTemplates.find(t => t.id === selectedTemplateId)) {
                    setSelectedTemplateId(null);
                }
            } catch (error) {
                toast.error('Nexus validation protocols failed');
                return;
            } finally {
                setWizardLoading(false);
            }
        }

        if (wizardStep === 3 && !selectedTemplateId) return toast.error('Template selection required');

        if (wizardStep < 5) {
            setWizardStep(prev => prev + 1);
        } else {
            // FINISH
            setWizardLoading(true);
            try {
                const payload = {
                    name: campaignName,
                    listId: selectedListId,
                    senderAccountIds: selectedAccountIds,
                    templateId: selectedTemplateId,
                    batchSettings
                };
                await api.post('/whatsapp/campaigns', payload);
                toast.success('Campaign initialized in Nexus');
                setIsWizardOpen(false);
                fetchData(true);
            } catch (error) {
                toast.error('Formation failed');
            } finally {
                setWizardLoading(false);
            }
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'IMAGE' | 'VIDEO' | 'DOCUMENT') => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await api.post<any>('/storage/upload', formData);
            const url = res.url;

            if (type === 'IMAGE') setBatchSettings({ ...batchSettings, headerImageUrl: url });
            if (type === 'VIDEO') setBatchSettings({ ...batchSettings, headerVideoUrl: url });
            if (type === 'DOCUMENT') setBatchSettings({ ...batchSettings, headerDocUrl: url });

            toast.success(`${type} protocols established`);
        } catch (error) {
            toast.error('Transmission upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-10">
            {/* Action Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#090D16] p-10 rounded-[2.5rem] border border-[#1B2A40] shadow-2xl">
                <div>
                    <h3 className="text-3xl font-black italic text-white font-serif uppercase tracking-tight">Broadcast Archives</h3>
                    <p className="text-[#8A93A5] text-[10px] font-black uppercase tracking-[0.4em] mt-3 opacity-60">Complete history of transmission protocols and campaign data.</p>
                </div>
                <Button
                    onClick={() => {
                        setWizardStep(1);
                        setIsWizardOpen(true);
                    }}
                    className="bg-white/5 hover:bg-white/10 text-[#D4AF37] border-2 border-yellow-600/20 font-black italic rounded-2xl h-14 px-10 shadow-xl"
                >
                    <Plus className="h-5 w-5 mr-3" /> INITIALIZE CAMPAIGN
                </Button>
            </div>

            {/* Campaign Grid */}
            <div className="grid grid-cols-1 gap-6">
                {loading ? (
                    <div className="py-20 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-[#D4AF37]" /></div>
                ) : campaigns.length === 0 ? (
                    <Card className="bg-[#111C2E] border-dashed border-2 border-[#1B2A40] rounded-[2.5rem] p-20 text-center">
                        <History className="h-16 w-16 text-[#1B2A40] mx-auto mb-6" />
                        <h4 className="text-xl font-black italic text-[#8A93A5] uppercase tracking-widest">No Active Protocols</h4>
                        <p className="text-[10px] font-bold text-[#40495A] uppercase tracking-[0.3em] mt-2">Initialize your first transmission to see data here.</p>
                    </Card>
                ) : campaigns.map(camp => (
                    <Card key={camp.id} className="bg-[#111C2E] border-[#1B2A40] hover:border-[#D4AF37]/50 transition-all duration-500 rounded-[2rem] overflow-hidden group">
                        <CardContent className="p-8">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                                <div className="flex items-center gap-6 flex-1 min-w-0">
                                    <div className="h-16 w-16 bg-[#070B14] rounded-2xl flex items-center justify-center border border-[#1B2A40] shrink-0 group-hover:rotate-6 transition-transform">
                                        <MessageSquare className="h-8 w-8 text-[#D4AF37]" />
                                    </div>
                                    <div className="truncate">
                                        <div className="flex items-center gap-3 mb-1">
                                            <h4 className="text-2xl font-black italic text-white uppercase tracking-tight truncate font-serif">{camp.name}</h4>
                                            <Badge className={`px-3 py-1 text-[9px] font-black italic uppercase rounded-full border ${camp.status === 'COMPLETED' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                camp.status === 'SENDING' ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-yellow-500/20 animate-pulse' :
                                                    'bg-[#1B2A40] text-[#8A93A5] border-white/5'
                                                }`}>
                                                {camp.status}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-6 text-[#8A93A5] text-[10px] font-black uppercase tracking-widest opacity-60">
                                            <span className="flex items-center gap-2"><Users className="h-3 w-3" /> {camp.list?.name || 'External List'}</span>
                                            <span className="flex items-center gap-2"><Clock className="h-3 w-3" /> {new Date(camp.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-10">
                                    <div className="flex items-center gap-8 pr-8 border-r border-[#1B2A40]">
                                        <div className="text-center">
                                            <p className="text-[9px] font-black text-[#8A93A5] uppercase tracking-widest mb-1">Sent</p>
                                            <p className="text-xl font-black italic text-white font-serif">{camp.stats?.SENT || 0}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[9px] font-black text-[#8A93A5] uppercase tracking-widest mb-1">Delivered</p>
                                            <p className="text-xl font-black italic text-[#D4AF37] font-serif">{camp.stats?.DELIVERED || 0}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[9px] font-black text-red-500/60 uppercase tracking-widest mb-1">Failed</p>
                                            <p className="text-xl font-black italic text-red-500 font-serif">{camp.stats?.FAILED || 0}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {camp.status === 'DRAFT' && (
                                            <Button
                                                onClick={() => handleSend(camp.id)}
                                                className="bg-[#D4AF37] hover:bg-[#B8860B] text-[#070B14] font-black italic rounded-xl px-6 h-12 shadow-lg shadow-yellow-600/20"
                                            >
                                                <Play className="h-4 w-4 mr-2" /> LAUNCH
                                            </Button>
                                        )}
                                        {camp.status === 'SENDING' && (
                                            <Button
                                                onClick={() => handleToggleStatus(camp.id, 'PAUSE')}
                                                className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 font-black italic rounded-xl px-6 h-12"
                                            >
                                                <Pause className="h-4 w-4 mr-2" /> PAUSE
                                            </Button>
                                        )}
                                        {camp.status === 'PAUSED' && (
                                            <Button
                                                onClick={() => handleToggleStatus(camp.id, 'RESUME')}
                                                className="bg-green-500/10 hover:bg-green-500/20 text-green-500 border border-green-500/20 font-black italic rounded-xl px-6 h-12"
                                            >
                                                <Play className="h-4 w-4 mr-2" /> RESUME
                                            </Button>
                                        )}
                                        <Button
                                            variant="outline"
                                            onClick={() => router.push(`/dashboard/marketing/whatsapp/campaigns/${camp.id}`)}
                                            className="border-[#1B2A40] bg-white/5 text-white font-black italic rounded-xl px-6 h-12 hover:bg-white/10"
                                        >
                                            <BarChart3 className="h-4 w-4 mr-2" /> ANALYTICS
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDelete(camp.id)}
                                            className="h-12 w-12 text-red-500/40 hover:text-red-500 hover:bg-red-500/10 rounded-xl"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Wizard Dialog - Keeping it full for now but optimized */}
            <Dialog open={isWizardOpen} onOpenChange={setIsWizardOpen}>
                <DialogContent className="sm:max-w-[1000px] bg-[#0E1624] border-[#1B2A40] text-white p-0 overflow-hidden rounded-[3rem] shadow-[0_0_150px_rgba(0,0,0,0.9)]">
                    <DialogHeader className="p-10 bg-[#070B14] border-b border-[#1B2A40]">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-4">
                                {[1, 2, 3, 4, 5].map(step => (
                                    <div key={step} className={`h-1.5 w-12 rounded-full transition-all duration-500 ${wizardStep >= step ? 'bg-[#D4AF37]' : 'bg-[#1B2A40]'}`} />
                                ))}
                            </div>
                            <Badge className="bg-[#D4AF37] text-[#070B14] font-black italic px-4 py-1.5 rounded-full text-[9px]">STEP {wizardStep} OF 5</Badge>
                        </div>
                        <DialogTitle className="text-4xl font-black italic tracking-tighter text-white font-serif uppercase">
                            {wizardStep === 1 && "Identity & Targeting"}
                            {wizardStep === 2 && "Messenger Selection"}
                            {wizardStep === 3 && "Template Configuration"}
                            {wizardStep === 4 && "Media & Parameters"}
                            {wizardStep === 5 && "Dispatch Strategy"}
                        </DialogTitle>
                        <DialogDescription className="font-black text-[#8A93A5] text-[10px] uppercase tracking-[0.4em] mt-3 opacity-60">Nexus Launch Protocol Initialized</DialogDescription>
                    </DialogHeader>

                    <div className="p-10 min-h-[450px]">
                        {wizardStep === 1 && (
                            <div className="space-y-10 animate-in slide-in-from-right-10 duration-500">
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em] ml-2">Campaign Identifier</Label>
                                    <Input
                                        placeholder="Q1 RE-ENGAGEMENT"
                                        className="bg-[#070B14] border-[#1B2A40] h-16 px-8 text-xl font-black italic text-[#D4AF37] focus:ring-0 focus:border-[#D4AF37] rounded-3xl"
                                        value={campaignName}
                                        onChange={e => setCampaignName(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em] ml-2">Target Contact Matrix</Label>
                                    <div className="grid grid-cols-2 gap-4">
                                        {contactLists.map(list => (
                                            <div
                                                key={list.id}
                                                onClick={() => setSelectedListId(list.id.toString())}
                                                className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all ${selectedListId === list.id.toString() ? 'bg-yellow-500/5 border-[#D4AF37] shadow-lg shadow-yellow-600/10' : 'bg-[#070B14] border-[#1B2A40] hover:border-[#D4AF37]/40'}`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="font-black italic text-white uppercase tracking-tight">{list.name}</p>
                                                        <p className="text-[10px] font-bold text-[#8A93A5] uppercase tracking-widest mt-1">Matrix ID: {list.id}</p>
                                                    </div>
                                                    <Badge className="bg-[#1B2A40] text-white/50 font-black italic rounded-lg">LIST</Badge>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {wizardStep === 2 && (
                            <div className="space-y-8 animate-in slide-in-from-right-10 duration-500">
                                <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em] ml-2">Select Active Channels</Label>
                                <div className="grid grid-cols-2 gap-4">
                                    {accounts.map(acc => (
                                        <div
                                            key={acc.id}
                                            onClick={() => {
                                                if (selectedAccountIds.includes(acc.id)) {
                                                    setSelectedAccountIds(selectedAccountIds.filter(id => id !== acc.id));
                                                } else {
                                                    setSelectedAccountIds([...selectedAccountIds, acc.id]);
                                                }
                                            }}
                                            className={`p-6 rounded-[2rem] border-2 cursor-pointer transition-all ${selectedAccountIds.includes(acc.id) ? 'bg-yellow-500/5 border-[#D4AF37] shadow-lg shadow-yellow-600/10' : 'bg-[#070B14] border-[#1B2A40] opacity-50'}`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all ${selectedAccountIds.includes(acc.id) ? 'bg-[#D4AF37] text-[#070707]' : 'bg-[#111C2E] text-[#8A93A5]'}`}>
                                                    <Phone className="h-6 w-6" />
                                                </div>
                                                <div>
                                                    <p className="font-black italic uppercase tracking-tight text-white">{acc.displayName || acc.phoneNumber}</p>
                                                    <p className="text-[10px] font-mono text-[#8A93A5]">{acc.phoneNumber}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {wizardStep === 3 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-right-10 duration-500 h-full">
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em] ml-2">Available Blueprints</Label>
                                    <div className="space-y-3 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                                        {templates.map(temp => (
                                            <div
                                                key={temp.id}
                                                onClick={() => setSelectedTemplateId(temp.id)}
                                                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${selectedTemplateId === temp.id ? 'bg-yellow-500/5 border-[#D4AF37]' : 'bg-[#070B14] border-[#1B2A40]'}`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <p className="font-black italic text-white uppercase tracking-tighter text-sm">{temp.name}</p>
                                                    <Badge className="bg-[#111C2E] text-[#D4AF37] font-black italic rounded-lg text-[8px]">{temp.language}</Badge>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-[#070B14] rounded-[2.5rem] border border-[#1B2A40] p-6 overflow-hidden">
                                    <WhatsAppPreview template={templates.find(t => t.id === selectedTemplateId)} />
                                </div>
                            </div>
                        )}

                        {wizardStep === 4 && (
                            <div className="space-y-10 animate-in slide-in-from-right-10 duration-500 overflow-y-auto max-h-[450px] pr-4">
                                <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em]">DYNAMIC PARAMETERS & MEDIA</Label>
                                <div className="grid grid-cols-1 gap-8 bg-[#111C2E]/40 p-8 rounded-[2rem] border border-[#1B2A40]">
                                    <div className="space-y-4">
                                        <h5 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                                            <Layers className="h-3 w-3 text-[#D4AF37]" /> HEADER OVERRIDES
                                        </h5>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="space-y-3">
                                                <Label className="text-[8px] font-black text-[#8A93A5] uppercase tracking-widest">Image Upload (JPEG/PNG)</Label>
                                                <div className="relative group">
                                                    <Input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        id="img-upload"
                                                        onChange={(e) => handleFileUpload(e, 'IMAGE')}
                                                    />
                                                    <label htmlFor="img-upload" className="flex items-center justify-center h-12 bg-[#070B14] border border-[#1B2A40] rounded-xl cursor-pointer hover:border-[#D4AF37] transition-all group-hover:bg-[#D4AF37]/5">
                                                        <Image className="h-4 w-4 text-[#D4AF37] mr-2" />
                                                        <span className="text-[9px] font-black uppercase tracking-tighter">{batchSettings.headerImageUrl ? 'REPLACE IMAGE' : 'SELECT IMAGE'}</span>
                                                    </label>
                                                    {batchSettings.headerImageUrl && <p className="text-[8px] text-green-500 mt-1 truncate">{batchSettings.headerImageUrl}</p>}
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <Label className="text-[8px] font-black text-[#8A93A5] uppercase tracking-widest">Video Upload (MP4)</Label>
                                                <div className="relative group">
                                                    <Input
                                                        type="file"
                                                        accept="video/mp4"
                                                        className="hidden"
                                                        id="vid-upload"
                                                        onChange={(e) => handleFileUpload(e, 'VIDEO')}
                                                    />
                                                    <label htmlFor="vid-upload" className="flex items-center justify-center h-12 bg-[#070B14] border border-[#1B2A40] rounded-xl cursor-pointer hover:border-[#D4AF37] transition-all group-hover:bg-[#D4AF37]/5">
                                                        <Video className="h-4 w-4 text-[#D4AF37] mr-2" />
                                                        <span className="text-[9px] font-black uppercase tracking-tighter">{batchSettings.headerVideoUrl ? 'REPLACE VIDEO' : 'SELECT VIDEO'}</span>
                                                    </label>
                                                    {batchSettings.headerVideoUrl && <p className="text-[8px] text-green-500 mt-1 truncate">{batchSettings.headerVideoUrl}</p>}
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <Label className="text-[8px] font-black text-[#8A93A5] uppercase tracking-widest">Document (PDF)</Label>
                                                <div className="relative group">
                                                    <Input
                                                        type="file"
                                                        accept=".pdf"
                                                        className="hidden"
                                                        id="doc-upload"
                                                        onChange={(e) => handleFileUpload(e, 'DOCUMENT')}
                                                    />
                                                    <label htmlFor="doc-upload" className="flex items-center justify-center h-12 bg-[#070B14] border border-[#1B2A40] rounded-xl cursor-pointer hover:border-[#D4AF37] transition-all group-hover:bg-[#D4AF37]/5">
                                                        <FileText className="h-4 w-4 text-[#D4AF37] mr-2" />
                                                        <span className="text-[9px] font-black uppercase tracking-tighter">{batchSettings.headerDocUrl ? 'REPLACE DOCUMENT' : 'SELECT DOCUMENT'}</span>
                                                    </label>
                                                    {batchSettings.headerDocUrl && <p className="text-[8px] text-green-500 mt-1 truncate">{batchSettings.headerDocUrl}</p>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {wizardStep === 5 && (
                            <div className="space-y-8 animate-in slide-in-from-right-10 duration-500 text-center py-20">
                                <div className="h-24 w-24 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-8 relative">
                                    <div className="absolute inset-0 bg-yellow-500/20 rounded-full animate-ping" />
                                    <Shield className="h-12 w-12 text-[#D4AF37]" />
                                </div>
                                <h3 className="text-3xl font-black italic text-white uppercase tracking-tight font-serif">Awaiting Launch Command</h3>
                                <p className="text-[#8A93A5] text-[10px] font-bold uppercase tracking-[0.4em] max-w-sm mx-auto leading-loose">
                                    Strategic load distribution across <span className="text-[#D4AF37]">{selectedAccountIds.length}</span> channels ready for deployment.
                                </p>
                            </div>
                        )}
                    </div>

                    <DialogFooter className="bg-[#070B14] p-10 border-t border-[#1B2A40] gap-4">
                        <Button variant="ghost" className="font-black text-[#8A93A5] italic uppercase tracking-widest hover:text-white transition-colors" onClick={() => setIsWizardOpen(false)}>ABORT MISSION</Button>
                        <div className="flex gap-4">
                            {wizardStep > 1 && <Button variant="outline" className="border-[#1B2A40] text-[#E6EAF0] font-black italic rounded-2xl px-8 h-12" onClick={() => setWizardStep(prev => prev - 1)}>BACK</Button>}
                            <Button
                                onClick={handleNextStep}
                                disabled={wizardLoading}
                                className="bg-[#D4AF37] hover:bg-[#B8860B] text-[#070B14] font-black italic px-12 rounded-2xl h-12 shadow-lg shadow-yellow-600/20"
                            >
                                {wizardStep < 5 ? 'NEXT STAGE' : 'LAUNCH BROADCAST'} <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

// Preview Mockup Component
function WhatsAppPreview({ template }: { template: any }) {
    if (!template) return (
        <div className="flex flex-col items-center justify-center h-full text-[#8A93A5]/40 space-y-4">
            <MessageSquare className="h-12 w-12 opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em]">Select a template to preview</p>
        </div>
    );

    const header = template.components?.find((c: any) => c.type === 'HEADER');
    const body = template.components?.find((c: any) => c.type === 'BODY');
    const footer = template.components?.find((c: any) => c.type === 'FOOTER');
    const buttons = template.components?.find((c: any) => c.type === 'BUTTONS');

    return (
        <div className="relative w-full h-full bg-[#070B14] rounded-2xl overflow-hidden flex flex-col p-6 space-y-3">
            <div className="bg-[#1B2A40] rounded-2xl shadow-xl relative border border-white/5 max-w-[85%] overflow-hidden">
                {header && (
                    <div className="p-0 border-b border-white/5">
                        {header.format === 'IMAGE' && <div className="bg-[#090D16] aspect-video flex items-center justify-center text-[#D4AF37]"><Image className="h-8 w-8 opacity-20" /></div>}
                        {header.format === 'VIDEO' && <div className="bg-[#090D16] aspect-video flex items-center justify-center text-[#D4AF37]"><Video className="h-8 w-8 opacity-20" /></div>}
                        {header.format === 'DOCUMENT' && <div className="bg-[#090D16] aspect-video flex items-center justify-center text-[#D4AF37]"><FileText className="h-8 w-8 opacity-20" /></div>}
                        {header.text && <div className="p-4 font-black italic text-[#D4AF37] text-xs uppercase">{header.text}</div>}
                    </div>
                )}
                <div className="p-4">
                    <p className="text-[11px] text-white/90 leading-relaxed whitespace-pre-wrap font-medium">
                        {body?.text?.replace(/\{\{\d+\}\}/g, '•')}
                    </p>
                    {footer && <p className="text-[9px] text-[#8A93A5] mt-2 opacity-60">{footer.text}</p>}
                </div>
                <div className="absolute bottom-1 right-2 text-[8px] text-white/20 flex items-center gap-1">
                    Nexus Target <Check className="h-2 w-2" />
                </div>
            </div>

            {buttons?.buttons?.map((btn: any, idx: number) => (
                <div key={idx} className="bg-[#1B2A40]/80 rounded-xl p-3 border border-white/5 max-w-[85%] flex items-center justify-center gap-2 group cursor-default">
                    {btn.type === 'QUICK_REPLY' && <Zap className="h-3 w-3 text-[#D4AF37] opacity-60" />}
                    {btn.type === 'PHONE_NUMBER' && <Phone className="h-3 w-3 text-[#D4AF37] opacity-60" />}
                    {btn.type === 'URL' && <ExternalLink className="h-3 w-3 text-[#D4AF37] opacity-60" />}
                    <span className="text-[10px] font-black italic uppercase text-white tracking-wider">{btn.text}</span>
                </div>
            ))}
        </div>
    );
}

