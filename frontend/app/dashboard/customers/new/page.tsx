'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

import { ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function NewCustomerPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        company: '',
        status: '',
        language: '',
        projectName: '',
        community: '',
        typeOfListing: '',
        budget: '',
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await api.post('/customers', formData);
            toast.success('Customer created successfully');
            router.push('/dashboard/customers');
        } catch (err: any) {
            // Error already toasted by api.ts
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                    <ChevronLeft className="h-4 w-4 mr-1" /> Back
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold tracking-tight">Add New Customer</CardTitle>
                    <CardDescription>Fill in the details to create a new customer lead in the system.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Client Details Section */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2 text-yellow-600">Client Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input
                                        id="name"
                                        placeholder="e.g. John Doe"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        placeholder="+1..."
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="john@example.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="language">Language</Label>
                                    <Input
                                        id="language"
                                        placeholder="e.g. English, Arabic"
                                        value={(formData as any).language || ''}
                                        onChange={(e) => setFormData({ ...formData, language: e.target.value } as any)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Lead Details Section */}
                        <div className="space-y-4 pt-4">
                            <h3 className="text-lg font-semibold border-b pb-2 text-yellow-600">Lead Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="projectName">Project Name</Label>
                                    <Input
                                        id="projectName"
                                        placeholder="Project name"
                                        value={(formData as any).projectName || ''}
                                        onChange={(e) => setFormData({ ...formData, projectName: e.target.value } as any)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="community">Community</Label>
                                    <Input
                                        id="community"
                                        placeholder="Community"
                                        value={(formData as any).community || ''}
                                        onChange={(e) => setFormData({ ...formData, community: e.target.value } as any)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="typeOfListing">Type Of Listing</Label>
                                    <Input
                                        id="typeOfListing"
                                        placeholder="e.g. Sale, Rent"
                                        value={(formData as any).typeOfListing || ''}
                                        onChange={(e) => setFormData({ ...formData, typeOfListing: e.target.value } as any)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="budget">Budget</Label>
                                    <Input
                                        id="budget"
                                        placeholder="Budget"
                                        value={(formData as any).budget || ''}
                                        onChange={(e) => setFormData({ ...formData, budget: e.target.value } as any)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="company">Company</Label>
                                    <Input
                                        id="company"
                                        placeholder="Company name"
                                        value={formData.company}
                                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="status">Source (Auto-detected)</Label>
                                    <Input
                                        disabled
                                        placeholder="Manual Entry"
                                        className="bg-muted"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3 pt-6 border-t">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.back()}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={loading}
                                className="bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white shadow-lg shadow-yellow-600/20 border-none font-bold"
                            >
                                {loading ? 'Saving...' : 'Create Lead'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
