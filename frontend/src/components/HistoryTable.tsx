import React from 'react';
import { Calendar, Tag, Weight, CheckCircle2 } from 'lucide-react';

const HistoryTable: React.FC = () => {
    const mockData = [
        { id: 1, date: '2026-02-24 14:30', reg: 'KA-01-ME-1234', tare: 2500, load: 5800, net: 3300, customer: 'John Doe Ltd' },
        { id: 2, date: '2026-02-24 15:15', reg: 'TN-05-RS-9988', tare: 2800, load: 6200, net: 3400, customer: 'Express Logistics' },
        { id: 3, date: '2026-02-24 16:05', reg: 'AP-10-BX-4422', tare: 2400, load: 4900, net: 2500, customer: 'Sri Vinayaka Traders' },
    ];

    return (
        <div className="p-8">
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-slate-100 mb-2">Transaction History</h2>
                <p className="text-slate-400">View and manage past weighing records.</p>
            </header>

            <div className="bg-slate-800/30 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-widest border-b border-slate-700/50">
                            <th className="px-6 py-5">Date & Time</th>
                            <th className="px-6 py-5">Vehicle Reg</th>
                            <th className="px-6 py-5">Customer</th>
                            <th className="px-6 py-5">Tare (KG)</th>
                            <th className="px-6 py-5">Loaded (KG)</th>
                            <th className="px-6 py-5">Net Weight</th>
                            <th className="px-6 py-5 text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/30">
                        {mockData.map((item) => (
                            <tr key={item.id} className="group hover:bg-white/5 transition-colors">
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <Calendar size={16} className="text-slate-500" />
                                        <span className="text-slate-200 font-medium">{item.date}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <Tag size={16} className="text-indigo-400" />
                                        <span className="text-white font-bold tracking-tight">{item.reg}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-slate-300 font-medium">{item.customer}</td>
                                <td className="px-6 py-5 text-slate-400 tabular-nums">{item.tare.toLocaleString()}</td>
                                <td className="px-6 py-5 text-slate-400 tabular-nums">{item.load.toLocaleString()}</td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <Weight size={18} className="text-emerald-400" />
                                        <span className="text-emerald-400 font-black text-lg tabular-nums">{item.net.toLocaleString()}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex justify-center">
                                        <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase border border-emerald-500/20 flex items-center gap-1.5">
                                            <CheckCircle2 size={12} />
                                            Dispatched
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default HistoryTable;
