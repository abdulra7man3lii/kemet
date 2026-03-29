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
import { Textarea } from '@/components/ui/textarea';
import { Plus, MessageSquare, Phone, Mail, Calendar, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface AddInteractionDialogProps {
    customerId: number;
    onSuccess: () => void;
}

export function AddInteractionDialog({ customerId, onSuccess }: AddInteractionDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        type: 'NOTE',
        notes: '',
        date: new Date().toISOString().split('T')[0],
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await api.post('/interactions', {
                ...formData,
                customerId,
            });
            toast.success('Interaction logged successfully');
            setOpen(false);
            setFormData({
                type: 'NOTE',
                notes: '',
                date: new Date().toISOString().split('T')[0],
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
                <Button size="sm" className="bg-[#D4AF37] hover:bg-yellow-600 text-[#070B14] font-bold">
                    <Plus className="h-4 w-4 mr-2" /> Log Interaction
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px] bg-[#111C2E] border-[#1B2A40]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold tracking-tight text-[#E6EAF0] pb-4 border-b border-[#1B2A40]">
                            Log Interaction
                        </DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-6 py-8">
                        <div className="grid gap-2">
                            <Label htmlFor="type" className="text-[10px] font-bold uppercase tracking-wider text-[#8A93A5] ml-1">Interaction Type</Label>
                            <Select
                                value={formData.type}
                                onValueChange={(val) => setFormData({ ...formData, type: val })}
                            >
                                <SelectTrigger className="h-12 bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 font-bold text-[#E6EAF0]">
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent className="bg-[#111C2E] border-[#1B2A40] text-[#E6EAF0]">
                                    <SelectItem value="CALL" className="py-2 hover:bg-[#1B2A40]">
                                        <div className="flex items-center">
                                            <Phone className="h-4 w-4 mr-3 text-blue-400" /> Call
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="EMAIL" className="py-2 hover:bg-[#1B2A40]">
                                        <div className="flex items-center">
                                            <Mail className="h-4 w-4 mr-3 text-orange-400" /> Email
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="MEETING" className="py-2 hover:bg-[#1B2A40]">
                                        <div className="flex items-center">
                                            <Calendar className="h-4 w-4 mr-3 text-green-400" /> Meeting
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="NOTE" className="py-2 hover:bg-[#1B2A40]">
                                        <div className="flex items-center">
                                            <MessageSquare className="h-4 w-4 mr-3 text-[#8A93A5]" /> Note
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="date" className="text-[10px] font-bold uppercase tracking-wider text-[#8A93A5] ml-1">Date</Label>
                            <Input
                                id="date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="h-12 bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 font-bold text-[#E6EAF0]"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="notes" className="text-[10px] font-bold uppercase tracking-wider text-[#8A93A5] ml-1">Notes</Label>
                            <Textarea
                                id="notes"
                                placeholder="Describe the interaction..."
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                className="min-h-[120px] bg-[#070B14] border-[#1B2A40] focus:ring-[#D4AF37]/20 text-sm py-3 text-[#E6EAF0]"
                            />
                        </div>
                    </div>
                    <DialogFooter className="pt-6 border-t border-[#1B2A40]">
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="text-[#8A93A5] hover:text-[#E6EAF0]">
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-[#D4AF37] hover:bg-yellow-600 text-[#070B14] font-bold px-8"
                        >
                            {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                            Save Interaction
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
