'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { User, Role } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Shield, UserPlus, Mail, BadgeCheck, Loader2, MoreVertical, ShieldAlert, Key, UserIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function TeamPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);

    // Invite Modal States
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [inviteLoading, setInviteLoading] = useState(false);
    const [inviteData, setInviteData] = useState({
        name: '',
        email: '',
        password: '',
        roleId: ''
    });

    useEffect(() => {
        fetchTeamData();
    }, []);

    const fetchTeamData = async () => {
        setLoading(true);
        try {
            const [usersData, rolesData] = await Promise.all([
                api.get<User[]>('/auth/users'),
                api.get<Role[]>('/roles')
            ]);
            setUsers(usersData);
            setRoles(rolesData);
        } catch (err) {
            console.error('Failed to load team data');
            toast.error('Failed to sync team data');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId: number, roleId: number) => {
        try {
            await api.post('/roles/update-user-role', { userId, roleId });
            toast.success('User role updated');
            fetchTeamData();
        } catch (error) {
            toast.error('Failed to update role');
        }
    };

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inviteData.roleId) {
            toast.error('Please select a role');
            return;
        }

        setInviteLoading(true);
        try {
            await api.post('/auth/users', {
                ...inviteData,
                roleId: parseInt(inviteData.roleId)
            });
            toast.success('Member invited successfully');
            setIsInviteModalOpen(false);
            setInviteData({ name: '', email: '', password: '', roleId: '' });
            fetchTeamData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to invite member');
        } finally {
            setInviteLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 text-yellow-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black bg-gradient-to-r from-[#D4AF37] to-amber-200 bg-clip-text text-transparent tracking-tight flex items-center gap-3">
                        <Shield className="h-8 w-8 text-[#D4AF37]" /> Team Management
                    </h1>
                    <p className="text-[#8A93A5] font-medium">Manage your employees and their access levels.</p>
                </div>
                <Button
                    onClick={() => setIsInviteModalOpen(true)}
                    className="bg-[#D4AF37] hover:bg-yellow-600 text-[#070B14] font-bold shadow-[0_0_15px_rgba(212,175,55,0.3)] border-none px-6"
                >
                    <UserPlus className="h-4 w-4 mr-2" /> Invite Member
                </Button>
            </div>

            <Card className="bg-[#111C2E] border-[#1B2A40] shadow-2xl overflow-hidden">
                <CardHeader className="bg-[#0A0F1A]/80 tracking-tight border-b border-[#1B2A40]/50">
                    <CardTitle className="text-lg font-black text-[#E6EAF0]">Team Members</CardTitle>
                    <CardDescription className="font-medium text-[#8A93A5]">All users associated with your organization.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-[#030509]">
                            <TableRow className="border-[#1B2A40] hover:bg-transparent">
                                <TableHead className="font-black uppercase text-[10px] tracking-widest py-4 text-[#8A93A5]">User</TableHead>
                                <TableHead className="font-black uppercase text-[10px] tracking-widest py-4 text-[#8A93A5]">Assignment</TableHead>
                                <TableHead className="font-black uppercase text-[10px] tracking-widest py-4 text-[#8A93A5]">Contact</TableHead>
                                <TableHead className="font-black uppercase text-[10px] tracking-widest py-4 text-right text-[#8A93A5]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((member) => (
                                <TableRow key={member.id} className="hover:bg-white/5 border-[#1B2A40] transition-colors">
                                    <TableCell>
                                        <div className="flex items-center gap-4">
                                            <div className="h-11 w-11 rounded-2xl bg-[#070B14] text-[#D4AF37] border-[#D4AF37]/30 border flex items-center justify-center font-black text-sm shadow-lg shadow-[#D4AF37]/10 transform -rotate-3 group-hover:rotate-0 transition-transform">
                                                {(member.name || member.email).substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-black text-[#E6EAF0] tracking-tight">{member.name || 'Unnamed User'}</div>
                                                <div className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest">ID: #{member.id}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Badge
                                                className={member.role === 'ORG_ADMIN' || member.role === 'SUPER_ADMIN'
                                                    ? 'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 font-black text-[9px] uppercase tracking-widest'
                                                    : 'bg-[#111C2E] text-[#8A93A5] border-[#1B2A40] font-black text-[9px] uppercase tracking-widest'}
                                            >
                                                {member.role === 'ORG_ADMIN' ? 'Admin' : (member.role === 'SUPER_ADMIN' ? 'Platform' : member.role)}
                                            </Badge>

                                            {member.role !== 'SUPER_ADMIN' && (
                                                <select
                                                    className="bg-[#070B14] border border-[#1B2A40] text-[#E6EAF0] text-[10px] font-black uppercase tracking-tight rounded-lg px-2 py-1 outline-none cursor-pointer hover:bg-[#111C2E] transition-colors"
                                                    onChange={(e) => handleRoleChange(member.id, parseInt(e.target.value))}
                                                    value={member.roleId || ''}
                                                >
                                                    <option value="">Switch Role...</option>
                                                    {roles.map(role => (
                                                        <option key={role.id} value={role.id}>{role.name}</option>
                                                    ))}
                                                </select>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-sm text-[#E6EAF0] font-medium">
                                            <Mail className="h-3 w-3 text-[#8A93A5]" />
                                            {member.email}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" className="text-[#8A93A5] hover:text-[#E6EAF0]">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-[#111C2E] border-[#1B2A40]">
                    <CardHeader>
                        <CardTitle className="text-[10px] font-black flex items-center gap-2 text-[#D4AF37] uppercase tracking-widest">
                            <BadgeCheck className="h-4 w-4" /> Operational Metrics
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-[11px] font-black text-[#E6EAF0] mb-2 uppercase tracking-wide">
                                    <span>Active Seats</span>
                                    <span>{users.length} Employees</span>
                                </div>
                                <div className="h-2.5 bg-[#070B14] rounded-full overflow-hidden border border-[#1B2A40]">
                                    <div className="h-full bg-[#D4AF37] w-[60%] shadow-[0_0_15px_rgba(212,175,55,0.3)]" />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-[#0A0F1A] border-[#1B2A40] text-[#E6EAF0]">
                    <CardHeader>
                        <CardTitle className="text-[10px] font-black flex items-center gap-2 text-red-400 uppercase tracking-widest">
                            <ShieldAlert className="h-4 w-4" /> RBAC Policy
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-[#8A93A5] leading-relaxed font-medium">
                            Role changes take effect immediately. Ensure employees have the correct permissions before reassigning them. Custom roles can be managed in <a href="/dashboard/settings" className="text-[#D4AF37] hover:underline">Settings</a>.
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Invite Member Modal */}
            <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
                <DialogContent className="sm:max-w-[425px] border-[#1B2A40] bg-[#111C2E] text-[#E6EAF0]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-black text-[#E6EAF0]">Invite New Member</DialogTitle>
                        <DialogDescription className="font-medium text-[#8A93A5]">
                            Add a new member to your organization. They can log in immediately with the credentials you set.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleInvite} className="space-y-6 py-4">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5] flex items-center gap-2">
                                    <UserIcon className="h-3 w-3" /> Full Name
                                </Label>
                                <Input
                                    required
                                    placeholder="John Doe"
                                    className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20 font-medium"
                                    value={inviteData.name}
                                    onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5] flex items-center gap-2">
                                    <Mail className="h-3 w-3" /> Email Address
                                </Label>
                                <Input
                                    required
                                    type="email"
                                    placeholder="john@example.com"
                                    className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20 font-medium"
                                    value={inviteData.email}
                                    onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5] flex items-center gap-2">
                                    <Key className="h-3 w-3" /> Initial Password
                                </Label>
                                <Input
                                    required
                                    type="password"
                                    placeholder="••••••••"
                                    className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20 font-medium"
                                    value={inviteData.password}
                                    onChange={(e) => setInviteData({ ...inviteData, password: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-[#8A93A5] flex items-center gap-2">
                                    <Shield className="h-3 w-3" /> Assigned Role
                                </Label>
                                <Select
                                    value={inviteData.roleId}
                                    onValueChange={(value) => setInviteData({ ...inviteData, roleId: value })}
                                >
                                    <SelectTrigger className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20 font-medium">
                                        <SelectValue placeholder="Select a role" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-[#111C2E] border-[#1B2A40] text-[#E6EAF0]">
                                        {roles.filter(r => r.name !== 'SUPER_ADMIN').map(role => (
                                            <SelectItem key={role.id} value={role.id.toString()}>
                                                {role.name === 'ORG_ADMIN' ? 'Admin / CEO' : role.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="submit"
                                disabled={inviteLoading}
                                className="w-full bg-[#D4AF37] hover:bg-yellow-600 text-[#070B14] font-black uppercase tracking-widest text-xs py-6 shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                            >
                                {inviteLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Account'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
