'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Building2, Shield, Bell, Palette, Key, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { RoleManager } from '@/components/RoleManager';
import { PipelineStageManager } from '@/components/PipelineStageManager';
import { Layout } from 'lucide-react';

export default function SettingsPage() {
    const { user } = useAuth();

    return (
        <div className="space-y-6">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-950 via-slate-900 to-black p-6 border border-yellow-600/20 shadow-xl shadow-yellow-600/5">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-radial from-yellow-600/10 to-transparent blur-3xl" />
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-600 bg-clip-text text-transparent">Settings</h1>
                    <p className="text-slate-400 mt-1">Manage your account and preferences</p>
                </div>
            </div>

            <Tabs defaultValue="profile" className="space-y-10">
                <div className="sticky top-[64px] z-20 py-4 bg-[#0A0F1A]/80 backdrop-blur-md border-b border-[#1B2A40] -mx-6 px-6 shadow-sm">
                    <TabsList className="bg-[#111C2E] p-1 border border-[#1B2A40]/50 rounded-2xl shadow-xl h-14 w-full md:w-max flex overflow-x-auto overflow-y-hidden custom-scrollbar justify-start mx-auto">
                        <TabsTrigger value="profile" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-yellow-700 data-[state=active]:text-black data-[state=active]:shadow-lg text-slate-400 font-black px-8 py-3 rounded-xl transition-all hover:text-yellow-500 text-base">
                            <User className="h-5 w-5 mr-3" /> Profile
                        </TabsTrigger>
                        {/* Show Organization tab for admins or users with org/role management permissions */}
                        {(user?.role === 'SUPER_ADMIN' || user?.role === 'ORG_ADMIN' || user?.permissions?.some(p => ['manage:org', 'manage:roles'].includes(p))) && (
                            <TabsTrigger value="organization" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-yellow-700 data-[state=active]:text-black data-[state=active]:shadow-lg text-slate-400 font-black px-8 py-3 rounded-xl transition-all hover:text-yellow-500 text-base">
                                <Building2 className="h-5 w-5 mr-3" /> Organization
                            </TabsTrigger>
                        )}
                        {user?.role === 'SUPER_ADMIN' && (
                            <TabsTrigger value="platform" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-yellow-700 data-[state=active]:text-black data-[state=active]:shadow-lg text-slate-400 font-black px-8 py-3 rounded-xl transition-all hover:text-yellow-500 text-base">
                                <Shield className="h-5 w-5 mr-3" /> Platform
                            </TabsTrigger>
                        )}
                        <TabsTrigger value="notifications" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-yellow-700 data-[state=active]:text-black data-[state=active]:shadow-lg text-slate-400 font-black px-8 py-3 rounded-xl transition-all hover:text-yellow-500 text-base">
                            <Bell className="h-5 w-5 mr-3" /> Notifications
                        </TabsTrigger>
                    </TabsList>
                </div>

                {/* PROFILE TAB - All Users */}
                <TabsContent value="profile" className="space-y-6">
                    <Card className="bg-[#111C2E] border-[#1B2A40] shadow-2xl">
                        <CardHeader>
                            <CardTitle className="text-[#E6EAF0]">Personal Information</CardTitle>
                            <CardDescription className="text-[#8A93A5]">Update your personal details and contact information</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-[#E6EAF0]">Full Name</Label>
                                    <Input id="name" defaultValue={user?.name || ''} className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-[#E6EAF0]">Email</Label>
                                    <Input id="email" type="email" defaultValue={user?.email || ''} disabled className="bg-[#030509]/50 border-[#1B2A40]/50 text-[#8A93A5]" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="role" className="text-[#E6EAF0]">Role</Label>
                                <div className="flex items-center gap-2">
                                    <Input id="role" defaultValue={user?.role || ''} disabled className="bg-[#030509]/50 border-[#1B2A40]/50 text-[#8A93A5]" />
                                    <Badge variant="outline" className="whitespace-nowrap border-[#1B2A40] text-[#D4AF37] bg-[#D4AF37]/10">
                                        {user?.role === 'SUPER_ADMIN' && 'Platform Admin'}
                                        {user?.role === 'ORG_ADMIN' && 'Organization Admin'}
                                        {user?.role === 'EMPLOYEE' && 'Agent'}
                                        {/* Fallback for custom roles visibility */}
                                        {user?.role !== 'SUPER_ADMIN' && user?.role !== 'ORG_ADMIN' && user?.role !== 'EMPLOYEE' && 'Custom Role'}
                                    </Badge>
                                </div>
                            </div>
                            <Button className="bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white shadow-lg shadow-yellow-600/20 border-none px-8 font-bold">Save Changes</Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-[#111C2E] border-[#1B2A40] shadow-2xl">
                        <CardHeader>
                            <CardTitle className="text-[#E6EAF0]">Security</CardTitle>
                            <CardDescription className="text-[#8A93A5]">Manage your password and security settings</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="current-password" className="text-[#E6EAF0]">Current Password</Label>
                                <Input id="current-password" type="password" className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="new-password" className="text-[#E6EAF0]">New Password</Label>
                                <Input id="new-password" type="password" className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirm-password" className="text-[#E6EAF0]">Confirm New Password</Label>
                                <Input id="confirm-password" type="password" className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20" />
                            </div>
                            <Button variant="outline" className="border-[#1B2A40] text-[#D4AF37] hover:bg-[#1B2A40] hover:text-[#D4AF37] font-bold">
                                <Key className="h-4 w-4 mr-2" /> Update Password
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ORGANIZATION TAB */}
                {(user?.role === 'SUPER_ADMIN' || user?.role === 'ORG_ADMIN' || user?.permissions?.some(p => ['manage:org', 'manage:roles'].includes(p))) && (
                    <TabsContent value="organization" className="space-y-6">
                        <Card className="bg-[#111C2E] border-[#1B2A40] shadow-2xl">
                            <CardHeader>
                                <CardTitle className="text-[#E6EAF0]">Organization Details</CardTitle>
                                <CardDescription className="text-[#8A93A5]">Manage your organization settings and branding</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="org-name" className="text-[#E6EAF0]">Organization Name</Label>
                                    <Input id="org-name" defaultValue={user?.organizationName || ''} className="bg-[#030509] border-[#1B2A40] text-[#E6EAF0] focus:ring-[#D4AF37]/20" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="org-id" className="text-[#E6EAF0]">Organization ID</Label>
                                    <Input id="org-id" defaultValue={user?.organizationId?.toString() || ''} disabled className="bg-[#030509]/50 border-[#1B2A40]/50 text-[#8A93A5] font-mono text-xs" />
                                </div>
                                <Button className="bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white shadow-lg shadow-yellow-600/20 border-none px-8 font-bold">Update Organization</Button>
                            </CardContent>
                        </Card>

                        <div className="space-y-10">
                            {/* Inner components handle their own permission checks or are just shown if you can see this tab */}
                            {(user?.role === 'SUPER_ADMIN' || user?.role === 'ORG_ADMIN' || user?.permissions?.includes('manage:roles')) && <RoleManager />}
                            <PipelineStageManager />
                        </div>
                    </TabsContent>
                )}

                {/* PLATFORM TAB - Super Admin Only */}
                {user?.role === 'SUPER_ADMIN' && (
                    <TabsContent value="platform" className="space-y-6">
                        <Card className="bg-[#111C2E] border-[#1B2A40] shadow-2xl">
                            <CardHeader>
                                <CardTitle className="text-[#E6EAF0]">Platform Administration</CardTitle>
                                <CardDescription className="text-[#8A93A5]">Manage platform-wide settings and configurations</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="p-4 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-lg">
                                    <p className="text-sm text-[#D4AF37] font-bold uppercase tracking-tighter italic">
                                        🚀 Platform features coming soon: Subscription Manager, Role Manager, System Health Dashboard
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <Card className="border-[#1B2A40] bg-[#030509]/50">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-[10px] font-black text-[#8A93A5] uppercase tracking-widest">Total Organizations</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-3xl font-black text-[#D4AF37]">2</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="border-[#1B2A40] bg-[#030509]/50">
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-[10px] font-black text-[#8A93A5] uppercase tracking-widest">Active Users</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-3xl font-black text-[#D4AF37]">3</p>
                                        </CardContent>
                                    </Card>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                )}

                {/* NOTIFICATIONS TAB - All Users */}
                <TabsContent value="notifications" className="space-y-6">
                    <Card className="bg-[#111C2E] border-[#1B2A40] shadow-2xl">
                        <CardHeader>
                            <CardTitle className="text-[#E6EAF0]">Notification Preferences</CardTitle>
                            <CardDescription className="text-[#8A93A5]">Choose how you want to be notified</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-[#E6EAF0]">Email Notifications</p>
                                    <p className="text-sm text-[#8A93A5]">Receive updates via email</p>
                                </div>
                                <Button variant="outline" size="sm" className="border-[#1B2A40] text-[#E6EAF0] hover:bg-[#1B2A40]">Enable</Button>
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-[#E6EAF0]">Lead Assignments</p>
                                    <p className="text-sm text-[#8A93A5]">Get notified when leads are assigned to you</p>
                                </div>
                                <Button variant="outline" size="sm" className="border-[#1B2A40] text-[#E6EAF0] hover:bg-[#1B2A40]">Enable</Button>
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-[#E6EAF0]">System Updates</p>
                                    <p className="text-sm text-[#8A93A5]">Important platform announcements</p>
                                </div>
                                <Button variant="outline" size="sm" className="border-[#1B2A40] text-[#E6EAF0] hover:bg-[#1B2A40]">Enable</Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
