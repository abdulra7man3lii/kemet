import React, { useState } from "react";
import { X, Check, Plus, Trash2, Calendar as CalendarIcon, User as UserIcon, Clock, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface TaskDetailsPanelProps {
    task: any;
    users: any[];
    onClose: () => void;
    onRefresh: () => void;
}

export default function TaskDetailsPanel({ task, users, onClose, onRefresh }: TaskDetailsPanelProps) {
    const [subtasks, setSubtasks] = useState<any[]>(task.subtasks || []);
    const [newSubtask, setNewSubtask] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "URGENT": return "text-red-500 bg-red-500/10 border-red-500/20";
            case "HIGH": return "text-orange-500 bg-orange-500/10 border-orange-500/20";
            case "MEDIUM": return "text-amber-500 bg-amber-500/10 border-amber-500/20";
            default: return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
        }
    };

    const handleAddSubtask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSubtask.trim()) return;

        setIsSaving(true);
        try {
            const addedSubtask = await api.post<any>(`/tasks/${task.id}/subtasks`, { title: newSubtask });
            setSubtasks([...subtasks, addedSubtask]);
            setNewSubtask("");
            onRefresh(); // To keep the main list in sync if needed
        } catch (error) {
            toast.error("Failed to add subtask");
        } finally {
            setIsSaving(false);
        }
    };

    const handleToggleSubtask = async (subtaskId: number, currentStatus: boolean) => {
        try {
            const updatedSubtask = await api.put<any>(`/tasks/subtasks/${subtaskId}`, { isCompleted: !currentStatus });
            setSubtasks(subtasks.map(s => s.id === subtaskId ? updatedSubtask : s));
            onRefresh();
        } catch (error) {
            toast.error("Failed to update subtask");
        }
    };

    const handleDeleteSubtask = async (subtaskId: number) => {
        if (!confirm("Remove this subtask?")) return;
        try {
            await api.delete(`/tasks/subtasks/${subtaskId}`);
            setSubtasks(subtasks.filter(s => s.id !== subtaskId));
            onRefresh();
        } catch (error) {
            toast.error("Failed to delete subtask");
        }
    };

    const toggleMainTaskStatus = async () => {
        const newStatus = task.status === "COMPLETED" ? "PENDING" : "COMPLETED";
        try {
            await api.put(`/tasks/${task.id}`, { status: newStatus });
            toast.success("Task updated");
            onRefresh();
            onClose(); // Optional: close panel when task is completed
        } catch (error) {
            toast.error("Failed to update task");
        }
    };

    const completedSubtasks = subtasks.filter(s => s.isCompleted).length;
    const progress = subtasks.length > 0 ? Math.round((completedSubtasks / subtasks.length) * 100) : 0;

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div
                className="w-full max-w-md h-full bg-zinc-950 border-l border-zinc-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 transform transition-transform"
                style={{ overflowY: 'auto' }}
            >
                {/* Header */}
                <div className="sticky top-0 bg-zinc-950/90 backdrop-blur-md z-10 border-b border-zinc-800 p-6 flex items-start justify-between">
                    <div className="flex-1 mr-4">
                        <div className="flex items-center gap-2 mb-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${getPriorityColor(task.priority)}`}>
                                {task.priority}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] bg-zinc-900 border border-zinc-700 text-zinc-300 uppercase tracking-wider">
                                {task.status.replace("_", " ")}
                            </span>
                        </div>
                        <h2 className="text-xl font-medium text-white break-words">{task.title}</h2>
                    </div>
                    <button onClick={onClose} className="p-2 -mr-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 p-6 space-y-8">
                    {/* Meta info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Assignee</span>
                            <div className="flex items-center gap-2 text-zinc-300 text-sm">
                                <UserIcon size={14} className="text-amber-500" />
                                {task.assignedTo?.name || "Unassigned"}
                            </div>
                        </div>
                        <div className="space-y-1">
                            <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Due Date</span>
                            <div className="flex items-center gap-2 text-zinc-300 text-sm">
                                <CalendarIcon size={14} className="text-amber-500" />
                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No deadline"}
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Description</span>
                        <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50 text-sm text-zinc-300 whitespace-pre-wrap min-h-[80px]">
                            {task.description || <span className="text-zinc-600 italic">No description provided.</span>}
                        </div>
                    </div>

                    {/* Subtasks */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Subtasks</span>
                            <span className="text-xs font-medium text-amber-500">{completedSubtasks}/{subtasks.length}</span>
                        </div>

                        {/* Progress bar */}
                        {subtasks.length > 0 && (
                            <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-amber-500 transition-all duration-500"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        )}

                        <div className="space-y-2">
                            {subtasks.map((subtask) => (
                                <div
                                    key={subtask.id}
                                    className="group flex items-center gap-3 p-3 rounded-xl bg-zinc-900/40 border border-zinc-800/50 hover:bg-zinc-900 transition-colors"
                                >
                                    <button
                                        onClick={() => handleToggleSubtask(subtask.id, subtask.isCompleted)}
                                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${subtask.isCompleted ? 'bg-amber-500 border-amber-500 text-black' : 'border-zinc-600 hover:border-amber-500 text-transparent hover:text-amber-500/20'
                                            }`}
                                    >
                                        <Check size={12} strokeWidth={3} />
                                    </button>
                                    <span className={`flex-1 text-sm transition-colors ${subtask.isCompleted ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                                        {subtask.title}
                                    </span>
                                    <button
                                        onClick={() => handleDeleteSubtask(subtask.id)}
                                        className="opacity-0 group-hover:opacity-100 p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <form onSubmit={handleAddSubtask} className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Add a subtask..."
                                className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                                value={newSubtask}
                                onChange={(e) => setNewSubtask(e.target.value)}
                                disabled={isSaving}
                            />
                            <button
                                type="submit"
                                disabled={isSaving || !newSubtask.trim()}
                                className="p-2 bg-zinc-800 hover:bg-amber-500 hover:text-black text-zinc-400 rounded-xl transition-colors disabled:opacity-50 disabled:hover:bg-zinc-800 disabled:hover:text-zinc-400"
                            >
                                <Plus size={20} />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="border-t border-zinc-800 p-6 bg-zinc-950/90 backdrop-blur-md">
                    <button
                        onClick={toggleMainTaskStatus}
                        className={`w-full py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-all shadow-lg ${task.status === "COMPLETED"
                                ? "bg-zinc-800 text-white hover:bg-zinc-700"
                                : "bg-emerald-500 text-black hover:bg-emerald-600 shadow-emerald-500/20"
                            }`}
                    >
                        <CheckCircle size={18} />
                        {task.status === "COMPLETED" ? "Mark as Pending" : "Complete Task"}
                    </button>
                </div>
            </div>
        </div>
    );
}
