import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';

const AdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-neo-bg text-white">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="lg:ml-72 min-h-screen relative z-0">
                {/* Mobile Header */}
                <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/5 bg-neo-panel/80 px-4 py-3 backdrop-blur-xl lg:hidden">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-neo-bg text-white transition hover:bg-white/5"
                        aria-label="Open sidebar"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="min-w-0">
                        <h1 className="truncate text-base font-black tracking-wide text-white">
                            Smart City
                        </h1>
                        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-soft-purple">
                            Plateforme
                        </p>
                    </div>
                </header>

                {/* Cyberpunk Grid Background decoration */}
                <div className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(rgba(149,140,232,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(149,140,232,0.03)_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_70%,transparent_110%)]" />
                
                {/* Glow orbs */}
                <div className="pointer-events-none fixed top-[-10%] left-[-10%] -z-10 h-[40%] w-[40%] rounded-2xl bg-soft-purple/5 blur-[120px]" />
                <div className="pointer-events-none fixed bottom-[-10%] right-[-10%] -z-10 h-[40%] w-[40%] rounded-2xl bg-light-blue/5 blur-[120px]" />

                <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;