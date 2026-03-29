'use client';

import { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Search, User, Briefcase, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [results, setResults] = useState<{ customers: any[], users: any[] }>({ customers: [], users: [] });
    const router = useRouter();

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((open) => !open);
            }
        };
        const openEvent = () => setOpen(true);

        document.addEventListener('keydown', down);
        document.addEventListener('open-cmd-k', openEvent);

        return () => {
            document.removeEventListener('keydown', down);
            document.removeEventListener('open-cmd-k', openEvent);
        };
    }, []);

    useEffect(() => {
        if (!search) {
            setResults({ customers: [], users: [] });
            return;
        }

        const fetchResults = async () => {
            try {
                const data = await api.get<{ customers: any[], users: any[] }>(`/search?q=${encodeURIComponent(search)}`);
                setResults(data);
            } catch (error) {
                console.error("Search failed", error);
            }
        };

        const timer = setTimeout(() => {
            fetchResults();
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const onSelectCustomer = (id: number) => {
        setOpen(false);
        router.push(`/dashboard/customers/${id}`);
    };

    const onSelectUser = (id: number) => {
        setOpen(false);
        router.push(`/dashboard/team`);
    };

    return (
        <Command.Dialog
            open={open}
            onOpenChange={setOpen}
            label="Global Command Menu"
            className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-[#070B14]/80 backdrop-blur-sm px-4"
        >
            <div className="w-full max-w-2xl bg-[#0E1624] border border-[#1B2A40] rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center border-b border-[#1B2A40] px-4">
                    <Search className="h-5 w-5 text-[#8A93A5] mr-2" />
                    <Command.Input
                        value={search}
                        onValueChange={setSearch}
                        placeholder="Search leads, users, companies..."
                        className="flex-1 w-full bg-transparent text-[#E6EAF0] py-4 outline-none placeholder:text-[#8A93A5]"
                    />
                    <div className="text-[10px] font-mono bg-[#1B2A40] text-[#8A93A5] px-1.5 py-0.5 rounded shadow-sm border border-[#2a3f5a]">ESC</div>
                </div>

                <Command.List className="max-h-[400px] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-[#1B2A40]">
                    {!search && <Command.Empty className="py-6 text-center text-sm text-[#8A93A5]">Type a command or search...</Command.Empty>}
                    {search && results.customers?.length === 0 && results.users?.length === 0 && (
                        <Command.Empty className="py-6 text-center text-sm text-[#8A93A5]">No results found.</Command.Empty>
                    )}

                    {results.customers?.length > 0 && (
                        <Command.Group heading="Leads & Customers" className="text-xs font-bold text-[#8A93A5] px-2 py-1 mb-2">
                            {results.customers.map((c) => (
                                <Command.Item
                                    key={`cust-${c.id}`}
                                    onSelect={() => onSelectCustomer(c.id)}
                                    className="flex items-center gap-3 px-3 py-2 text-sm text-[#E6EAF0] cursor-pointer rounded-lg hover:bg-[#1B2A40] aria-selected:bg-[#1B2A40]"
                                >
                                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#1B2A40] text-[#D4AF37]">
                                        {c.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold truncate">{c.name}</p>
                                        <div className="flex items-center gap-2 text-[10px] text-[#8A93A5] mt-0.5">
                                            {c.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{c.email}</span>}
                                            {c.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>}
                                            {c.company && <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{c.company}</span>}
                                        </div>
                                    </div>
                                    {c.status && (
                                        <span className="text-[10px] px-2 py-1 bg-[#111C2E] border border-[#1B2A40] rounded text-yellow-500 font-bold uppercase">
                                            {c.status}
                                        </span>
                                    )}
                                </Command.Item>
                            ))}
                        </Command.Group>
                    )}

                    {results.users?.length > 0 && (
                        <Command.Group heading="Team Members" className="text-xs font-bold text-[#8A93A5] px-2 py-1 mb-2 mt-4">
                            {results.users.map((u) => (
                                <Command.Item
                                    key={`user-${u.id}`}
                                    onSelect={() => onSelectUser(u.id)}
                                    className="flex items-center gap-3 px-3 py-2 text-sm text-[#E6EAF0] cursor-pointer rounded-lg hover:bg-[#1B2A40] aria-selected:bg-[#1B2A40]"
                                >
                                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-white">
                                        <User className="h-4 w-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold truncate">{u.name}</p>
                                        <p className="text-[10px] text-[#8A93A5] truncate">{u.email}</p>
                                    </div>
                                    <span className="text-[10px] px-2 py-1 bg-[#D4AF37]/10 text-[#D4AF37] rounded font-black italic border border-[#D4AF37]/20 uppercase">
                                        {u.role?.name?.replace('_', ' ')}
                                    </span>
                                </Command.Item>
                            ))}
                        </Command.Group>
                    )}
                </Command.List>
            </div>
        </Command.Dialog>
    );
}

export function CommandPaletteTrigger() {
    return (
        <button
            type="button"
            className="w-full flex items-center bg-[#111C2E] border border-[#1B2A40] hover:border-[#D4AF37]/50 rounded-lg px-3 py-2 text-[#8A93A5] hover:text-[#E6EAF0] transition-all group"
            onClick={() => document.dispatchEvent(new CustomEvent('open-cmd-k'))}
        >
            <Search className="mr-2 h-4 w-4 group-hover:text-[#D4AF37] transition-colors" />
            <span className="text-sm">Search engine...</span>
            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-[#1B2A40] bg-[#0E1624] px-1.5 font-mono text-[10px] font-medium text-[#8A93A5] ml-auto">
                <span className="text-xs">⌘</span>K
            </kbd>
        </button>
    );
}
