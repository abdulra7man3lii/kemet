'use client';

import { useEffect, useState } from 'react';
import { Customer } from '@/types';
import { api } from '@/lib/api';
import Link from 'next/link';
import { Sparkles, Phone, CheckCircle2, Send, Trophy, XCircle, GripVertical, User as UserIcon, Megaphone, MessageCircle, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { DragDropContext, Draggable, DropResult } from 'react-beautiful-dnd';
import { StrictModeDroppable } from '@/components/tasks/StrictModeDroppable';
import { useSearchParams } from 'next/navigation';

interface StageConfig {
    key: string;
    label: string;
    icon: any;
    color: string;
    textColor: string;
    bgColor: string;
    borderColor: string;
    headerBg: string;
    dotColor: string;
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
    purple: { textColor: 'text-purple-400', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/20', headerBg: 'bg-gradient-to-r from-[#111C2E] to-purple-900/40 border-b border-purple-500/30', dotColor: 'bg-purple-400' },
    blue: { textColor: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/20', headerBg: 'bg-gradient-to-r from-[#111C2E] to-blue-900/40 border-b border-blue-500/30', dotColor: 'bg-blue-400' },
    cyan: { textColor: 'text-cyan-400', bgColor: 'bg-cyan-500/10', borderColor: 'border-cyan-500/20', headerBg: 'bg-gradient-to-r from-[#111C2E] to-cyan-900/40 border-b border-cyan-500/30', dotColor: 'bg-cyan-400' },
    yellow: { textColor: 'text-[#D4AF37]', bgColor: 'bg-[#D4AF37]/10', borderColor: 'border-[#D4AF37]/20', headerBg: 'bg-gradient-to-r from-[#111C2E] to-[#D4AF37]/20 border-b border-[#D4AF37]/30', dotColor: 'bg-[#D4AF37]' },
    green: { textColor: 'text-[#1FBF75]', bgColor: 'bg-[#1FBF75]/10', borderColor: 'border-[#1FBF75]/20', headerBg: 'bg-gradient-to-r from-[#111C2E] to-[#1FBF75]/20 border-b border-[#1FBF75]/30', dotColor: 'bg-[#1FBF75]' },
    red: { textColor: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/20', headerBg: 'bg-gradient-to-r from-[#111C2E] to-red-900/40 border-b border-red-500/30', dotColor: 'bg-red-400' },
    orange: { textColor: 'text-orange-400', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/20', headerBg: 'bg-gradient-to-r from-[#111C2E] to-orange-900/40 border-b border-orange-500/30', dotColor: 'bg-orange-400' },
    pink: { textColor: 'text-pink-400', bgColor: 'bg-pink-500/10', borderColor: 'border-pink-500/20', headerBg: 'bg-gradient-to-r from-[#111C2E] to-pink-900/40 border-b border-pink-500/30', dotColor: 'bg-pink-400' },
    slate: { textColor: 'text-[#8A93A5]', bgColor: 'bg-[#1B2A40]/50', borderColor: 'border-[#1B2A40]', headerBg: 'bg-gradient-to-r from-[#111C2E] to-[#1B2A40] border-b border-[#1B2A40]', dotColor: 'bg-[#8A93A5]' },
};

export default function PipelinePage() {
    const searchParams = useSearchParams();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [stages, setStages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const filter = searchParams.get('filter') || 'all';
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
    }, [filter, searchQuery]);

    const getStageConfig = (stage: any): StageConfig => {
        const ui = STAGE_UI_CONFIG[stage.name] || STAGE_UI_CONFIG.DEFAULT;
        const colors = COLOR_MAP[stage.color || 'blue'];
        return {
            key: stage.name,
            label: stage.name,
            icon: ui.icon,
            color: stage.color || 'blue',
            ...colors
        };
    };

    const getSourceLabel = (source?: string) => {
        if (!source) return null;
        if (source.startsWith('Campaign:')) return { icon: Megaphone, label: 'Campaign', className: 'text-blue-600 bg-blue-50' };
        if (source.startsWith('WhatsApp:')) return { icon: MessageCircle, label: 'WhatsApp', className: 'text-green-600 bg-green-50' };
        if (source.startsWith('User:')) return { icon: UserIcon, label: 'Manual', className: 'text-yellow-700 bg-yellow-50' };
        return { icon: UserIcon, label: source, className: 'text-slate-600 bg-slate-50' };
    };

    const onDragEnd = async (result: DropResult) => {
        const { source, destination, draggableId } = result;

        if (!destination) return;
        if (source.droppableId === destination.droppableId) return;

        const customerId = parseInt(draggableId);
        const newStage = destination.droppableId;
        const customer = customers.find(c => c.id === customerId);

        if (!customer) return;

        // Optimistic update
        setCustomers(prev => prev.map(c => c.id === customerId ? { ...c, status: newStage as any } : c));
        setUpdatingId(customerId);

        try {
            await api.patch(`/customers/${customerId}/status`, { status: newStage });
            const stageName = stages.find((s: any) => s.name === newStage)?.name || newStage;
            toast.success(`Moved to ${stageName}`);
        } catch (err) {
            // Revert optimistic update
            setCustomers(prev => prev.map(c => c.id === customerId ? { ...c, status: customer.status } : c));
            toast.error('Failed to update stage');
        } finally {
            setUpdatingId(null);
        }
    };

    const getCustomersByStage = (stageKey: string) => {
        return customers.filter(c => c.status === stageKey);
    };

    const daysSince = (dateStr: string) => {
        const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
        if (days === 0) return 'Today';
        if (days === 1) return '1 day';
        return `${days} days`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center w-full mt-24">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-amber-500 mb-4 shadow-[0_0_15px_rgba(245,158,11,0.3)]"></div>
                    <p className="text-zinc-500 italic uppercase tracking-widest text-[10px] font-black">Loading Board...</p>
                </div>
            </div>
        );
    }

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-6 h-full overflow-x-auto pb-4 custom-scrollbar">
                {stages.map((stageItem: any) => {
                    const stage = getStageConfig(stageItem);
                    const stageCustomers = getCustomersByStage(stage.key);
                    const Icon = stage.icon;

                    return (
                        <div className={`flex-shrink-0 w-80 flex flex-col bg-zinc-900/30 rounded-3xl border ${stage.borderColor} overflow-hidden`} key={stage.key}>
                            {/* Column Header */}
                            <div className={`p-4 border-b ${stage.borderColor} bg-zinc-900/50 flex items-center justify-between`}>
                                <div className={`flex items-center gap-2 ${stage.textColor}`}>
                                    <Icon className="h-4 w-4" />
                                    <span className="font-medium text-sm tracking-wide">{stage.label}</span>
                                </div>
                                <span className={`text-xs ${stage.bgColor} ${stage.textColor} px-2 py-1 border ${stage.borderColor} rounded-full`}>
                                    {stageCustomers.length}
                                </span>
                            </div>
                            <StrictModeDroppable droppableId={stage.key}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`flex-1 p-3 space-y-3 overflow-y-auto custom-scrollbar min-h-[150px] transition-colors ${snapshot.isDraggingOver ? stage.bgColor : ''}`}
                                    >
                                        {stageCustomers.length === 0 && !snapshot.isDraggingOver && (
                                            <div className="border border-dashed rounded-2xl p-6 text-center transition-colors border-zinc-800/50 bg-zinc-900/20 mt-2">
                                                <p className="text-[10px] text-zinc-500 italic uppercase tracking-widest font-medium">
                                                    Empty Zone
                                                </p>
                                            </div>
                                        )}

                                        {stageCustomers.map((customer, index) => {
                                            const sourceInfo = getSourceLabel(customer.source);
                                            const isUpdating = updatingId === customer.id;

                                            return (
                                                <Draggable key={customer.id.toString()} draggableId={customer.id.toString()} index={index}>
                                                    {(provided, dragSnapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            className={`group bg-zinc-900/60 border transition-all duration-300 rounded-2xl p-4 flex flex-col gap-3 cursor-pointer ${dragSnapshot.isDragging ? `border-amber-500 shadow-xl scale-105` : `border-zinc-800 hover:bg-zinc-800/80`
                                                                } ${isUpdating ? 'animate-pulse opacity-50 relative' : ''}`}
                                                            style={{ ...provided.draggableProps.style }}
                                                        >
                                                            {isUpdating && <div className={`absolute inset-0 ${stage.bgColor} rounded-2xl z-10`} />}
                                                            {/* Card Header */}
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex-1 min-w-0 pr-2">
                                                                    <Link href={`/dashboard/customers/${customer.id}`} className={`font-medium text-zinc-100 transition-colors truncate block group-hover:${stage.textColor}`}>
                                                                        {customer.name}
                                                                    </Link>
                                                                    {customer.projectName && (
                                                                        <p className={`text-[10px] ${stage.textColor} font-medium uppercase tracking-tighter mt-0.5`}>{customer.projectName}</p>
                                                                    )}
                                                                    {customer.company && (
                                                                        <p className="text-[11px] text-zinc-500 truncate mt-0.5">{customer.company}</p>
                                                                    )}
                                                                </div>
                                                                <GripVertical className="h-4 w-4 text-zinc-600 group-hover:text-zinc-400 shrink-0 mt-0.5 transition-colors" />
                                                            </div>

                                                            {/* Card Body */}
                                                            <div className="space-y-1.5 mt-1">
                                                                {customer.email && (
                                                                    <p className="text-[11px] text-zinc-400 truncate flex items-center gap-1.5">
                                                                        <Mail className="h-3 w-3 text-zinc-500 group-hover:text-amber-500/50 transition-colors" />
                                                                        {customer.email}
                                                                    </p>
                                                                )}

                                                                {customer.phone && (
                                                                    <p className="text-[11px] text-zinc-400 font-mono truncate flex items-center gap-1.5">
                                                                        <Phone className="h-3 w-3 text-zinc-500 group-hover:text-amber-500/50 transition-colors" />
                                                                        {customer.phone}
                                                                    </p>
                                                                )}

                                                                {/* Source Badge */}
                                                                {sourceInfo && (
                                                                    <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold border border-zinc-700/50 bg-zinc-800/50 text-zinc-400">
                                                                        <sourceInfo.icon className="h-3 w-3" />
                                                                        {sourceInfo.label}
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Card Footer */}
                                                            <div className="flex items-center justify-between mt-auto pt-3">
                                                                {/* Handlers */}
                                                                <div className="flex flex-wrap gap-1">
                                                                    {customer.handlers && customer.handlers.length > 0 ? (
                                                                        customer.handlers.slice(0, 3).map((h) => (
                                                                            <div key={h.id} className="flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded" title={h.name || h.email}>
                                                                                <UserIcon size={10} />
                                                                                <span className="truncate max-w-[60px]">{(h.name || h.email).split(' ')[0]}</span>
                                                                            </div>
                                                                        ))
                                                                    ) : (
                                                                        <div className="flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded">
                                                                            <UserIcon size={10} />
                                                                            <span>Unassigned</span>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* Age */}
                                                                <span className="text-[10px] text-zinc-500 font-medium whitespace-nowrap ml-2">
                                                                    {daysSince(customer.createdAt)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </Draggable>
                                            );
                                        })}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </StrictModeDroppable>
                        </div>
                    );
                })}
            </div>
        </DragDropContext>
    );
}
