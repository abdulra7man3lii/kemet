'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    Users,
    Settings,
    LogOut,
    CheckSquare,
    MessageSquare,
    Palette,
    Eraser,
    Shield,
    Mail,
    Globe,
    Calendar as CalendarIcon,
    HardDrive,
    List,
    DollarSign,
    ChevronDown,
    ChevronRight,
    PieChart
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface NavItem {
    name: string;
    href: string;
    icon: any;
    roles?: string[];
    permission?: string;
}

interface NavGroup {
    group: string;
    items: NavItem[];
    roles?: string[];
}

const navigationGroups: NavGroup[] = [
    {
        group: 'Main',
        items: [
            { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        ]
    },
    {
        group: 'Platform Admin',
        items: [
            { name: 'Organization Manager', href: '/admin', icon: Globe },
        ],
        roles: ['SUPER_ADMIN']
    },
    {
        group: 'Marketing Engine',
        items: [
            { name: 'WhatsApp', href: '/dashboard/marketing/whatsapp', icon: MessageSquare },
        ],
        roles: ['ORG_ADMIN', 'SUPER_ADMIN']
    },
    {
        group: 'CRM Operations',
        items: [
            { name: 'Leads', href: '/dashboard/customers', icon: Users, permission: 'read:customer' },
            { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
            { name: 'Data Laundry', href: '/dashboard/laundry/contacts', icon: Eraser, permission: 'read:laundry' },
        ]
    },
    {
        group: 'Business Hub',
        items: [
            { name: 'Team Hub', href: '/dashboard/team', icon: Shield, permission: 'read:team' },
        ],
    }
];

const secondaryNavigation = [
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function Sidebar({ className, onItemClick }: { className?: string, onItemClick?: () => void }) {
    const pathname = usePathname();
    const { logout, user } = useAuth();

    // Filter groups and items based on role or permissions
    const filteredGroups = navigationGroups.map(group => {
        const userRole = user?.role || 'EMPLOYEE';
        const userPermissions = user?.permissions || [];
        const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'ORG_ADMIN';

        // Check group level access
        const hasGroupAccess = isAdmin || !group.roles || group.roles.includes(userRole);

        if (!hasGroupAccess) return { ...group, items: [] };

        return {
            ...group,
            items: group.items.filter(item => {
                // Admin roles see everything
                if (isAdmin) return true;

                // Check specific role requirement
                if (item.roles && !item.roles.includes(userRole)) return false;

                // Check dynamic permission requirement
                if (item.permission && !userPermissions.includes(item.permission)) {
                    // special case for manage:all
                    if (!userPermissions.includes('manage:all')) return false;
                }

                return true;
            })
        };
    }).filter(group => group.items.length > 0);

    return (
        <div className={cn("flex flex-col h-[calc(100vh-2rem)] my-4 ml-4 bg-[#0A0F1A]/80 backdrop-blur-2xl border border-[#1B2A40]/80 rounded-[2rem] w-[15.5rem] shadow-2xl relative z-50 overflow-hidden transition-all duration-300", className)}>
            <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/[0.02] to-transparent pointer-events-none" />
            <div className="flex items-center h-20 px-8 border-b border-[#1B2A40]/50 relative z-10">
                <div className="flex flex-col">
                    <span className="text-2xl font-black bg-gradient-to-r from-[#D4AF37] to-amber-200 bg-clip-text text-transparent tracking-tighter uppercase font-serif italic drop-shadow-sm">KEMET</span>
                    {user?.organizationName && (
                        <span className="text-[10px] font-bold text-[#8A93A5] uppercase tracking-widest truncate max-w-[180px] mt-0.5">
                            {user.organizationName}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto py-8 px-4 space-y-8 custom-scrollbar relative z-10">
                {filteredGroups.map((group) => (
                    <div key={group.group} className="space-y-4">
                        {group.group !== 'Main' && (
                            <h3 className="px-5 text-[10px] font-bold text-[#8A93A5] uppercase tracking-[0.2em] opacity-80">
                                {group.group}
                            </h3>
                        )}
                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 group relative overflow-hidden",
                                            isActive
                                                ? "bg-[#D4AF37]/10 text-[#D4AF37] shadow-[inset_0_1px_0_0_rgba(212,175,55,0.2)]"
                                                : "text-[#8A93A5] hover:bg-white/[0.03] hover:text-[#E6EAF0]"
                                        )}
                                        onClick={onItemClick}
                                    >
                                        {isActive && (
                                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-[#D4AF37] opacity-80 rounded-r-full shadow-[0_0_10px_2px_rgba(212,175,55,0.4)]" />
                                        )}
                                        <item.icon className={cn(
                                            "mr-4 h-5 w-5 transition-transform duration-300 group-hover:scale-110",
                                            isActive ? "text-[#D4AF37]" : "text-[#8A93A5] group-hover:text-[#E6EAF0]"
                                        )} />
                                        <span className="tracking-tight">{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="border-t border-[#1B2A40]/50 p-4 space-y-2 relative z-10">
                {secondaryNavigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-300",
                                isActive
                                    ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 shadow-[inset_0_1px_0_0_rgba(212,175,55,0.1)]"
                                    : "text-[#8A93A5] hover:bg-white/[0.03] hover:text-white border border-transparent"
                            )}
                            onClick={onItemClick}
                        >
                            <item.icon className="h-5 w-5 mr-4" />
                            {item.name}
                        </Link>
                    );
                })}
                <button
                    onClick={() => {
                        if (onItemClick) onItemClick();
                        logout();
                    }}
                    className="flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-300 w-full text-[#8A93A5] hover:bg-red-950/30 hover:text-red-400 border border-transparent shadow-[inset_0_1px_0_0_rgba(255,255,255,0)] hover:shadow-[inset_0_1px_0_0_rgba(220,38,38,0.2)]"
                >
                    <LogOut className="h-5 w-5 mr-4" />
                    Logout
                </button>
            </div>
        </div>
    );
}
