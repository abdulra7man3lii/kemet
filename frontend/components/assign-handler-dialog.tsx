'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { UserPlus, User as UserIcon, Loader2, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { User } from '@/types';
import { toast } from 'sonner';

interface AssignHandlerDialogProps {
    customerId: number;
    existingHandlerIds: number[];
    onSuccess: () => void;
}

export function AssignHandlerDialog({ customerId, existingHandlerIds, onSuccess }: AssignHandlerDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<string>('');

    useEffect(() => {
        if (open) {
            fetchUsers();
        }
    }, [open]);

    const fetchUsers = async () => {
        try {
            const data = await api.get<User[]>('/auth/users');
            // Filter out users already assigned
            setUsers(data.filter(u => !existingHandlerIds.includes(u.id)));
        } catch (error) {
            // Already toasted
        }
    };

    const handleAssign = async () => {
        if (!selectedUserId) return;
        setLoading(true);

        try {
            await api.post(`/customers/${customerId}/assign`, {
                userId: selectedUserId,
            });
            toast.success('Team member assigned');
            setOpen(false);
            onSuccess();
        } catch (error) {
            // Already toasted
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="border-[#D4AF37]/20 text-[#D4AF37] hover:bg-[#D4AF37]/10 font-bold transition-all">
                    <UserPlus className="h-4 w-4 mr-2" /> Assign Member
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px] bg-[#111C2E] border-[#1B2A40]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold tracking-tight text-[#E6EAF0] pb-4 border-b border-[#1B2A40]">
                        Assign Member
                    </DialogTitle>
                </DialogHeader>
                <div className="grid gap-6 py-8">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-wider text-[#8A93A5] ml-1">Select Team Member</Label>
                        <Select
                            value={selectedUserId}
                            onValueChange={setSelectedUserId}
                        >
                            <SelectTrigger className="h-14 bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 font-bold text-[#E6EAF0]">
                                <SelectValue placeholder="Identify agent..." />
                            </SelectTrigger>
                            <SelectContent className="bg-[#111C2E] border-[#1B2A40] text-[#E6EAF0] outline-none">
                                {users.map((user) => (
                                    <SelectItem key={user.id} value={user.id.toString()} className="py-3 hover:bg-[#1B2A40] focus:bg-[#1B2A40]">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 rounded-full bg-[#070B14] flex items-center justify-center mr-3 border border-[#D4AF37]/20 font-black text-[#D4AF37] text-[10px] italic">
                                                {(user.name?.[0] || user.email[0]).toUpperCase()}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-[#E6EAF0]">{user.name || 'Anonymous Agent'}</span>
                                                <span className="text-[10px] text-[#8A93A5] tracking-tight">{user.email}</span>
                                            </div>
                                        </div>
                                    </SelectItem>
                                ))}
                                {users.length === 0 && (
                                    <div className="p-4 text-xs text-center text-slate-500 italic">
                                        No other members available
                                    </div>
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter className="pt-6 border-t border-[#1B2A40]">
                    <Button variant="ghost" onClick={() => setOpen(false)} className="text-[#8A93A5] hover:text-[#E6EAF0]">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleAssign}
                        disabled={loading || !selectedUserId}
                        className="bg-[#D4AF37] hover:bg-yellow-600 text-[#070B14] font-bold px-8"
                    >
                        {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                        Confirm Assignment
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
