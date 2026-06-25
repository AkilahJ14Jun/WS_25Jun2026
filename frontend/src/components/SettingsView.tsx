import React, { useState, useEffect } from 'react';
import { Settings, Shield, HardDrive, Camera, Plus, Check, X, Loader2, Save } from 'lucide-react';
import { configurationApi } from '../api/client';

const SettingsView: React.FC = () => {
    const [scales, setScales] = useState<any[]>([]);
    const [cameras, setCameras] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [activeModal, setActiveModal] = useState<'scale' | 'camera' | null>(null);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [availablePorts, setAvailablePorts] = useState<any[]>([]);

    const DEFAULT_STATION_ID = 1;

    const [scaleForm, setScaleForm] = useState({
        scale_name: '',
        com_port: 'COM1',
        baud_rate: 9600
    });

    const [cameraForm, setCameraForm] = useState({
        camera_name: '',
        rtsp_url: ''
    });

    useEffect(() => {
        fetchData();
        import('../api/client').then(({ weighingApi }) => {
            weighingApi.getPorts().then(res => setAvailablePorts(res.data)).catch(console.error);
        });
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [scalesRes, camerasRes] = await Promise.all([
                configurationApi.getScales(DEFAULT_STATION_ID),
                configurationApi.getCameras(DEFAULT_STATION_ID)
            ]);
            setScales(scalesRes.data);
            setCameras(camerasRes.data);
        } catch (err) {
            console.error('Failed to fetch hardware configuration');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveDevice = async (e: React.FormEvent) => {
        e.preventDefault();

        if (activeModal === 'scale') {
            const portRegex = /^((COM[0-9]+)|(VIRTUAL_COM[0-9]+))$/;
            if (!portRegex.test(scaleForm.com_port)) {
                alert('Invalid COM Port. Format should be COMx or VIRTUAL_COMx.');
                return;
            }

            const validBauds = [4800, 9600, 19200, 38400];
            if (!validBauds.includes(scaleForm.baud_rate)) {
                alert('Invalid Baud Rate selection.');
                return;
            }
        }

        setIsLoading(true);
        try {
            if (activeModal === 'scale') {
                if (editingItem) {
                    await configurationApi.updateScale(editingItem.scale_id, { ...scaleForm, station: { station_id: DEFAULT_STATION_ID } });
                } else {
                    await configurationApi.createScale({ ...scaleForm, station: { station_id: DEFAULT_STATION_ID } });
                }
            } else if (activeModal === 'camera') {
                if (editingItem) {
                    await configurationApi.updateCamera(editingItem.camera_id, { ...cameraForm, station: { station_id: DEFAULT_STATION_ID } });
                } else {
                    await configurationApi.createCamera({ ...cameraForm, station: { station_id: DEFAULT_STATION_ID } });
                }
            }
            setActiveModal(null);
            setEditingItem(null);
            // Reset forms
            setScaleForm({ scale_name: '', com_port: 'COM1', baud_rate: 9600 });
            setCameraForm({ camera_name: '', rtsp_url: '' });
            fetchData();
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Failed to save device';
            console.error('Failed to save device:', err);
            alert(Array.isArray(msg) ? msg.join('\n') : msg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteScale = async (id: number, name: string) => {
        if (!confirm(`Delete scale "${name}"? This cannot be undone.`)) return;
        try {
            await configurationApi.deleteScale(id);
            fetchData();
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || 'Failed to delete scale';
            console.error('Failed to delete scale:', err);
            alert(Array.isArray(msg) ? msg.join('\n') : msg);
        }
    };

    const openEditScale = (scale: any) => {
        setEditingItem(scale);
        setScaleForm({
            scale_name: scale.scale_name,
            com_port: scale.com_port,
            baud_rate: scale.baud_rate,
        });
        setActiveModal('scale');
    };

    const openEditCamera = (camera: any) => {
        setEditingItem(camera);
        setCameraForm({
            camera_name: camera.camera_name,
            rtsp_url: camera.rtsp_url,
        });
        setActiveModal('camera');
    };

    const handleDeleteCamera = async (id: number, name: string) => {
        if (!confirm(`Delete camera "${name}"? This cannot be undone.`)) return;
        // No deleteCamera endpoint yet — using manual axios
        await configurationApi.deleteCamera?.(id);
        fetchData();
    };

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <header className="mb-10 flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-slate-100 mb-2">System Configuration</h2>
                    <p className="text-slate-400">Manage hardware devices, stations, and security settings.</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => { setActiveModal('scale'); setEditingItem(null); setScaleForm({ scale_name: '', com_port: 'COM1', baud_rate: 9600 }); }}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
                    >
                        <Plus size={20} />
                        Add Scale
                    </button>
                    <button
                        onClick={() => { setActiveModal('camera'); setEditingItem(null); setCameraForm({ camera_name: '', rtsp_url: '' }); }}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20"
                    >
                        <Plus size={20} />
                        Add Camera
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Scale Management */}
                <div className="bg-slate-800/30 border border-white/5 rounded-3xl p-8 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center">
                            <HardDrive size={22} />
                        </div>
                        <h3 className="text-xl font-bold text-white tracking-tight">Active Scales</h3>
                    </div>

                    <div className="space-y-3">
                        {scales.length > 0 ? scales.map((s) => (
                            <div key={s.scale_id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5 group hover:border-indigo-500/30 transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                                    <div>
                                        <p className="text-white font-bold">{s.scale_name}</p>
                                        <p className="text-xs text-slate-500 font-mono">{s.com_port} • {s.baud_rate} BAUD</p>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => openEditScale(s)}
                                        className="p-2 text-slate-500 hover:text-indigo-400 transition-colors"
                                    >
                                        <Settings size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteScale(s.scale_id, s.scale_name)}
                                        className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>
                        )) : (
                            <div className="py-4 text-center text-slate-600 text-sm italic">No scales configured</div>
                        )}
                    </div>
                </div>

                {/* Camera Management */}
                <div className="bg-slate-800/30 border border-white/5 rounded-3xl p-8 space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center">
                            <Camera size={22} />
                        </div>
                        <h3 className="text-xl font-bold text-white tracking-tight">IP Cameras</h3>
                    </div>

                    <div className="space-y-3">
                        {cameras.length > 0 ? cameras.map((c) => (
                            <div key={c.camera_id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5 group hover:border-emerald-500/30 transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                                    <div>
                                        <p className="text-white font-bold">{c.camera_name}</p>
                                        <p className="text-xs text-slate-500 font-mono truncate w-40">{c.rtsp_url}</p>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => openEditCamera(c)}
                                        className="p-2 text-slate-500 hover:text-emerald-400 transition-colors"
                                    >
                                        <Settings size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteCamera(c.camera_id, c.camera_name)}
                                        className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>
                        )) : (
                            <div className="py-4 text-center text-slate-600 text-sm italic">No cameras configured</div>
                        )}
                    </div>
                </div>

                <div className="md:col-span-2 bg-slate-800/30 border border-white/5 rounded-3xl p-8">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center">
                            <Shield size={22} />
                        </div>
                        <h3 className="text-xl font-bold text-white tracking-tight">Security & Roles</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-5 bg-indigo-600 rounded-3xl shadow-xl space-y-4">
                            <div className="flex justify-between items-start">
                                <p className="text-indigo-100 font-bold uppercase tracking-widest text-xs">Primary Station</p>
                                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                                    <Check size={14} className="text-white" />
                                </div>
                            </div>
                            <div>
                                <p className="text-2xl font-black text-white">MAIN-HUB-01</p>
                                <p className="text-indigo-200 text-sm mt-1">Admin authorized access point.</p>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-900/50 rounded-3xl border border-white/5 flex items-center justify-between">
                            <div>
                                <p className="text-white font-bold">RBAC Hierarchy</p>
                                <p className="text-slate-500 text-sm">3 Roles Active</p>
                            </div>
                            <button className="text-indigo-400 font-bold text-sm underline underline-offset-4">Local Admin Only</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Scale/Camera Modal */}
            {activeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md p-8 shadow-2xl relative animate-in zoom-in-95 duration-300">
                        <button
                            onClick={() => setActiveModal(null)}
                            className="absolute top-4 right-4 p-2 text-slate-500 hover:text-white transition-colors"
                        >
                            <X size={24} />
                        </button>

                        <h3 className="text-2xl font-bold text-white mb-6">
                            {editingItem ? `Edit ${activeModal}` : `Add New ${activeModal}`}
                        </h3>

                        <form onSubmit={handleSaveDevice} className="space-y-6">
                            {activeModal === 'scale' ? (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Scale Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={scaleForm.scale_name}
                                            onChange={(e) => setScaleForm({ ...scaleForm, scale_name: e.target.value })}
                                            className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                            placeholder="e.g. Platform 01"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-400 mb-2">COM Port</label>
                                            <select
                                                required
                                                value={scaleForm.com_port}
                                                onChange={(e) => setScaleForm({ ...scaleForm, com_port: e.target.value.toUpperCase() })}
                                                className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                            >
                                                <option value="" disabled>Select Port</option>
                                                {availablePorts.map((p, idx) => (
                                                    <option key={idx} value={p.path}>{p.path} ({p.type})</option>
                                                ))}
                                                {availablePorts.length === 0 && (
                                                    <>
                                                        <option value="COM1">COM1</option>
                                                        <option value="VIRTUAL_COM1">VIRTUAL_COM1</option>
                                                        <option value="VIRTUAL_COM2">VIRTUAL_COM2</option>
                                                    </>
                                                )}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-400 mb-2">Baud Rate</label>
                                            <select
                                                value={scaleForm.baud_rate}
                                                onChange={(e) => setScaleForm({ ...scaleForm, baud_rate: parseInt(e.target.value) })}
                                                className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                            >
                                                <option value="4800">4800</option>
                                                <option value="9600">9600</option>
                                                <option value="19200">19200</option>
                                                <option value="38400">38400</option>
                                            </select>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Camera Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={cameraForm.camera_name}
                                            onChange={(e) => setCameraForm({ ...cameraForm, camera_name: e.target.value })}
                                            className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                                            placeholder="e.g. Weighbridge North"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">RTSP URL</label>
                                        <input
                                            type="url"
                                            required
                                            value={cameraForm.rtsp_url}
                                            onChange={(e) => setCameraForm({ ...cameraForm, rtsp_url: e.target.value })}
                                            className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                                            placeholder="rtsp://192.168.1.100/main"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setActiveModal(null)}
                                    className="flex-1 px-4 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`flex-[2] px-4 py-4 ${activeModal === 'scale' ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-emerald-600 hover:bg-emerald-500'} disabled:bg-slate-700 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2`}
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                    {editingItem ? 'Update Device' : 'Save Device'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SettingsView;
