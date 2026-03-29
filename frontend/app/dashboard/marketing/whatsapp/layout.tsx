'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Send,
    Layers,
    Phone,
    Settings,
    BarChart3
} from 'lucide-react';

export default function WhatsAppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const navItems = [
        { label: 'OVERVIEW', href: '/dashboard/marketing/whatsapp', icon: LayoutDashboard },
        { label: 'CAMPAIGNS', href: '/dashboard/marketing/whatsapp/campaigns', icon: Send },
        { label: 'TEMPLATES', href: '/dashboard/marketing/whatsapp/templates', icon: Layers },
        { label: 'NUMBERS', href: '/dashboard/marketing/whatsapp/accounts', icon: Phone },
        { label: 'ANALYTICS', href: '/dashboard/marketing/whatsapp/analytics', icon: BarChart3 },
    ];

    return (
        <div className="min-h-screen bg-[#070B14] text-white p-4 md:p-10">
            <div className="max-w-[1600px] mx-auto space-y-10">
                {/* Header & Sub-Nav */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 bg-[#0E1624]/60 p-8 rounded-[2.5rem] border border-[#1B2A40] backdrop-blur-xl">
                    <div className="flex items-center gap-6">
                        <div className="h-16 w-16 bg-gradient-to-br from-[#D4AF37] to-[#B8860B] rounded-3xl flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.2)]">
                            <Send className="h-8 w-8 text-[#070B14]" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black italic tracking-tighter bg-gradient-to-r from-white via-[#8A93A5] to-[#40495A] bg-clip-text text-transparent uppercase font-serif">Meta Nexus</h1>
                            <p className="text-[#8A93A5] text-[10px] font-black uppercase tracking-[0.5em] mt-2 opacity-60">Advanced WhatsApp Intelligence Protocol</p>
                        </div>
                    </div>

                    <nav className="flex items-center gap-2 bg-[#070B14]/50 p-2 rounded-2xl border border-[#1B2A40]">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-6 py-3 rounded-xl text-[10px] font-black italic transition-all duration-300 ${isActive
                                            ? 'bg-[#D4AF37] text-[#070B14] shadow-lg shadow-yellow-600/20'
                                            : 'text-[#8A93A5] hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <Icon className={`h-4 w-4 ${isActive ? 'text-[#070B14]' : 'text-[#D4AF37]'}`} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Main Content Area */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                    {children}
                </div>
            </div>
        </div>
    );
}
