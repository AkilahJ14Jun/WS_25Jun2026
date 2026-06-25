import React, { useState, useEffect } from 'react';
import { Settings, Sliders, Play } from 'lucide-react';
import { weighingApi } from '../api/client';

export const VirtualPortSimulator: React.FC<{ activeScalePort?: string }> = ({ activeScalePort }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [ports, setPorts] = useState<any[]>([]);
    const [sourcePort, setSourcePort] = useState('VIRTUAL_COM1');
    const [targetPort, setTargetPort] = useState('VIRTUAL_COM2');
    const [simulatedWeight, setSimulatedWeight] = useState(0);
    const [autoFeed, setAutoFeed] = useState(false);

    useEffect(() => {
        if (activeScalePort) {
            setTargetPort(activeScalePort);
        }
    }, [activeScalePort]);

    useEffect(() => {
        if (isOpen) {
            weighingApi.getPorts().then(res => setPorts(res.data)).catch(console.error);
        }
    }, [isOpen]);

    useEffect(() => {
        if (autoFeed) {
            const interval = setInterval(() => {
                const change = Math.random() * 5 - 2.5;
                const newWeight = Math.max(0, Number((simulatedWeight + change).toFixed(2)));
                setSimulatedWeight(newWeight);
                weighingApi.simulateWeight(sourcePort, targetPort, newWeight).catch(console.error);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [autoFeed, simulatedWeight, sourcePort, targetPort]);

    const handleFeed = (weightToFeed: number = simulatedWeight) => {
        weighingApi.simulateWeight(sourcePort, targetPort, weightToFeed).catch(console.error);
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 bg-slate-800 hover:bg-slate-700 text-slate-300 p-4 rounded-full shadow-2xl border border-slate-700 transition-all group z-50 flex items-center justify-center"
                title="Virtual Port Simulator"
            >
                <Sliders size={24} className="group-hover:text-indigo-400" />
            </button>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 w-96 bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col animate-in slide-in-from-bottom-8">
            <div className="bg-slate-800 p-4 flex justify-between items-center border-b border-slate-700">
                <div className="flex items-center gap-2 text-indigo-400">
                    <Settings size={18} />
                    <span className="font-bold text-sm tracking-widest uppercase">Port Simulator</span>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
                    ✕
                </button>
            </div>
            
            <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Source (Slider)</label>
                        <select
                            value={sourcePort}
                            onChange={(e) => setSourcePort(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                        >
                            {ports.map((p, i) => <option key={i} value={p.path}>{p.path} ({p.type})</option>)}
                            {!ports.find(p => p.path === 'VIRTUAL_COM1') && <option value="VIRTUAL_COM1">VIRTUAL_COM1</option>}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Target (Scale)</label>
                        <select
                            value={targetPort}
                            onChange={(e) => setTargetPort(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                        >
                            {ports.map((p, i) => <option key={i} value={p.path}>{p.path} ({p.type})</option>)}
                            {!ports.find(p => p.path === 'VIRTUAL_COM2') && <option value="VIRTUAL_COM2">VIRTUAL_COM2</option>}
                        </select>
                    </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-800">
                    <div className="flex justify-between items-end">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Weight Feeder</label>
                        <span className="text-2xl font-black text-indigo-400 tabular-nums">{simulatedWeight.toFixed(2)} KG</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="5000"
                        step="0.5"
                        value={simulatedWeight}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setSimulatedWeight(val);
                            handleFeed(val);
                        }}
                        className="w-full accent-indigo-500"
                    />
                </div>

                <div className="flex gap-3 pt-2">
                    <button
                        onClick={() => handleFeed(simulatedWeight)}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-sm transition-all shadow-lg"
                    >
                        Feed Data
                    </button>
                    <button
                        onClick={() => setAutoFeed(!autoFeed)}
                        className={`flex-1 flex items-center justify-center gap-2 font-bold py-2 rounded-xl text-sm transition-all shadow-lg ${autoFeed ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
                    >
                        {autoFeed ? 'Auto Feeding...' : <><Play size={14}/> Auto Drift</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VirtualPortSimulator;
