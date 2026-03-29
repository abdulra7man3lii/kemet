'use client';

import { Sidebar } from '@/components/sidebar';
import { Header } from '@/components/header';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, isLoading, isAuthenticated } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                router.push('/login');
            } else if (user?.role === 'EMPLOYEE') {
                const restrictedPaths = [
                    '/dashboard/marketing'
                ];
                if (restrictedPaths.some(path => pathname.startsWith(path))) {
                    router.push('/dashboard');
                }
            }
        }
    }, [isLoading, isAuthenticated, user, router, pathname]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
            </div>
        );
    }

    if (!isAuthenticated) return null;

    return (
        <div className="flex min-h-screen bg-[#030509] relative overflow-hidden text-slate-200 selection:bg-[#D4AF37]/30">
            {/* Luxury Ambient Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-[#D4AF37]/[0.04] rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-[#111C2E]/40 rounded-full blur-[100px] pointer-events-none" />

            {/* Subtle Grid overlay for texture */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTE5IDE5TDAgMTlMMCAwIiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjU1LCAyNTUsIDI1NSLCAwLjAxNSkiIHN0cm9rZS13aWR0aD0iMSIvPjwvc3ZnPg==')] pointer-events-none opacity-60" />

            {/* Desktop Sidebar */}
            <Sidebar className="hidden lg:flex fixed inset-y-0" />

            {/* Main Content Area */}
            <div className="flex flex-col flex-1 lg:pl-[17.5rem] relative z-10 transition-all duration-300">
                <Header />
                <main className="flex-1 p-4 lg:pl-0 lg:pr-4 overflow-auto pb-4">
                    <div className="bg-[#0A0F1A]/70 backdrop-blur-3xl border border-[#1B2A40]/80 rounded-[1.5rem] lg:rounded-[2rem] min-h-[calc(100vh-6.5rem)] shadow-2xl overflow-hidden relative transition-all duration-300">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.015] to-transparent pointer-events-none" />
                        <div className="p-3 sm:p-6 lg:p-8 relative z-10 h-full">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
