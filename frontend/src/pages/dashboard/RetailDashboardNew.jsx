import { memo } from 'react'

const dashboardHtml = `<!DOCTYPE html>

<html lang="en"><head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>FinSight AI - Retail Investor Dashboard</title>
<script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&amp;family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;700&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet"/>
<script id="tailwind-config">
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    colors: {
                        "error": "#ba1a1a",
                        "inverse-surface": "#213145",
                        "tertiary": "#006a60",
                        "background": "#F4F7FB",
                        "on-primary-fixed-variant": "#005145",
                        "primary-fixed": "#68fadd",
                        "on-primary-container": "#00473c",
                        "surface-container": "#e5eeff",
                        "surface-container-low": "#eff4ff",
                        "tertiary-fixed-dim": "#67d9c9",
                        "surface-dim": "#cbdbf5",
                        "secondary": "#4f5e84",
                        "surface-container-highest": "#d3e4fe",
                        "on-secondary-container": "#4a597f",
                        "on-secondary-fixed-variant": "#37466b",
                        "on-error": "#ffffff",
                        "on-surface": "#0b1c30",
                        "surface-bright": "#f8f9ff",
                        "on-background": "#0b1c30",
                        "on-surface-variant": "#3c4a46",
                        "surface-container-lowest": "#ffffff",
                        "surface-container-high": "#dce9ff",
                        "inverse-on-surface": "#eaf1ff",
                        "secondary-container": "#c2d1fd",
                        "secondary-fixed-dim": "#b7c6f2",
                        "on-tertiary-fixed": "#00201c",
                        "error-container": "#ffdad6",
                        "secondary-fixed": "#dae2ff",
                        "surface-variant": "#d3e4fe",
                        "tertiary-container": "#46bbac",
                        "on-tertiary-fixed-variant": "#005048",
                        "inverse-primary": "#44ddc1",
                        "primary-container": "#00bfa5",
                        "on-primary": "#ffffff",
                        "primary-fixed-dim": "#44ddc1",
                        "on-secondary-fixed": "#091a3d",
                        "on-error-container": "#93000a",
                        "on-primary-fixed": "#00201a",
                        "on-tertiary-container": "#00473f",
                        "primary": "#006b5c",
                        "on-tertiary": "#ffffff",
                        "on-secondary": "#ffffff",
                        "outline": "#6c7a76",
                        "surface": "#f8f9ff",
                        "tertiary-fixed": "#85f6e5",
                        "surface-tint": "#006b5c",
                        "outline-variant": "#bbcac4"
                    },
                    fontFamily: {
                        "headline": ["Sora"],
                        "body": ["Inter"],
                        "label": ["Inter"],
                        "mono": ["JetBrains Mono"]
                    },
                    borderRadius: {"DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px"},
                },
            },
        }
    </script>
<style>
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .glass-nav {
            background: rgba(255, 255, 255, 0.8);
            backdrop-filter: blur(20px);
        }
        @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
        }
        .animate-marquee {
            display: inline-flex;
            animation: marquee 30s linear infinite;
        }
        .animate-marquee:hover {
            animation-play-state: paused;
        }
    </style>
</head>
<body class="bg-[#F4F7FB] font-body text-on-surface">
<!-- TopNavBar -->
<nav class="fixed top-0 w-full h-16 bg-white/80 backdrop-blur-xl z-50 flex justify-between items-center px-6 shadow-sm border-b border-outline-variant/20">
<div class="flex items-center gap-8">
<div class="text-2xl font-bold tracking-tight text-[#0B1C3F] font-headline flex items-center gap-2">
<span class="material-symbols-outlined text-primary-container" style="font-variation-settings: 'FILL' 1;">insights</span>
            FinSight AI
        </div>
<!-- Search on Left -->
<div class="relative flex items-center">
<input class="w-[400px] h-10 pl-10 pr-24 rounded-full bg-surface-container-low border-none focus:ring-2 focus:ring-primary-container/20 text-sm font-body" placeholder="Search markets or ask anything..." type="text"/>
<span class="material-symbols-outlined absolute left-3 text-outline text-xl">search</span>
<button class="absolute right-1.5 bg-primary-container text-on-primary px-3 py-1 rounded-full text-xs font-bold font-headline flex items-center gap-1 transition-all hover:scale-95 active:scale-90 duration-200">
<span class="material-symbols-outlined text-sm">smart_toy</span>
                Ask AI
            </button>
</div>
</div>
<!-- Navigation Links -->
<div class="hidden lg:flex items-center gap-8">
<a class="text-[#00BFA5] font-semibold border-b-2 border-[#00BFA5] h-16 flex items-center px-2" href="#">Retail</a>
<a class="text-slate-500 hover:text-[#0B1C3F] transition-colors h-16 flex items-center px-2" href="#">Advisor</a>
<a class="text-slate-500 hover:text-[#0B1C3F] transition-colors h-16 flex items-center px-2" href="#">PM</a>
</div>
<div class="flex items-center gap-4">
<!-- Notification Action -->
<button class="p-2 hover:bg-slate-50 transition-all rounded-full relative scale-100 hover:scale-95 active:scale-90">
<span class="material-symbols-outlined text-outline">notifications</span>
<span class="absolute top-2 right-2 w-2 h-2 bg-error rounded-full"></span>
</button>
<!-- Settings Action -->
<button class="p-2 hover:bg-slate-50 transition-all rounded-full scale-100 hover:scale-95 active:scale-90">
<span class="material-symbols-outlined text-outline">settings</span>
</button>
<!-- Role Switcher (from source, styled) -->
<button class="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-outline-variant/40 hover:bg-slate-50 transition-all">
<span class="material-symbols-outlined text-sm">home</span>
<span class="text-sm font-semibold">Retail Investor</span>
<span class="material-symbols-outlined text-sm">expand_more</span>
</button>
<!-- Profile Avatar -->
<div class="flex items-center gap-3 pl-4 border-l border-outline-variant/40">
<div class="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-on-primary font-bold font-headline text-sm ring-2 ring-primary-container/20">JD</div>
</div>
</div>
</nav>
<!-- SideNavBar -->
<aside class="fixed left-0 top-16 h-[calc(100vh-64px)] w-64 bg-[#F4F7FB] flex flex-col py-8 px-4 gap-4 overflow-y-auto z-40">
<div class="mb-4">
<h2 class="font-headline font-bold text-[#0B1C3F] text-lg px-2">Welcome back</h2>
<div class="mt-4 p-4 rounded-xl bg-white shadow-sm border-l-4 border-primary-container">
<p class="text-[10px] uppercase tracking-wider text-outline font-bold">Portfolio: +2.4%</p>
<p class="font-mono font-bold text-lg text-[#0B1C3F]">₹4,82,350</p>
<div class="flex items-center gap-1 text-[10px] text-tertiary mt-1">
<span class="material-symbols-outlined text-xs">trending_up</span>
                +1.2% Today
            </div>
</div>
</div>
<nav class="flex-1 space-y-2">
<a class="bg-white text-primary-container border-l-4 border-primary-container rounded-lg shadow-sm font-bold flex items-center px-4 py-3 transition-transform duration-200 hover:translate-x-1" href="#">
<span class="material-symbols-outlined mr-3">dashboard</span>
<span class="text-xs font-bold tracking-wider uppercase font-label">Overview</span>
</a>
<a class="text-slate-600 hover:bg-white/50 flex items-center px-4 py-3 rounded-lg transition-transform duration-200 hover:translate-x-1" href="#">
<span class="material-symbols-outlined mr-3">newspaper</span>
<span class="text-xs font-bold tracking-wider uppercase font-label">News Feed</span>
</a>
<a class="text-slate-600 hover:bg-white/50 flex items-center px-4 py-3 rounded-lg transition-transform duration-200 hover:translate-x-1" href="#">
<span class="material-symbols-outlined mr-3">smart_toy</span>
<span class="text-xs font-bold tracking-wider uppercase font-label">Ask AI</span>
</a>
<a class="text-slate-600 hover:bg-white/50 flex items-center px-4 py-3 rounded-lg transition-transform duration-200 hover:translate-x-1" href="#">
<span class="material-symbols-outlined mr-3">account_balance_wallet</span>
<span class="text-xs font-bold tracking-wider uppercase font-label">My Portfolio</span>
</a>
<a class="text-slate-600 hover:bg-white/50 flex items-center px-4 py-3 rounded-lg transition-transform duration-200 hover:translate-x-1" href="#">
<span class="material-symbols-outlined mr-3 text-secondary">notifications_active</span>
<span class="text-xs font-bold tracking-wider uppercase font-label">Alerts</span>
</a>
<a class="text-slate-600 hover:bg-white/50 flex items-center px-4 py-3 rounded-lg transition-transform duration-200 hover:translate-x-1" href="#">
<span class="material-symbols-outlined mr-3">settings</span>
<span class="text-xs font-bold tracking-wider uppercase font-label">Settings</span>
</a>
<!-- CTA -->
<div class="mt-8 px-2">
<button class="w-full bg-[#0B1C3F] text-white text-xs font-bold py-3 rounded-xl shadow-lg hover:brightness-110 transition-all">
                Upgrade to Pro
            </button>
</div>
</nav>
<!-- Footer Links -->
<div class="pt-6 border-t border-outline-variant/20 space-y-2">
<a class="text-slate-600 hover:bg-white/50 flex items-center px-4 py-2 rounded-lg transition-transform duration-200 hover:translate-x-1" href="#">
<span class="material-symbols-outlined mr-3 text-sm">help</span>
<span class="text-[10px] font-bold tracking-wider uppercase">Help Center</span>
</a>
<a class="text-slate-600 hover:bg-white/50 flex items-center px-4 py-2 rounded-lg transition-transform duration-200 hover:translate-x-1" href="#">
<span class="material-symbols-outlined mr-3 text-sm">logout</span>
<span class="text-[10px] font-bold tracking-wider uppercase">Logout</span>
</a>
</div>
</aside>
<!-- Market Ticker -->
<div class="fixed top-16 left-64 w-[calc(100%-256px)] h-8 bg-[#0B1C3F] flex items-center gap-8 whitespace-nowrap overflow-hidden px-4 z-40">
<div class="flex items-center gap-8 text-white font-mono text-xs animate-marquee">
<span class="flex items-center gap-2">NIFTY 50 <span class="text-primary-container">22,419.50 (+0.45%)</span></span>
<span class="flex items-center gap-2">SENSEX <span class="text-primary-container">73,876.82 (+0.38%)</span></span>
<span class="flex items-center gap-2">BANKNIFTY <span class="text-error">47,286.40 (-0.12%)</span></span>
<span class="flex items-center gap-2 text-white/60">USD/INR <span>83.12</span></span>
<span class="flex items-center gap-2 text-white/60">GOLD <span>71,450.00</span></span>
<span class="flex items-center gap-2 text-white/60">CRUDE OIL <span class="text-error">6,842.00 (-1.2%)</span></span>
</div>
</div>
<!-- Main Content -->
<main class="ml-64 mt-24 p-8 min-h-screen">
<!-- Row 1: Stat Cards -->
<div class="grid grid-cols-4 gap-6 mb-8">
<div class="bg-white p-5 rounded-xl border border-outline-variant/20 hover:shadow-lg transition-all duration-200">
<div class="flex justify-between items-start mb-2">
<span class="text-xs font-bold text-outline uppercase tracking-wider">Nifty 50</span>
<span class="text-[10px] bg-tertiary/10 text-tertiary px-2 py-0.5 rounded-full font-bold">+1.4%</span>
</div>
<h3 class="font-mono text-2xl font-bold text-[#0B1C3F]">22,419.50</h3>
<div class="h-10 mt-3 flex items-end gap-1">
<div class="w-full bg-tertiary/10 h-4 rounded-sm"></div>
<div class="w-full bg-tertiary/20 h-6 rounded-sm"></div>
<div class="w-full bg-tertiary/40 h-8 rounded-sm"></div>
<div class="w-full bg-tertiary/60 h-5 rounded-sm"></div>
<div class="w-full bg-primary-container h-10 rounded-sm"></div>
</div>
</div>
<div class="bg-white p-5 rounded-xl border border-outline-variant/20 hover:shadow-lg transition-all duration-200">
<div class="flex justify-between items-start mb-2">
<span class="text-xs font-bold text-outline uppercase tracking-wider">Sensex</span>
<span class="text-[10px] bg-tertiary/10 text-tertiary px-2 py-0.5 rounded-full font-bold">+0.9%</span>
</div>
<h3 class="font-mono text-2xl font-bold text-[#0B1C3F]">73,876.82</h3>
<div class="h-10 mt-3 flex items-end gap-1">
<div class="w-full bg-tertiary/20 h-5 rounded-sm"></div>
<div class="w-full bg-tertiary/30 h-7 rounded-sm"></div>
<div class="w-full bg-tertiary/50 h-6 rounded-sm"></div>
<div class="w-full bg-tertiary/70 h-9 rounded-sm"></div>
<div class="w-full bg-primary-container h-8 rounded-sm"></div>
</div>
</div>
<div class="bg-white p-5 rounded-xl border border-outline-variant/20 hover:shadow-lg transition-all duration-200">
<div class="flex justify-between items-start mb-2">
<span class="text-xs font-bold text-outline uppercase tracking-wider">Your Portfolio</span>
<span class="text-[10px] bg-tertiary/10 text-tertiary px-2 py-0.5 rounded-full font-bold">+₹5,820</span>
</div>
<h3 class="font-mono text-2xl font-bold text-[#0B1C3F]">4,82,350</h3>
<div class="h-10 mt-3 flex items-end gap-1">
<div class="w-full bg-tertiary/20 h-6 rounded-sm"></div>
<div class="w-full bg-tertiary/40 h-10 rounded-sm"></div>
<div class="w-full bg-tertiary/20 h-4 rounded-sm"></div>
<div class="w-full bg-tertiary/60 h-7 rounded-sm"></div>
<div class="w-full bg-primary-container h-9 rounded-sm"></div>
</div>
</div>
<div class="bg-white p-5 rounded-xl border border-outline-variant/20 hover:shadow-lg transition-all duration-200">
<div class="flex justify-between items-start mb-2">
<span class="text-xs font-bold text-outline uppercase tracking-wider">News Verified</span>
<span class="text-[10px] bg-tertiary/10 text-tertiary px-2 py-0.5 rounded-full font-bold">Today</span>
</div>
<h3 class="font-mono text-2xl font-bold text-[#0B1C3F]">142 <span class="text-sm font-body font-normal text-outline">Items</span></h3>
<div class="flex items-center gap-2 mt-4">
<div class="flex -space-x-2">
<div class="w-6 h-6 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img alt="Reuters logo" class="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAsA73rTXUaERHXG9mPQU3K08dE9AK10DN7oZA71OnAmqeXVxZmGn1SfGdBeC7wVsLdRLXonYF-TQZoE6RLOycX2pKM1v7tYmSKxpUzZETn66WDuxkQ-mc8a-itluEuYlAdwf_WYosiB-ZoyBj3rwfVWm0c7FOJj5vZGX_ZCOTTMkPN7t33TJgYdnuRsFGD2_DOBS3_7FJ0qH1C4WyZlgTA6NDgqW4W38F1hMcHXxrMhiGJl86xOkMNa9yIQ8xkFT-Y9jQGgw5kL7bi"/></div>
<div class="w-6 h-6 rounded-full border-2 border-white bg-slate-300 overflow-hidden"><img alt="Economic Times logo" class="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAna5UxYUa2JGKos6RXv5g6-az_5t-drzXNVCHroIJ2NqSIr3P3M3gpzLsjH7jMCxdlgKPGpruWe4YvZmFqZkXr3v2GZSpHF0AOr6bwB_rsZTRosD4zJeueh2jCR3rglopxQTGwLWG0xcOs6227CI1bDEfNije-UmSGBv8160T0mu5nhyzGeUj6wIcgbrQr6W5q84pI0pI23ZE_xB6TIB4koUsTeLw09k066A1cCaaT8EhVgkrRM5-ANdO3JbS70C_YtYfKbgowIjtt"/></div>
<div class="w-6 h-6 rounded-full border-2 border-white bg-primary-container text-[8px] text-white font-bold flex items-center justify-center">+8</div>
</div>
<span class="text-[10px] text-outline font-semibold">Sources checked</span>
</div>
</div>
</div>
<!-- Row 3: Portfolio Table -->
<div class="bg-white rounded-xl border border-outline-variant/20 overflow-hidden shadow-sm">
<div class="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low/30">
<div class="flex items-center gap-6">
<h2 class="font-headline font-bold text-xl text-[#0B1C3F]">Portfolio Overview</h2>
<div class="flex items-center gap-4">
<div class="text-[11px] font-bold text-outline uppercase">Health Score</div>
<div class="w-48 h-2 bg-surface-container rounded-full relative overflow-hidden">
<div class="absolute inset-y-0 left-0 bg-primary-container rounded-full" style="width: 76%;"></div>
</div>
<div class="font-mono font-bold text-primary-container">76/100</div>
</div>
</div>
<button class="text-sm font-bold text-primary-container flex items-center gap-1 hover:translate-x-1 transition-transform">
                View full report <span class="material-symbols-outlined text-sm">arrow_forward</span>
</button>
</div>
<div class="px-6 pb-4 flex flex-wrap items-center gap-3 bg-surface-container-low/20 border-b border-outline-variant/20">
  <input id="portfolioSearch" class="h-9 px-3 rounded-lg border border-outline-variant/40 bg-white text-sm" placeholder="Search portfolio..." type="text"/>
  <button id="searchPortfolioBtn" class="px-3 py-2 rounded-lg bg-[#0B1C3F] text-white text-xs font-bold">Search Portfolio</button>
  <button id="addPortfolioBtn" class="px-3 py-2 rounded-lg bg-primary-container text-white text-xs font-bold">Add One</button>
  <button id="removePortfolioBtn" class="px-3 py-2 rounded-lg bg-error text-white text-xs font-bold">Remove One</button>
</div>
<table class="w-full text-left border-collapse">
<thead>
<tr class="bg-surface-container-low/50">
<th class="px-6 py-4 text-xs font-bold text-outline uppercase tracking-wider">Stock</th>
<th class="px-6 py-4 text-xs font-bold text-outline uppercase tracking-wider">Qty</th>
<th class="px-6 py-4 text-xs font-bold text-outline uppercase tracking-wider">Avg Buy</th>
<th class="px-6 py-4 text-xs font-bold text-outline uppercase tracking-wider">CMP</th>
<th class="px-6 py-4 text-xs font-bold text-outline uppercase tracking-wider text-right">P&amp;L</th>
<th class="px-6 py-4 text-xs font-bold text-outline uppercase tracking-wider">Weight</th>
</tr>
</thead>
<tbody id="portfolioBody" class="divide-y divide-outline-variant/20">
<tr class="hover:bg-surface-container-low transition-colors bg-white">
<td class="px-6 py-4 font-headline font-bold text-[#0B1C3F]">Reliance Ind.</td>
<td class="px-6 py-4 font-mono text-sm">45</td>
<td class="px-6 py-4 font-mono text-sm">₹2,340.50</td>
<td class="px-6 py-4 font-mono text-sm">₹2,912.15</td>
<td class="px-6 py-4 font-mono text-sm text-right text-tertiary">+₹25,724.25</td>
<td class="px-6 py-4">
<div class="w-20 h-1.5 bg-surface-container rounded-full overflow-hidden">
<div class="h-full bg-secondary w-3/4 rounded-full"></div>
</div>
</td>
</tr>
<tr class="hover:bg-surface-container-low transition-colors bg-surface-container-low/30">
<td class="px-6 py-4 font-headline font-bold text-[#0B1C3F]">HDFC Bank</td>
<td class="px-6 py-4 font-mono text-sm">120</td>
<td class="px-6 py-4 font-mono text-sm">₹1,580.00</td>
<td class="px-6 py-4 font-mono text-sm">₹1,495.40</td>
<td class="px-6 py-4 font-mono text-sm text-right text-error">-₹10,152.00</td>
<td class="px-6 py-4">
<div class="w-20 h-1.5 bg-surface-container rounded-full overflow-hidden">
<div class="h-full bg-secondary w-2/3 rounded-full"></div>
</div>
</td>
</tr>
<tr class="hover:bg-surface-container-low transition-colors bg-white">
<td class="px-6 py-4 font-headline font-bold text-[#0B1C3F]">Infosys</td>
<td class="px-6 py-4 font-mono text-sm">85</td>
<td class="px-6 py-4 font-mono text-sm">₹1,420.00</td>
<td class="px-6 py-4 font-mono text-sm">₹1,510.80</td>
<td class="px-6 py-4 font-mono text-sm text-right text-tertiary">+₹7,718.00</td>
<td class="px-6 py-4">
<div class="w-20 h-1.5 bg-surface-container rounded-full overflow-hidden">
<div class="h-full bg-secondary w-1/2 rounded-full"></div>
</div>
</td>
</tr>
<tr class="hover:bg-surface-container-low transition-colors bg-surface-container-low/30">
<td class="px-6 py-4 font-headline font-bold text-[#0B1C3F]">Tata Motors</td>
<td class="px-6 py-4 font-mono text-sm">150</td>
<td class="px-6 py-4 font-mono text-sm">₹810.25</td>
<td class="px-6 py-4 font-mono text-sm">₹1,024.10</td>
<td class="px-6 py-4 font-mono text-sm text-right text-tertiary">+₹32,077.50</td>
<td class="px-6 py-4">
<div class="w-20 h-1.5 bg-surface-container rounded-full overflow-hidden">
<div class="h-full bg-secondary w-1/4 rounded-full"></div>
</div>
</td>
</tr>
</tbody>
</table>
</div>

<!-- Row 2: News & AI -->
<div class="grid grid-cols-12 gap-8 mb-8">
<!-- News Feed (65%) -->
<div class="col-span-8 flex flex-col">
<div class="flex justify-between items-center mb-6">
<h2 class="font-headline font-bold text-xl text-[#0B1C3F]">Today's Verified News Feed</h2>
<div class="flex gap-2">
<button class="px-4 py-1.5 rounded-full bg-[#0B1C3F] text-white text-xs font-semibold">All</button>
<button class="px-4 py-1.5 rounded-full bg-white text-outline border border-outline-variant/40 text-xs font-semibold hover:bg-surface-container transition-all">Markets</button>
<button class="px-4 py-1.5 rounded-full bg-white text-outline border border-outline-variant/40 text-xs font-semibold hover:bg-surface-container transition-all">Stocks</button>
<button class="px-4 py-1.5 rounded-full bg-white text-outline border border-outline-variant/40 text-xs font-semibold hover:bg-surface-container transition-all">AI Pulse</button>
</div>
</div>
<div class="space-y-4">
<!-- News Item 1 -->
<div class="bg-white p-6 rounded-xl border border-outline-variant/20 group hover:border-primary-container/40 transition-all duration-300">
<div class="flex gap-6">
<div class="flex flex-col items-center">
<div class="w-12 h-12 rounded-full border-2 border-primary-container flex items-center justify-center font-mono font-bold text-primary-container text-lg bg-primary-container/5">98</div>
<span class="text-[10px] font-bold text-primary-container mt-1">TRUSTED</span>
</div>
<div class="flex-1">
<div class="flex items-center gap-2 mb-1">
<span class="text-[10px] font-bold bg-surface-container text-[#0B1C3F] px-2 py-0.5 rounded">Reuters</span>
<span class="text-[10px] text-outline font-medium">2 hours ago</span>
</div>
<h4 class="font-headline font-bold text-[#0B1C3F] text-lg mb-2">RBI Maintains Repo Rate at 6.5%; Focus Remains on Disinflation</h4>
<p class="text-sm text-outline leading-relaxed mb-4">The Monetary Policy Committee decided unanimously to keep the policy repo rate unchanged, citing robust growth and a need to align inflation with the 4% target.</p>
<div class="bg-surface-container-low p-4 rounded-lg">
<button class="flex items-center gap-2 text-xs font-bold text-primary-container mb-3">
<span class="material-symbols-outlined text-sm">verified_user</span>
                                    Why this score?
                                    <span class="material-symbols-outlined text-sm">expand_more</span>
</button>
<div class="grid grid-cols-3 gap-4 border-t border-outline-variant/20 pt-3">
<div class="flex items-center gap-2 text-[10px] font-semibold text-[#0B1C3F]">
<span class="material-symbols-outlined text-primary-container text-sm">check_circle</span> Source Verified
                                    </div>
<div class="flex items-center gap-2 text-[10px] font-semibold text-[#0B1C3F]">
<span class="material-symbols-outlined text-primary-container text-sm">check_circle</span> Fact-Checked
                                    </div>
<div class="flex items-center gap-2 text-[10px] font-semibold text-[#0B1C3F]">
<span class="material-symbols-outlined text-primary-container text-sm">check_circle</span> High Consensus
                                    </div>
</div>
</div>
</div>
</div>
</div>
<!-- Suspicious News Item -->
<div class="bg-[#FFF5F5] p-6 rounded-xl border-l-4 border-error border-y border-r border-error/20 relative overflow-hidden">
<div class="absolute top-0 right-0 bg-error text-white px-3 py-1 text-[10px] font-bold rounded-bl-lg">BLOCKED CONTENT</div>
<div class="flex gap-6 opacity-60 grayscale pointer-events-none">
<div class="flex flex-col items-center">
<div class="w-12 h-12 rounded-full border-2 border-error flex items-center justify-center font-mono font-bold text-error text-lg bg-error/5">12</div>
<span class="text-[10px] font-bold text-error mt-1">DANGER</span>
</div>
<div class="flex-1">
<h4 class="font-headline font-bold text-[#0B1C3F] text-lg mb-2">Breaking: Major Indian Bank Declares Bankruptcy (Unverified)</h4>
<p class="text-sm text-outline leading-relaxed">System identified this as high-risk misinformation with no credible sourcing.</p>
</div>
</div>
<div class="mt-4 flex items-center justify-between">
<div class="flex items-center gap-2 text-xs font-bold text-error">
<span class="material-symbols-outlined">warning</span>
                            AI Flag: Pattern matching indicates bot-driven market manipulation attempt.
                        </div>
<button class="text-xs font-bold underline text-[#0B1C3F] hover:no-underline">Learn how we detect this</button>
</div>
</div>
</div>
</div>
<!-- AI Panel (35%) -->
<div class="col-span-4">
<div class="bg-white h-full rounded-xl border border-outline-variant/20 flex flex-col shadow-sm">
<div class="p-5 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-low/30 rounded-t-xl">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary-container" style="font-variation-settings: 'FILL' 1;">smart_toy</span>
<h2 class="font-headline font-bold text-[#0B1C3F]">Quick AI Chat</h2>
</div>
<span class="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
</div>
<div class="flex-1 p-5 overflow-y-auto space-y-4 no-scrollbar">
<div class="bg-surface-container-low p-3 rounded-lg text-xs text-outline self-end ml-12 shadow-sm">
                        How will the RBI repo rate status affect my auto sector stocks?
                    </div>
<!-- AI Response -->
<div class="bg-white border-l-4 border-primary-container p-4 rounded-lg shadow-sm border border-outline-variant/10">
<p class="text-sm text-[#0B1C3F] leading-relaxed mb-4">
                            RBI's decision to maintain rates is broadly neutral for the auto sector. However, the focus on disinflation suggests high lending rates might persist. 
                            <span class="block mt-2 font-semibold">Impact on your portfolio:</span>
                            • <span class="text-primary-container">M&amp;M:</span> Stable growth expected.
                            • <span class="text-error">Tata Motors:</span> Potential pressure on entry-level EV financing.
                        </p>
<div class="mt-3 pt-3 border-t border-outline-variant/20">
<p class="text-[10px] font-bold text-outline uppercase mb-2">Verified Sources:</p>
<div class="flex flex-wrap gap-2">
<span class="text-[9px] bg-surface-container px-2 py-0.5 rounded flex items-center gap-1 font-semibold">
<span class="material-symbols-outlined text-[10px]">link</span> RBI MPC Transcript
                                </span>
<span class="text-[9px] bg-surface-container px-2 py-0.5 rounded flex items-center gap-1 font-semibold">
<span class="material-symbols-outlined text-[10px]">link</span> Mint Analysis
                                </span>
</div>
</div>
</div>
<!-- User Chips -->
<div class="pt-4 space-y-2">
<p class="text-[10px] font-bold text-outline uppercase px-1">Suggested Follow-ups</p>
<div class="flex flex-wrap gap-2">
<button class="text-[11px] bg-white border border-outline-variant/40 px-3 py-1.5 rounded-full hover:bg-primary-container hover:text-white hover:border-primary-container transition-all shadow-sm">Show me Nifty Auto chart</button>
<button class="text-[11px] bg-white border border-outline-variant/40 px-3 py-1.5 rounded-full hover:bg-primary-container hover:text-white hover:border-primary-container transition-all shadow-sm">Impact on Bank stocks?</button>
</div>
</div>
</div>
<div class="p-4 bg-surface-container-low mt-auto border-t border-outline-variant/20 rounded-b-xl">
<div class="relative flex items-center">
<input class="w-full h-10 pl-4 pr-10 rounded-lg border-none focus:ring-1 focus:ring-primary-container bg-white text-sm shadow-inner" placeholder="Type your query..." type="text"/>
<button class="absolute right-2 text-primary-container p-1 hover:scale-110 transition-transform">
<span class="material-symbols-outlined">send</span>
</button>
</div>
</div>
</div>
</div>
</div>
</main>
<script>
(function(){
  const input = document.getElementById('portfolioSearch');
  const searchBtn = document.getElementById('searchPortfolioBtn');
  const addBtn = document.getElementById('addPortfolioBtn');
  const removeBtn = document.getElementById('removePortfolioBtn');
  const tbody = document.getElementById('portfolioBody');
  if (!input || !searchBtn || !addBtn || !removeBtn || !tbody) return;

  const filterRows = () => {
    const q = input.value.trim().toLowerCase();
    Array.from(tbody.querySelectorAll('tr')).forEach((tr) => {
      const name = (tr.querySelector('td')?.innerText || '').toLowerCase();
      tr.style.display = !q || name.includes(q) ? '' : 'none';
    });
  };

  searchBtn.addEventListener('click', filterRows);
  input.addEventListener('input', filterRows);

  addBtn.addEventListener('click', () => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-surface-container-low transition-colors bg-white';
    tr.innerHTML = \`
      <td class="px-6 py-4 font-headline font-bold text-[#0B1C3F]">New Stock</td>
      <td class="px-6 py-4 font-mono text-sm">10</td>
      <td class="px-6 py-4 font-mono text-sm">₹500.00</td>
      <td class="px-6 py-4 font-mono text-sm">₹500.00</td>
      <td class="px-6 py-4 font-mono text-sm text-right text-outline">₹0.00</td>
      <td class="px-6 py-4"><div class="w-20 h-1.5 bg-surface-container rounded-full overflow-hidden"><div class="h-full bg-secondary w-1/4 rounded-full"></div></div></td>\`;
    tbody.prepend(tr);
    filterRows();
  });

  removeBtn.addEventListener('click', () => {
    const visibleRows = Array.from(tbody.querySelectorAll('tr')).filter((tr) => tr.style.display !== 'none');
    if (visibleRows.length > 0) visibleRows[0].remove();
  });
})();
</script>
</body></html>`

function RetailDashboardNew() {
  return (
    <div className="w-full h-screen bg-white">
      <iframe
        title="Retail Dashboard"
        className="w-full h-full border-0"
        srcDoc={dashboardHtml}
        sandbox="allow-scripts allow-same-origin allow-forms"
      />
    </div>
  )
}

export default memo(RetailDashboardNew)
