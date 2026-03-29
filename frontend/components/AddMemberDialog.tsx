'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Plus, UserPlus, Shield, Mail, Lock, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Role } from '@/types';

interface AddMemberDialogProps {
    roles: Role[];
    onSuccess: () => void;
}

export function AddMemberDialog({ roles, onSuccess }: AddMemberDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        roleId: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!formData.roleId) {
            toast.error('Please select a role');
            return;
        }

        setLoading(true);

        try {
            await api.post('/auth/users', {
                ...formData,
                roleId: parseInt(formData.roleId),
            });
            toast.success('Member invited successfully');
            setOpen(false);
            setFormData({
                name: '',
                email: '',
                password: '',
                roleId: '',
            });
            onSuccess();
        } catch (error) {
            // Already toasted by API layer
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white shadow-lg shadow-yellow-600/20 border-none px-6">
                    <UserPlus className="h-4 w-4 mr-2" /> Invite Member
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px] bg-white/95 backdrop-blur-xl border-yellow-600/20 shadow-2xl">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle className="text-3xl font-black tracking-tighter uppercase text-slate-900 border-b border-yellow-600/10 pb-4">
                            Invite <span className="text-yellow-600">Member</span>
                        </DialogTitle>
                        <DialogDescription className="text-slate-500 font-medium">
                            Add a new member to your organization. They will be able to log in with these credentials.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-8">
                        <div className="grid gap-2">
                            <Label htmlFor="member-name" className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</Label>
                            <Input
                                id="member-name"
                                placeholder="Enter member name"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="h-12 bg-white border-slate-200 focus:ring-yellow-600/20 font-bold rounded-xl shadow-sm"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="member-email" className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
                            <Input
                                id="member-email"
                                type="email"
                                placeholder="member@company.com"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="h-12 bg-white border-slate-200 focus:ring-yellow-600/20 font-bold rounded-xl shadow-sm"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="member-password" className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Initial Password</Label>
                            <div className="relative">
                                <Input
                                    id="member-password"
                                    type="password"
                                    placeholder="••••••••"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="h-12 bg-white border-slate-200 focus:ring-yellow-600/20 font-bold rounded-xl shadow-sm pr-10"
                                />
                                <Lock className="absolute right-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="member-role" className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Assign Role</Label>
                            <Select
                                value={formData.roleId}
                                onValueChange={(val) => setFormData({ ...formData, roleId: val })}
                            >
                                <SelectTrigger className="h-12 bg-white border-slate-200 focus:ring-yellow-600/20 font-bold rounded-xl shadow-sm">
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-yellow-600/20 shadow-2xl">
                                    {roles.map((role) => (
                                        <SelectItem key={role.id} value={role.id.toString()} className="py-3 font-bold text-slate-900">
                                            <div className="flex items-center">
                                                <Shield className={`h-4 w-4 mr-3 ${role.isGlobal ? 'text-yellow-600' : 'text-blue-500'}`} />
                                                {role.name}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter className="border-t border-slate-100 pt-6">
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 h-12 px-8">
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white font-black uppercase text-[10px] tracking-widest h-12 px-10 shadow-xl shadow-yellow-600/20 border-none transition-all rounded-xl"
                        >
                            {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
                            Invite Member
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
