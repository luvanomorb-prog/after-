import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoTimeOutline, IoHomeOutline, IoPersonOutline, IoGitBranchOutline, IoChatbubbleOutline } from 'react-icons/io5';

const navItems = [
  { path: '/', label: 'Home', icon: IoHomeOutline },
  { path: '/onboarding', label: 'Profile', icon: IoPersonOutline },
  { path: '/simulation', label: 'Simulation', icon: IoGitBranchOutline },
  { path: '/temporal-dna', label: 'Temporal DNA', icon: IoTimeOutline },
  { path: '/possible-selves', label: 'Possible Selves', icon: IoGitBranchOutline },
  { path: '/future', label: 'Future Self', icon: IoChatbubbleOutline },
];

const Layout = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#070709] text-slate-100 font-sans selection:bg-purple-500/30" dir="rtl">
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] rounded-full bg-purple-900/10 blur-[120px]" />
        <div className="absolute bottom-[-30%] right-[-20%] w-[500px] h-[500px] rounded-full bg-blue-900/10 blur-[100px]" />
      </div>
      <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4 bg-[#070709]/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3" aria-label="AFTER home">
            <motion.div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-center" whileHover={{ scale: 1.08 }}>
              <IoTimeOutline className="text-white text-xl" />
            </motion.div>
            <span className="text-xl font-bold text-white tracking-tight">AFTER</span>
          </Link>
          <nav className="flex items-center gap-1 overflow-x-auto" aria-label="Primary navigation">
            {navItems.map(({ path, label, icon: Icon }) => {
              const isActive = location.pathname === path;
              return <Link key={path} to={path} aria-current={isActive ? 'page' : undefined} className={`relative shrink-0 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm transition-all duration-300 ${isActive ? 'text-white bg-purple-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}>
                <span className="flex items-center gap-2"><Icon className="text-base" /><span className="hidden lg:inline">{label}</span></span>
                {isActive && <motion.span className="absolute inset-0 rounded-full border border-purple-500/30" layoutId="navActive" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />}
              </Link>;
            })}
          </nav>
        </div>
      </header>
      <main className="pt-24 pb-16 px-4 max-w-6xl mx-auto relative z-10"><Outlet /></main>
      <footer className="border-t border-slate-800/50 py-6 px-4 relative z-10"><div className="max-w-6xl mx-auto text-center text-xs text-slate-500">AFTER — personal temporal intelligence. Simulations describe possible paths, not predictions.</div></footer>
    </div>
  );
};

export default Layout;
