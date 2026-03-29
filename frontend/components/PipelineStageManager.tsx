'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { GripVertical, Plus, Trash2, Save, MoveUp, MoveDown, Palette } from 'lucide-react';

interface Stage {
    id: number;
    name: string;
    color: string;
    order: number;
}

const COLOR_OPTIONS = [
    { label: 'Purple', value: 'purple', class: 'bg-purple-500' },
    { label: 'Blue', value: 'blue', class: 'bg-blue-500' },
    { label: 'Cyan', value: 'cyan', class: 'bg-cyan-500' },
    { label: 'Yellow', value: 'yellow', class: 'bg-yellow-500' },
    { label: 'Green', value: 'green', class: 'bg-green-500' },
    { label: 'Red', value: 'red', class: 'bg-red-500' },
    { label: 'Orange', value: 'orange', class: 'bg-orange-500' },
    { label: 'Pink', value: 'pink', class: 'bg-pink-500' },
    { label: 'Slate', value: 'slate', class: 'bg-slate-500' },
];

export function PipelineStageManager() {
    const [stages, setStages] = useState<Stage[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editingStage, setEditingStage] = useState<Stage | null>(null);

    useEffect(() => {
        fetchStages();
    }, []);

    const fetchStages = async () => {
        setLoading(true);
        try {
            const data = await api.get<Stage[]>('/pipeline/stages');
            setStages(data);
        } catch (err) {
            console.error('Failed to fetch stages');
        } finally {
            setLoading(false);
        }
    };

    const handleAddStage = async () => {
        const name = prompt('Enter stage name:');
        if (!name) return;

        try {
            const newStage = await api.post<Stage>('/pipeline/stages', {
                name,
                color: 'blue',
                order: stages.length
            });
            setStages([...stages, newStage]);
            toast.success('Stage created');
        } catch (err) {
            // Error handled by api.ts
        }
    };

    const handleDeleteStage = async (id: number) => {
        if (!confirm('Are you sure you want to delete this stage? Leads in this stage will block deletion.')) return;

        try {
            await api.delete(`/pipeline/stages/${id}`);
            setStages(stages.filter(s => s.id !== id));
            toast.success('Stage deleted');
        } catch (err) {
            // Error handled by api.ts
        }
    };

    const handleUpdateStage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingStage) return;

        setSaving(true);
        try {
            const updated = await api.patch<Stage>(`/pipeline/stages/${editingStage.id}`, {
                name: editingStage.name,
                color: editingStage.color,
                order: editingStage.order
            });
            setStages(stages.map(s => s.id === updated.id ? updated : s));
            setEditingStage(null);
            toast.success('Stage updated');
        } catch (err) {
            // Error handled
        } finally {
            setSaving(false);
        }
    };

    const moveStage = async (index: number, direction: 'up' | 'down') => {
        const newStages = [...stages];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;

        if (targetIndex < 0 || targetIndex >= newStages.length) return;

        const temp = newStages[index];
        newStages[index] = newStages[targetIndex];
        newStages[targetIndex] = temp;

        // Update orders
        const reordered = newStages.map((s, i) => ({ ...s, order: i }));
        setStages(reordered);

        try {
            await api.patch('/pipeline/stages/reorder', {
                stages: reordered.map(s => ({ id: s.id, order: s.order }))
            });
        } catch (err) {
            fetchStages(); // Revert on failure
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-400">Loading stages...</div>;

    return (
        <div className="space-y-6">
            <Card className="border-yellow-600/10 shadow-xl bg-white/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-xl font-black text-slate-900">Pipeline Stages</CardTitle>
                        <CardDescription>Customized stages for your sales pipeline</CardDescription>
                    </div>
                    <Button
                        onClick={handleAddStage}
                        className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold h-9"
                    >
                        <Plus className="h-4 w-4 mr-2" /> Add Stage
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {stages.map((stage, index) => (
                            <div
                                key={stage.id}
                                className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 bg-white hover:border-yellow-600/30 hover:shadow-md transition-all group"
                            >
                                <div className="flex flex-col gap-1">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 text-slate-400 hover:text-yellow-600"
                                        onClick={() => moveStage(index, 'up')}
                                        disabled={index === 0}
                                    >
                                        <MoveUp className="h-3 w-3" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 text-slate-400 hover:text-yellow-600"
                                        onClick={() => moveStage(index, 'down')}
                                        disabled={index === stages.length - 1}
                                    >
                                        <MoveDown className="h-3 w-3" />
                                    </Button>
                                </div>

                                <div className={`w-3 h-10 rounded-full ${COLOR_OPTIONS.find(c => c.value === stage.color)?.class || 'bg-slate-400'}`} />

                                <div className="flex-1">
                                    <p className="font-bold text-slate-900">{stage.name}</p>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Order: {stage.order}</p>
                                </div>

                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 border-slate-200"
                                        onClick={() => setEditingStage(stage)}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-red-600 border-red-100 hover:bg-red-50"
                                        onClick={() => handleDeleteStage(stage.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Edit Modal / Utility Overlay */}
            {editingStage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <Card className="w-full max-w-md shadow-2xl border-yellow-600/20">
                        <CardHeader>
                            <CardTitle>Edit Stage</CardTitle>
                        </CardHeader>
                        <form onSubmit={handleUpdateStage}>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Stage Name</Label>
                                    <Input
                                        value={editingStage.name}
                                        onChange={e => setEditingStage({ ...editingStage, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Color Identity</Label>
                                    <div className="grid grid-cols-5 gap-2">
                                        {COLOR_OPTIONS.map(color => (
                                            <button
                                                key={color.value}
                                                type="button"
                                                className={`h-8 w-full rounded-md border-2 transition-all ${color.class} ${editingStage.color === color.value ? 'border-black scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}
                                                onClick={() => setEditingStage({ ...editingStage, color: color.value })}
                                                title={color.label}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                            <div className="p-6 pt-0 flex gap-3">
                                <Button
                                    type="submit"
                                    className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white font-bold"
                                    disabled={saving}
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditingStage(null)}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
