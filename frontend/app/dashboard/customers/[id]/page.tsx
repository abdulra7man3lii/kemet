'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Customer, Interaction } from '@/types';
import { api } from '@/lib/api';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ChevronLeft, Edit, Save, Trash2, X, Phone, Mail, Calendar, MessageSquare, Clock, Users, User as UserIcon, Lock, Megaphone, MessageCircle, Sparkles, Send, Trophy, XCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { AddInteractionDialog } from '@/components/add-interaction-dialog';
import { AssignHandlerDialog } from '@/components/assign-handler-dialog';
import { InternalNotes } from '@/components/internal-notes';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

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
    purple: { textColor: 'text-purple-400', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/20', activeBg: 'bg-purple-600' },
    blue: { textColor: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/20', activeBg: 'bg-blue-600' },
    cyan: { textColor: 'text-cyan-400', bgColor: 'bg-cyan-500/10', borderColor: 'border-cyan-500/20', activeBg: 'bg-cyan-600' },
    yellow: { textColor: 'text-yellow-400', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/20', activeBg: 'bg-[#D4AF37]' },
    green: { textColor: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/20', activeBg: 'bg-green-600' },
    red: { textColor: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/20', activeBg: 'bg-red-600' },
    orange: { textColor: 'text-orange-400', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/20', activeBg: 'bg-orange-600' },
    pink: { textColor: 'text-pink-400', bgColor: 'bg-pink-500/10', borderColor: 'border-pink-500/20', activeBg: 'bg-pink-600' },
    slate: { textColor: 'text-slate-400', bgColor: 'bg-slate-500/10', borderColor: 'border-slate-500/20', activeBg: 'bg-slate-600' },
};

const LeadEngagementMeter = ({ interactions }: { interactions: any[] }) => {
    const interactionCount = interactions.length;
    const lastInteraction = interactions[0];
    const daysSinceLast = lastInteraction ? Math.floor((Date.now() - new Date(lastInteraction.date).getTime()) / (1000 * 3600 * 24)) : 99;

    let score = 0;
    if (interactionCount > 5) score += 40;
    else score += interactionCount * 8;

    if (daysSinceLast < 2) score += 60;
    else if (daysSinceLast < 5) score += 30;
    else if (daysSinceLast < 10) score += 10;

    const finalScore = Math.min(100, score);

    return (
        <Card className="bg-[#111C2E] border-[#1B2A40]">
            <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-[#8A93A5]">
                    Lead Engagement
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-2">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl font-bold text-[#D4AF37]">{finalScore}%</span>
                    <span className="text-[10px] text-[#8A93A5] font-medium uppercase tracking-tighter">Engagement Score</span>
                </div>
                <div className="w-full bg-[#070B14] h-1.5 rounded-full overflow-hidden border border-[#1B2A40]">
                    <div
                        className="h-full bg-[#D4AF37] transition-all duration-1000"
                        style={{ width: `${finalScore}%` }}
                    />
                </div>
            </CardContent>
        </Card>
    );
};

const NextStepsRecommendations = ({ customer, interactions }: { customer: Customer, interactions: any[] }) => {
    const lastInteraction = interactions[0];
    const daysSinceLast = lastInteraction ? Math.floor((Date.now() - new Date(lastInteraction.date).getTime()) / (1000 * 3600 * 24)) : 99;
    const interactionCount = interactions.length;

    let recommendations = [];
    if (daysSinceLast > 3) {
        recommendations.push({ title: "Follow Up", desc: "No activity for 3+ days. Consider a quick check-in." });
    }
    if (customer.status === 'NEW' && interactionCount === 0) {
        recommendations.push({ title: "First Contact", desc: "Assigned lead is new. Initiate first outreach." });
    }
    if (customer.status === 'PROPOSAL' && daysSinceLast > 1) {
        recommendations.push({ title: "Proposal Update", desc: "Follow up on the sent proposal for feedback." });
    }

    if (recommendations.length === 0) {
        recommendations.push({ title: "On Track", desc: "Lead is actively engaged." });
    }

    return (
        <Card className="bg-[#111C2E] border-[#1B2A40]">
            <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-[#8A93A5]">
                    Recommended Actions
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 space-y-2">
                {recommendations.slice(0, 2).map((rec, i) => (
                    <div key={i} className="bg-[#070B14]/50 border border-[#1B2A40] p-2 rounded">
                        <div className="text-[11px] font-bold text-[#D4AF37]">{rec.title}</div>
                        <div className="text-[10px] text-[#8A93A5] leading-tight">{rec.desc}</div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
};

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { user } = useAuth();
    const resolvedParams = use(params);
    const id = resolvedParams.id;

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [interactions, setInteractions] = useState<Interaction[]>([]);
    const [stages, setStages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Partial<Customer>>({});

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [customerData, interactionsData, stagesData] = await Promise.all([
                api.get<Customer>(`/customers/${id}`),
                api.get<Interaction[]>(`/interactions/customer/${id}`),
                api.get<any[]>('/pipeline/stages'),
            ]);
            setCustomer(customerData);
            setFormData(customerData);
            setInteractions(interactionsData);
            setStages(stagesData);
        } catch (err: any) {
            setError(err.message || 'Failed to load customer data');
        } finally {
            setLoading(false);
        }
    };

    const fetchInteractions = async () => {
        try {
            const data = await api.get<Interaction[]>(`/interactions/customer/${id}`);
            setInteractions(data);
        } catch (err) {
            console.error('Failed to refresh interactions');
        }
    };

    const handleUpdate = async () => {
        try {
            const updated = await api.put<Customer>(`/customers/${id}`, formData);
            setCustomer(updated);
            setIsEditing(false);
            toast.success('Customer updated successfully');
        } catch (err: any) { }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this customer?')) return;
        try {
            await api.delete(`/customers/${id}`);
            toast.success('Customer deleted');
            router.push('/dashboard/customers');
        } catch (err: any) { }
    };

    const handleStatusUpdate = async (newStatus: string) => {
        if (!customer || customer.status === newStatus) return;

        // Optimistic update
        const previousStatus = customer.status;
        setCustomer({ ...customer, status: newStatus as any });

        try {
            await api.patch(`/customers/${id}/status`, { status: newStatus });
            const stageName = stages.find(s => s.name === newStatus)?.name || newStatus;
            toast.success(`Status updated to ${stageName}`);
        } catch (err: any) {
            setCustomer({ ...customer, status: previousStatus });
            toast.error('Failed to update status');
        }
    };

    const getStageConfig = (stage: any) => {
        const ui = STAGE_UI_CONFIG[stage.name] || STAGE_UI_CONFIG.DEFAULT;
        const colors = COLOR_MAP[stage.color || 'blue'];
        return {
            key: stage.name,
            label: stage.name,
            icon: ui.icon,
            ...colors
        };
    };

    const handleDeleteInteraction = async (intId: number) => {
        if (!confirm('Delete this interaction?')) return;
        try {
            await api.delete(`/interactions/${intId}`);
            toast.success('Interaction deleted');
            fetchInteractions();
        } catch (err: any) { }
    };

    const handleUnassign = async (userId: number) => {
        if (!confirm('Remove this team member from this customer?')) return;
        try {
            await api.post(`/customers/${id}/unassign`, { userId });
            toast.success('Member removed');
            fetchData();
        } catch (err: any) { }
    };

    const getInteractionIcon = (type: string) => {
        switch (type) {
            case 'CALL': return <Phone className="h-4 w-4 text-blue-400" />;
            case 'EMAIL': return <Mail className="h-4 w-4 text-orange-400" />;
            case 'MEETING': return <Calendar className="h-4 w-4 text-[#1FBF75]" />;
            default: return <MessageSquare className="h-4 w-4 text-[#8A93A5]" />;
        }
    };

    const getSourceInfo = (source?: string) => {
        if (!source) return null;
        if (source.startsWith('Campaign:')) return { icon: Megaphone, label: 'Campaign', className: 'text-blue-400 bg-blue-500/10 border-blue-500/20' };
        if (source.startsWith('WhatsApp:')) return { icon: MessageCircle, label: 'WhatsApp', className: 'text-[#1FBF75] bg-[#1FBF75]/10 border-[#1FBF75]/20' };
        if (source.startsWith('User:')) return { icon: UserIcon, label: 'Manual', className: 'text-[#D4AF37] bg-[#D4AF37]/10 border-[#D4AF37]/20' };
        return { icon: UserIcon, label: source, className: 'text-[#8A93A5] bg-[#111C2E] border-[#1B2A40]' };
    };

    if (loading) return <div className="p-16 text-center text-[#8A93A5] italic"><div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#D4AF37] mb-4 shadow-[0_0_15px_rgba(212,175,55,0.3)]"></div><p className="tracking-widest uppercase text-xs font-black">Syncing...</p></div>;
    if (error) return <Card className="bg-[#111C2E] border-[#1B2A40] p-8 text-center text-red-400">{error}</Card>;
    if (!customer) return <Card className="bg-[#111C2E] border-[#1B2A40] p-8 text-center text-[#8A93A5]">Entity not found</Card>;

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-12 px-4">
            <div className="flex justify-between items-center">
                <Button variant="ghost" size="sm" asChild className="text-[#8A93A5] hover:text-[#D4AF37] bg-white/5 hover:bg-white/10">
                    <Link href="/dashboard/customers">
                        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Leads
                    </Link>
                </Button>

                <div className="flex space-x-2">
                    {!isEditing ? (
                        <>
                            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} className="border-[#D4AF37]/20 text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-all">
                                <Edit className="h-4 w-4 mr-2" /> Edit Details
                            </Button>
                            {(user?.role === 'SUPER_ADMIN' || user?.role === 'ORG_ADMIN') && (
                                <Button variant="destructive" size="sm" onClick={handleDelete} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border-red-500/20 transition-all">
                                    <Trash2 className="h-4 w-4 mr-2" /> Delete Lead
                                </Button>
                            )}
                        </>
                    ) : (
                        <>
                            <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} className="text-[#8A93A5] hover:text-white">
                                <X className="h-4 w-4 mr-2" /> Cancel
                            </Button>
                            <Button variant="default" size="sm" onClick={handleUpdate} className="bg-[#D4AF37] hover:bg-yellow-600 text-[#070B14] font-bold">
                                <Save className="h-4 w-4 mr-2" /> Save Changes
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Pipeline Progression Bar */}
            {!isEditing && (
                <div className="bg-[#111C2E] rounded-xl border border-[#1B2A40] p-4 overflow-x-auto custom-scrollbar">
                    <div className="flex items-center justify-between min-w-[600px] md:min-w-0">
                        {stages.map((stageItem: any, i: number) => {
                            const stage = getStageConfig(stageItem);
                            const currentIdx = stages.findIndex((s: any) => s.name === customer.status);
                            const isActive = stage.key === customer.status;
                            const isPast = i < currentIdx && customer.status !== 'LOST';
                            const isLost = customer.status === 'LOST' && stage.key === 'LOST';
                            const Icon = stage.icon;

                            return (
                                <div key={stage.key} className="flex items-center flex-1 last:flex-none">
                                    <button
                                        onClick={() => handleStatusUpdate(stage.key)}
                                        disabled={isActive || isLost}
                                        className={`flex flex-col items-center group transition-all outline-none disabled:cursor-default ${isActive || isLost ? 'scale-110' : 'hover:scale-105'} `}
                                    >
                                        <div className={`h-10 w-10 rounded-full flex items-center justify-center border-2 transition-all ${isActive || isLost ? `${stage.activeBg} border-transparent text-[#070B14]` :
                                            isPast ? 'bg-green-500/10 border-green-500/30 text-green-500' :
                                                'bg-[#070B14] border-[#1B2A40] text-[#8A93A5]'
                                            }`}>
                                            {isPast ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                                        </div>
                                        <span className={`text-[10px] font-black mt-1.5 uppercase tracking-wide whitespace-nowrap ${isActive || isLost ? stage.textColor : isPast ? 'text-[#1FBF75]' : 'text-[#8A93A5] group-hover:text-[#E6EAF0]'
                                            }`}>{stage.label}</span>
                                    </button>
                                    {i < stages.length - 1 && (
                                        <div className={`flex-1 h-0.5 mx-2 rounded-full ${isPast ? 'bg-green-500/30' : 'bg-[#1B2A40]'}`} />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 space-y-6">
                    <Card className="bg-[#111C2E] border-[#1B2A40]">
                        <CardHeader className="pb-4">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                        <CardTitle className="text-2xl font-bold tracking-tight text-[#E6EAF0]">
                                            {isEditing ? (
                                                <Input
                                                    value={formData.name || ''}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0] text-xl font-bold"
                                                    placeholder="Full Name"
                                                />
                                            ) : customer.name}
                                        </CardTitle>
                                        {!isEditing && (() => {
                                            const stageItem = stages.find((s: any) => s.name === customer.status);
                                            if (!stageItem) return <Badge variant="outline">{customer.status}</Badge>;
                                            const stage = getStageConfig(stageItem);
                                            const Icon = stage.icon;
                                            return (
                                                <Badge className={`px-3 py-1 font-black uppercase tracking-widest text-[10px] ${stage.bgColor} ${stage.textColor} hover:${stage.bgColor} border ${stage.borderColor}`}>
                                                    <Icon className="h-3 w-3 mr-1" /> {stage.label}
                                                </Badge>
                                            );
                                        })()}
                                    </div>
                                    <CardDescription className="text-[#8A93A5] font-medium text-xs">
                                        {isEditing ? 'Update lead information below.' : customer.company || 'Private Lead'}
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            {/* Client Details Section */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold uppercase tracking-wider text-yellow-600 border-b border-yellow-600/20 pb-2">Client Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5]">Email Address</Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.email || ''}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0]"
                                            />
                                        ) : (
                                            <div className="flex items-center text-[#E6EAF0] bg-white/5 p-2 rounded-lg border border-[#1B2A40]/50">
                                                <Mail className="h-4 w-4 text-[#D4AF37] mr-3" />
                                                <span className="font-bold text-sm truncate">{customer.email || 'N/A'}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5]">Phone Number</Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.phone || ''}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0]"
                                            />
                                        ) : (
                                            <div className="flex items-center text-[#E6EAF0] bg-white/5 p-2 rounded-lg border border-[#1B2A40]/50">
                                                <Phone className="h-4 w-4 text-[#D4AF37] mr-3" />
                                                <span className="font-bold text-sm">{customer.phone || 'N/A'}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5]">Language</Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.language || ''}
                                                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                                                className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0]"
                                            />
                                        ) : (
                                            <div className="flex items-center text-[#E6EAF0] bg-white/5 p-2 rounded-lg border border-[#1B2A40]/50">
                                                <MessageCircle className="h-4 w-4 text-[#D4AF37] mr-3" />
                                                <span className="font-bold text-sm">{customer.language || 'Not specified'}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Lead Details Section */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold uppercase tracking-wider text-yellow-600 border-b border-yellow-600/20 pb-2">Lead Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5]">Project Name</Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.projectName || ''}
                                                onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                                                className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0]"
                                            />
                                        ) : (
                                            <div className="bg-white/5 p-3 rounded-lg border border-[#1B2A40]/50">
                                                <span className="text-[#8A93A5] text-[10px] font-bold block mb-1">PROJECT</span>
                                                <span className="font-bold text-sm text-[#E6EAF0]">{customer.projectName || '—'}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5]">Community</Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.community || ''}
                                                onChange={(e) => setFormData({ ...formData, community: e.target.value })}
                                                className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0]"
                                            />
                                        ) : (
                                            <div className="bg-white/5 p-3 rounded-lg border border-[#1B2A40]/50">
                                                <span className="text-[#8A93A5] text-[10px] font-bold block mb-1">COMMUNITY</span>
                                                <span className="font-bold text-sm text-[#E6EAF0]">{customer.community || '—'}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5]">Budget</Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.budget || ''}
                                                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                                className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0]"
                                            />
                                        ) : (
                                            <div className="bg-[#D4AF37]/10 p-3 rounded-lg border border-[#D4AF37]/20">
                                                <span className="text-[#D4AF37] text-[10px] font-black block mb-1">BUDGET</span>
                                                <span className="font-extrabold text-sm text-[#D4AF37]">{customer.budget || '—'}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5]">Type of Listing</Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.typeOfListing || ''}
                                                onChange={(e) => setFormData({ ...formData, typeOfListing: e.target.value })}
                                                className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0]"
                                            />
                                        ) : (
                                            <div className="bg-white/5 p-3 rounded-lg border border-[#1B2A40]/50">
                                                <span className="text-[#8A93A5] text-[10px] font-bold block mb-1">LISTING TYPE</span>
                                                <span className="font-bold text-sm text-[#E6EAF0]">{customer.typeOfListing || '—'}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5]">Company</Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.company || ''}
                                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                                className="bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-[#E6EAF0]"
                                            />
                                        ) : (
                                            <div className="bg-white/5 p-3 rounded-lg border border-[#1B2A40]/50">
                                                <span className="text-[#8A93A5] text-[10px] font-bold block mb-1">COMPANY</span>
                                                <span className="font-bold text-sm text-[#E6EAF0]">{customer.company || 'Private Lead'}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Tabs defaultValue="timeline" className="w-full space-y-6">
                        <div className="sticky top-[64px] z-20 py-2 bg-[#070B14]/80 backdrop-blur-md border-b border-[#1B2A40] px-2">
                            <TabsList className="bg-[#111C2E] border border-[#1B2A40] rounded-lg">
                                <TabsTrigger value="timeline" className="data-[state=active]:bg-[#D4AF37] data-[state=active]:text-[#070B14] text-[#8A93A5] font-bold px-6 py-2 rounded-md transition-all text-xs uppercase tracking-tight">
                                    <Clock className="h-4 w-4 mr-2" /> Timeline
                                </TabsTrigger>
                                <TabsTrigger value="internal" className="data-[state=active]:bg-[#D4AF37] data-[state=active]:text-[#070B14] text-[#8A93A5] font-bold px-6 py-2 rounded-md transition-all text-xs uppercase tracking-tight">
                                    <Lock className="h-4 w-4 mr-2" /> Team Notes
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        <TabsContent value="timeline" className="mt-4 space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-[#E6EAF0] uppercase tracking-tight">Activity Log</h3>
                                <AddInteractionDialog
                                    customerId={parseInt(id)}
                                    onSuccess={fetchInteractions}
                                />
                            </div>

                            {interactions.length === 0 ? (
                                <Card className="bg-[#111C2E]/30 border-dashed border-[#1B2A40]">
                                    <CardContent className="py-12 text-center text-[#8A93A5]">
                                        <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-20" />
                                        <p className="text-sm">No activity recorded for this lead.</p>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="space-y-4">
                                    {interactions.map((interaction) => (
                                        <Card key={interaction.id} className="bg-[#111C2E] border-[#1B2A40]">
                                            <CardContent className="p-4">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-8 w-8 rounded bg-[#070B14] border border-[#1B2A40] flex items-center justify-center">
                                                            {getInteractionIcon(interaction.type)}
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider">{interaction.type}</span>
                                                                <span className="text-[10px] text-[#8A93A5] font-medium">• {format(new Date(interaction.date), 'PP')}</span>
                                                            </div>
                                                            {interaction.user && (
                                                                <div className="text-[9px] text-[#8A93A5]">
                                                                    By <span className="text-[#D4AF37]/80">{interaction.user.name || interaction.user.email}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7 text-[#8A93A5] hover:text-red-500"
                                                        onClick={() => handleDeleteInteraction(interaction.id)}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                                <div className="mt-2 text-[#E6EAF0] text-sm whitespace-pre-wrap leading-relaxed">
                                                    {interaction.notes || 'No details provided.'}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="internal" className="mt-6">
                            <InternalNotes customerId={parseInt(id)} />
                        </TabsContent>
                    </Tabs>
                </div>

                <div className="space-y-4">
                    <LeadEngagementMeter interactions={interactions} />
                    <NextStepsRecommendations customer={customer} interactions={interactions} />

                    <Card className="bg-[#111C2E] border-[#1B2A40]">
                        <CardHeader className="pb-3 border-b border-[#1B2A40]/50">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-[#8A93A5] flex items-center">
                                    <Users className="h-3 w-3 mr-2" /> Team Members
                                </CardTitle>
                                <AssignHandlerDialog
                                    customerId={parseInt(id)}
                                    existingHandlerIds={customer.handlers?.map(h => h.id) || []}
                                    onSuccess={fetchData}
                                />
                            </div>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4">
                            {customer.handlers && customer.handlers.length > 0 ? (
                                <div className="space-y-4">
                                    {customer.handlers.map((member) => (
                                        <div key={member.id} className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                                            <div className="flex items-center space-x-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarFallback className="bg-[#070B14] text-[#D4AF37] font-bold text-[10px]">
                                                        {(member.name?.[0] || member.email[0]).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-[#E6EAF0]">{member.name || 'Agent'}</span>
                                                    <span className="text-[9px] text-[#8A93A5]">{member.email}</span>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-[#8A93A5] hover:bg-red-500/10 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => handleUnassign(member.id)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-6 text-center border border-dashed border-[#1B2A40] rounded-lg">
                                    <p className="text-[10px] text-[#8A93A5] font-bold uppercase">Unassigned</p>
                                </div>
                            )}

                            <Separator className="my-4 bg-[#1B2A40]/50" />

                            <div className="space-y-4">
                                <div>
                                    <Label className="text-[9px] font-bold uppercase tracking-wider text-[#8A93A5]">Created By</Label>
                                    <div className="flex items-center mt-2">
                                        <span className="text-[11px] font-bold text-[#E6EAF0]">{customer.createdBy?.name || customer.createdBy?.email || 'System'}</span>
                                        <span className="mx-2 text-[#8A93A5]">•</span>
                                        <span className="text-[10px] text-[#8A93A5]">{format(new Date(customer.createdAt), 'PP')}</span>
                                    </div>
                                </div>

                                {customer.source && (
                                    <div>
                                        <Label className="text-[9px] font-bold uppercase tracking-wider text-[#8A93A5]">Source</Label>
                                        <div className="mt-2 text-[11px] font-bold text-[#E6EAF0] bg-white/5 p-2 rounded border border-[#1B2A40] break-all">
                                            {customer.source}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <Label className="text-[9px] font-bold uppercase tracking-wider text-[#8A93A5]">Engagement Stats</Label>
                                    <div className="grid grid-cols-2 gap-2 mt-2">
                                        <div className="bg-[#070B14] p-2 rounded border border-[#1B2A40] text-center">
                                            <div className="text-lg font-bold text-[#D4AF37]">{interactions.length}</div>
                                            <div className="text-[8px] text-[#8A93A5] uppercase tracking-tighter font-bold">Interactions</div>
                                        </div>
                                        <div className="bg-[#070B14] p-2 rounded border border-[#1B2A40] text-center">
                                            <div className="text-lg font-bold text-[#E6EAF0]">
                                                {Math.floor((new Date().getTime() - new Date(customer.createdAt).getTime()) / (1000 * 3600 * 24))}
                                            </div>
                                            <div className="text-[8px] text-[#8A93A5] uppercase tracking-tighter font-bold">Days Active</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
