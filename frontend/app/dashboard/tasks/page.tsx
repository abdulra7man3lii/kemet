"use client";

import { useEffect, useState } from "react";
import {
    CheckCircle,
    Clock,
    Plus,
    User as UserIcon,
    Calendar as CalendarIcon,
    MoreVertical,
    Check,
    LayoutGrid,
    List
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { DragDropContext, Draggable, DropResult } from "react-beautiful-dnd";
import { StrictModeDroppable } from "@/components/tasks/StrictModeDroppable";
import TaskDetailsPanel from "@/components/tasks/TaskDetailsPanel";

const KANBAN_COLUMNS = [
    { id: "PENDING", title: "Pending" },
    { id: "IN_PROGRESS", title: "In Progress" },
    { id: "REVIEW", title: "Review" },
    { id: "COMPLETED", title: "Completed" },
];

export default function TasksPage() {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [viewMode, setViewMode] = useState<"list" | "board">("board");
    const [showNewTask, setShowNewTask] = useState(false);
    const [selectedTask, setSelectedTask] = useState<any | null>(null);
    const [newTask, setNewTask] = useState({
        title: "",
        description: "",
        priority: "MEDIUM",
        dueDate: "",
        assignedToId: ""
    });
    const [users, setUsers] = useState<any[]>([]);

    useEffect(() => {
        fetchTasks();
        fetchUsers();
    }, []);

    const fetchTasks = async () => {
        try {
            const data = await api.get<any[]>("/tasks");
            setTasks(data);

            // Re-sync selected task if panel is open
            if (selectedTask) {
                const updated = data.find(t => t.id === selectedTask.id);
                if (updated) setSelectedTask(updated);
            }
        } catch (error) {
            toast.error("Failed to load tasks");
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const data = await api.get<any[]>("/auth/users");
            setUsers(data);
        } catch (error) {
            console.error("Failed to load users");
        }
    };

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = { ...newTask };
            if (!payload.dueDate) delete (payload as any).dueDate;
            if (!payload.assignedToId) delete (payload as any).assignedToId;
            if (!payload.description) delete (payload as any).description;

            await api.post("/tasks", payload);
            toast.success("Task created successfully");
            setShowNewTask(false);
            setNewTask({ title: "", description: "", priority: "MEDIUM", dueDate: "", assignedToId: "" });
            fetchTasks();
        } catch (error) {
            toast.error("Failed to create task");
        }
    };

    const toggleStatus = async (task: any, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        const newStatus = task.status === "COMPLETED" ? "PENDING" : "COMPLETED";
        try {
            await api.put(`/tasks/${task.id}`, { status: newStatus });
            fetchTasks();
        } catch (error) {
            toast.error("Failed to update task");
        }
    };

    const handleDragEnd = async (result: DropResult) => {
        if (!result.destination) return;
        const { source, destination, draggableId } = result;

        if (source.droppableId === destination.droppableId && source.index === destination.index) return;

        const sourceCol = source.droppableId;
        const destCol = destination.droppableId;

        let updatedTasksList: { id: number; order: number; status: string }[] = [];
        const newTasks = [...tasks];

        const sourceTasks = newTasks.filter(t => t.status === sourceCol).sort((a, b) => a.order - b.order);
        const destTasks = sourceCol === destCol ? sourceTasks : newTasks.filter(t => t.status === destCol).sort((a, b) => a.order - b.order);

        const [movedTask] = sourceTasks.splice(source.index, 1);
        movedTask.status = destCol;
        destTasks.splice(destination.index, 0, movedTask);

        if (sourceCol === destCol) {
            sourceTasks.forEach((t, i) => { t.order = i; updatedTasksList.push({ id: t.id, order: i, status: sourceCol }); });
        } else {
            sourceTasks.forEach((t, i) => { t.order = i; updatedTasksList.push({ id: t.id, order: i, status: sourceCol }); });
            destTasks.forEach((t, i) => { t.order = i; updatedTasksList.push({ id: t.id, order: i, status: destCol }); });
        }

        // Optimistic State Update
        setTasks(newTasks.map(t => {
            const update = updatedTasksList.find(ut => ut.id === t.id);
            if (update) {
                return { ...t, order: update.order, status: update.status };
            }
            return t;
        }));

        try {
            await api.put('/tasks/reorder', { tasks: updatedTasksList });
        } catch (err) {
            toast.error("Failed to save task order");
            fetchTasks(); // reverting on failure
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "URGENT": return "text-red-500 bg-red-500/10 border-red-500/20";
            case "HIGH": return "text-orange-500 bg-orange-500/10 border-orange-500/20";
            case "MEDIUM": return "text-amber-500 bg-amber-500/10 border-amber-500/20";
            default: return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
        }
    };

    const filteredTasks = tasks.filter(t => {
        if (filter === "all") return true;
        if (filter === "completed") return t.status === "COMPLETED";
        if (filter === "pending") return t.status !== "COMPLETED";
        return true;
    });

    const renderTaskCard = (task: any) => {
        const subtasksTotal = task.subtasks?.length || 0;
        const subtasksDone = task.subtasks?.filter((s: any) => s.isCompleted).length || 0;

        return (
            <div
                onClick={() => setSelectedTask(task)}
                className={`group bg-zinc-900/60 border transition-all duration-300 rounded-2xl p-4 flex flex-col gap-3 cursor-pointer ${task.status === 'COMPLETED' ? 'border-zinc-800/50 opacity-60' : 'border-zinc-800 hover:border-amber-500/50 hover:bg-zinc-800/80'
                    }`}
            >
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2 max-w-[80%]">
                        <button
                            onClick={(e) => toggleStatus(task, e)}
                            className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${task.status === 'COMPLETED'
                                    ? 'bg-amber-500 border-amber-500 text-black'
                                    : 'border-zinc-700 group-hover:border-amber-500'
                                }`}
                        >
                            {task.status === 'COMPLETED' && <Check size={14} strokeWidth={3} />}
                        </button>
                        <h3 className={`text-base font-medium truncate ${task.status === 'COMPLETED' ? 'line-through text-zinc-500' : 'text-zinc-100'}`}>
                            {task.title}
                        </h3>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-auto">
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                    </span>
                    {subtasksTotal > 0 && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-400 flex items-center gap-1">
                            <CheckCircle size={10} />
                            {subtasksDone}/{subtasksTotal}
                        </span>
                    )}
                    {task.assignedTo && (
                        <div className="flex items-center gap-1 text-[11px] text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded ml-auto">
                            <UserIcon size={10} />
                            <span className="truncate max-w-[80px]">{task.assignedTo.name.split(' ')[0]}</span>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="p-8 h-full flex flex-col max-w-7xl mx-auto animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 shrink-0">
                <div>
                    <h1 className="text-4xl font-light tracking-tight text-white mb-2">
                        KEMET <span className="text-amber-500 font-medium">TASKS</span>
                    </h1>
                    <p className="text-zinc-400">Streamline your workflow with royal precision.</p>
                </div>

                <div className="flex items-center gap-4">
                    {/* View Toggle */}
                    <div className="flex bg-zinc-900/80 p-1 rounded-xl border border-zinc-800">
                        <button
                            onClick={() => setViewMode("board")}
                            className={`p-2 rounded-lg flex items-center gap-2 transition-all ${viewMode === "board" ? "bg-amber-500 text-black shadow-lg" : "text-zinc-400 hover:text-white"
                                }`}
                        >
                            <LayoutGrid size={18} />
                            <span className="text-sm font-medium pr-1 hidden sm:inline">Board</span>
                        </button>
                        <button
                            onClick={() => setViewMode("list")}
                            className={`p-2 rounded-lg flex items-center gap-2 transition-all ${viewMode === "list" ? "bg-amber-500 text-black shadow-lg" : "text-zinc-400 hover:text-white"
                                }`}
                        >
                            <List size={18} />
                            <span className="text-sm font-medium pr-1 hidden sm:inline">List</span>
                        </button>
                    </div>

                    <button
                        onClick={() => setShowNewTask(true)}
                        className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black px-5 py-2.5 rounded-xl font-medium transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-amber-500/20"
                    >
                        <Plus size={18} />
                        <span className="hidden sm:inline">New Command</span>
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 min-h-[500px]">
                {loading ? (
                    <div className="flex gap-4 h-full">
                        {Array(4).fill(0).map((_, i) => (
                            <div key={i} className="flex-1 bg-zinc-900/30 rounded-2xl animate-pulse border border-zinc-800/50" />
                        ))}
                    </div>
                ) : viewMode === "board" ? (
                    /* Kanban Board View */
                    <DragDropContext onDragEnd={handleDragEnd}>
                        <div className="flex gap-6 h-full overflow-x-auto pb-4 custom-scrollbar">
                            {KANBAN_COLUMNS.map((column) => {
                                const columnTasks = filteredTasks
                                    .filter(t => t.status === column.id)
                                    .sort((a, b) => a.order - b.order);

                                return (
                                    <div key={column.id} className="flex-shrink-0 w-80 flex flex-col bg-zinc-900/30 rounded-3xl border border-zinc-800/60 overflow-hidden">
                                        <div className="p-4 border-b border-zinc-800/60 bg-zinc-900/50 flex items-center justify-between">
                                            <h3 className="font-medium text-zinc-300">{column.title}</h3>
                                            <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-full">{columnTasks.length}</span>
                                        </div>
                                        <StrictModeDroppable droppableId={column.id}>
                                            {(provided, snapshot) => (
                                                <div
                                                    {...provided.droppableProps}
                                                    ref={provided.innerRef}
                                                    className={`flex-1 p-3 space-y-3 overflow-y-auto min-h-[150px] transition-colors ${snapshot.isDraggingOver ? "bg-amber-500/5" : ""
                                                        }`}
                                                >
                                                    {columnTasks.map((task, index) => (
                                                        <Draggable key={task.id.toString()} draggableId={task.id.toString()} index={index}>
                                                            {(provided, snapshot) => (
                                                                <div
                                                                    ref={provided.innerRef}
                                                                    {...provided.draggableProps}
                                                                    {...provided.dragHandleProps}
                                                                    style={{ ...provided.draggableProps.style }}
                                                                >
                                                                    {renderTaskCard(task)}
                                                                </div>
                                                            )}
                                                        </Draggable>
                                                    ))}
                                                    {provided.placeholder}
                                                </div>
                                            )}
                                        </StrictModeDroppable>
                                    </div>
                                );
                            })}
                        </div>
                    </DragDropContext>
                ) : (
                    /* List View */
                    <div className="space-y-4 max-w-4xl">
                        <div className="flex gap-2 bg-zinc-900/50 p-1 rounded-xl w-fit border border-zinc-800 mb-6">
                            {["all", "pending", "completed"].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-6 py-2 rounded-lg capitalize transition-all text-sm ${filter === f ? "bg-amber-500 text-black font-medium shadow-lg" : "text-zinc-400 hover:text-white"
                                        }`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                        {filteredTasks.length === 0 ? (
                            <div className="py-20 text-center border-2 border-dashed border-zinc-800 rounded-3xl">
                                <div className="bg-zinc-900/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-500">
                                    <CheckCircle size={32} />
                                </div>
                                <h3 className="text-lg font-medium text-white mb-1">No tasks found</h3>
                                <p className="text-zinc-500 text-sm">You are all caught up.</p>
                            </div>
                        ) : (
                            filteredTasks.map((task) => (
                                <div key={task.id}>{renderTaskCard(task)}</div>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* Task Details Drawer */}
            {selectedTask && (
                <TaskDetailsPanel
                    task={selectedTask}
                    users={users}
                    onClose={() => setSelectedTask(null)}
                    onRefresh={fetchTasks}
                />
            )}

            {/* New Task Dialog */}
            {showNewTask && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-zinc-950 border border-zinc-800 w-full max-w-xl rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-300">
                        <h2 className="text-2xl font-light text-white mb-6">Create New <span className="text-amber-500">Command</span></h2>
                        <form onSubmit={handleCreateTask} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm text-zinc-400 ml-1">Task Title</label>
                                <input
                                    className="w-full bg-black/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors"
                                    placeholder="Enter task title..."
                                    value={newTask.title}
                                    onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-zinc-400 ml-1">Description</label>
                                <textarea
                                    className="w-full bg-black/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors h-24 resize-none"
                                    placeholder="Add more details..."
                                    value={newTask.description}
                                    onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm text-zinc-400 ml-1">Priority</label>
                                    <select
                                        className="w-full bg-black/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors appearance-none"
                                        value={newTask.priority}
                                        onChange={e => setNewTask({ ...newTask, priority: e.target.value })}
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                        <option value="URGENT">Urgent</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-zinc-400 ml-1">Assign To</label>
                                    <select
                                        className="w-full bg-black/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors appearance-none"
                                        value={newTask.assignedToId}
                                        onChange={e => setNewTask({ ...newTask, assignedToId: e.target.value })}
                                    >
                                        <option value="">Me (Default)</option>
                                        {users.map(u => (
                                            <option key={u.id} value={u.id}>{u.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-zinc-400 ml-1">Due Date</label>
                                <input
                                    type="date"
                                    className="w-full bg-black/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors"
                                    value={newTask.dueDate}
                                    onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-4 pt-4 border-t border-zinc-800/50">
                                <button
                                    type="button"
                                    onClick={() => setShowNewTask(false)}
                                    className="flex-1 px-6 py-3.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-black px-6 py-3.5 rounded-xl font-medium transition-all shadow-lg shadow-amber-500/20"
                                >
                                    Enact Command
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
