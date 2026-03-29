'use client';

import React, { useState, useEffect } from 'react';
import {
    Phone,
    Plus,
    Zap,
    Layers,
    Trash2,
    CheckCircle2,
    Edit,
    Loader2,
    Shield,
    Smartphone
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
import { WhatsAppAccount } from '@/types/whatsapp';
import { toast } from 'sonner';

export default function WhatsAppAccounts() {
    const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
    const [loading, setLoading] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [testingId, setTestingId] = useState<number | null>(null);
    const [syncingId, setSyncingId] = useState<number | null>(null);

    const [newAccount, setNewAccount] = useState({
        phoneNumber: '',
        displayName: '',
        apiKey: '',
        phoneId: '',
        businessAccountId: ''
    });

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const data = await api.get<WhatsAppAccount[]>('/whatsapp/accounts');
            setAccounts(data || []);
        } catch (error) {
            console.error('Failed to load accounts', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!newAccount.phoneNumber || !newAccount.apiKey) return toast.error('Required fields missing');
        setSubmitting(true);
        try {
            await api.post('/whatsapp/accounts', newAccount);
            toast.success('Channel initialized successfully');
            setIsOpen(false);
            setNewAccount({ phoneNumber: '', displayName: '', apiKey: '', phoneId: '', businessAccountId: '' });
            fetchAccounts();
        } catch (error) {
            toast.error('Initialization failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleTest = async (id: number) => {
        setTestingId(id);
        try {
            await api.post(`/whatsapp/accounts/${id}/test`, {});
            toast.success('Meta connection verified');
        } catch (error) {
            toast.error('Connection failed');
        } finally {
            setTestingId(null);
        }
    };

    const handleSync = async (id: number) => {
        setSyncingId(id);
        try {
            const data: any = await api.post(`/whatsapp/accounts/${id}/sync`, {});
            toast.success(`Synced ${data.count} templates`);
        } catch (error) {
            toast.error('Sync failed');
        } finally {
            setSyncingId(null);
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!confirm(`Permanently decommission "${name}"?`)) return;
        try {
            await api.delete(`/whatsapp/accounts/${id}`);
            toast.success('Account removed');
            fetchAccounts();
        } catch (error) {
            toast.error('Deletion failed');
        }
    };

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-[#090D16] p-10 rounded-[2.5rem] border border-[#1B2A40] shadow-2xl backdrop-blur-md">
                <div>
                    <h3 className="text-3xl font-black italic text-white flex items-center gap-4 font-serif uppercase tracking-tight">
                        Registered Assets
                    </h3>
                    <p className="text-[#8A93A5] text-[10px] font-black uppercase tracking-[0.4em] mt-3 opacity-60">Manage multiple business phone lines and provider identities.</p>
                </div>
                <Button
                    onClick={() => setIsOpen(true)}
                    className="bg-white/5 hover:bg-white/10 text-[#D4AF37] border-2 border-yellow-600/20 font-black italic rounded-2xl h-14 px-10 shadow-xl"
                >
                    <Plus className="h-5 w-5 mr-3" /> REGISTER NEW NUMBER
                </Button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    <div className="col-span-full py-20 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-[#D4AF37]" /></div>
                ) : accounts.length === 0 ? (
                    <div className="col-span-full py-24 text-center border-2 border-dashed border-[#1B2A40] rounded-[2.5rem] bg-[#090D16]">
                        <Smartphone className="h-16 w-16 text-[#1B2A40] mx-auto mb-6" />
                        <p className="text-[#8A93A5] font-black italic uppercase tracking-[0.3em] text-xs">No active assets registered</p>
                    </div>
                ) : accounts.map(acc => (
                    <Card key={acc.id} className="bg-[#111C2E] border-[#1B2A40] shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden group rounded-[2rem] hover:border-[#D4AF37]/50 transition-all duration-500">
                        <div className="p-10">
                            <div className="flex items-center justify-between mb-10">
                                <div className="h-20 w-20 bg-[#070B14] rounded-3xl flex items-center justify-center border border-[#1B2A40] shadow-inner group-hover:rotate-6 transition-transform">
                                    <Phone className="h-10 w-10 text-[#D4AF37]" />
                                </div>
                                <Badge className={acc.isActive ? 'bg-green-500/10 text-green-500 border-green-500/20 px-5 py-2 font-black italic rounded-full text-[10px] border tracking-widest' : 'bg-red-500/10 text-red-500 border-red-500/20 px-5 py-2 font-black italic rounded-full text-[10px] border tracking-widest'}>
                                    {acc.isActive ? 'ONLINE' : 'DECOUPLED'}
                                </Badge>
                            </div>
                            <h4 className="text-2xl font-black italic text-white mb-2 uppercase tracking-tighter font-serif">{acc.displayName || 'Unnamed Line'}</h4>
                            <p className="text-[#8A93A5] font-mono text-sm tracking-wider opacity-60">{acc.phoneNumber}</p>

                            <div className="mt-10 grid grid-cols-2 gap-3">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleTest(acc.id)}
                                    disabled={testingId === acc.id}
                                    className="border-white/5 bg-[#070B14] text-[10px] font-black italic uppercase tracking-widest text-[#D4AF37] h-12 rounded-xl hover:bg-yellow-600/10"
                                >
                                    {testingId === acc.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                                    Test Meta
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleSync(acc.id)}
                                    disabled={syncingId === acc.id}
                                    className="border-white/5 bg-[#070B14] text-[10px] font-black italic uppercase tracking-widest text-[#D4AF37] h-12 rounded-xl hover:bg-yellow-600/10"
                                >
                                    {syncingId === acc.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Layers className="h-4 w-4 mr-2" />}
                                    Sync Lib
                                </Button>
                            </div>

                            <div className="mt-10 pt-10 border-t border-[#1B2A40] flex items-center justify-between">
                                <div className="flex gap-3">
                                    <Button variant="ghost" size="icon" className="h-12 w-12 text-[#8A93A5] hover:bg-white/5 hover:text-white rounded-xl"><Edit className="h-5 w-5" /></Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(acc.id, acc.displayName || acc.phoneNumber)} className="h-12 w-12 text-red-500/40 hover:bg-red-500/5 hover:text-red-500 rounded-xl"><Trash2 className="h-5 w-5" /></Button>
                                </div>
                                <div className="flex items-center gap-2.5 text-[9px] font-black text-green-500/70 italic bg-green-500/5 px-4 py-2 rounded-xl border border-green-500/10 tracking-[0.1em]">
                                    <Shield className="h-3.5 w-3.5" /> META VERIFIED
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Dialog */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-[600px] bg-[#0E1624] border-[#1B2A40] text-white p-0 rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)]">
                    <DialogHeader className="p-10 bg-[#070B14] border-b border-[#1B2A40]">
                        <DialogTitle className="text-3xl font-black italic tracking-tighter text-[#D4AF37] font-serif uppercase">Link New Gateway</DialogTitle>
                        <DialogDescription className="font-black text-[#8A93A5] text-[10px] uppercase tracking-[0.4em] mt-3 opacity-60">Authorize Meta Cloud API Integration</DialogDescription>
                    </DialogHeader>
                    <div className="p-10 space-y-8">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em]">Channel Name</Label>
                                <Input
                                    placeholder="Sales Div"
                                    className="bg-[#070B14] border-[#1B2A40] h-14 px-5 text-sm font-black italic focus:border-[#D4AF37] rounded-xl"
                                    value={newAccount.displayName}
                                    onChange={e => setNewAccount({ ...newAccount, displayName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em]">Phone Number</Label>
                                <Input
                                    placeholder="+97150..."
                                    className="bg-[#070B14] border-[#1B2A40] h-14 px-5 font-mono text-sm focus:border-[#D4AF37] rounded-xl text-yellow-500"
                                    value={newAccount.phoneNumber}
                                    onChange={e => setNewAccount({ ...newAccount, phoneNumber: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em]">Meta Access Token</Label>
                            <Input
                                type="password"
                                placeholder="EAAK..."
                                className="bg-[#070B14] border-[#1B2A40] h-14 px-5 font-mono text-[10px] focus:border-[#D4AF37] rounded-xl"
                                value={newAccount.apiKey}
                                onChange={e => setNewAccount({ ...newAccount, apiKey: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em]">Phone ID</Label>
                                <Input
                                    placeholder="123456"
                                    className="bg-[#070B14] border-[#1B2A40] h-14 px-5 font-mono text-[10px] focus:border-[#D4AF37] rounded-xl"
                                    value={newAccount.phoneId}
                                    onChange={e => setNewAccount({ ...newAccount, phoneId: e.target.value })}
                                />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase text-[#8A93A5] tracking-[0.3em]">WABA ID</Label>
                                <Input
                                    placeholder="789012"
                                    className="bg-[#070B14] border-[#1B2A40] h-14 px-5 font-mono text-[10px] focus:border-[#D4AF37] rounded-xl"
                                    value={newAccount.businessAccountId}
                                    onChange={e => setNewAccount({ ...newAccount, businessAccountId: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter className="bg-[#070B14] p-10 border-t border-[#1B2A40] gap-4">
                        <Button variant="ghost" className="font-black text-[#8A93A5] italic uppercase tracking-widest" onClick={() => setIsOpen(false)}>DEFER</Button>
                        <Button
                            className="bg-[#D4AF37] hover:bg-[#B8860B] text-[#070B14] font-black italic px-8 h-14 rounded-2xl shadow-xl shadow-yellow-600/20"
                            onClick={handleAdd}
                            disabled={submitting}
                        >
                            {submitting ? 'VALIDATING...' : 'ESTABLISH LINK'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
