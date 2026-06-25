import React, { useState, useEffect } from 'react';
import { Truck, Play, Info, User, Loader2, Building, ScanLine } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import CustomerSearch from './CustomerSearch';
import { weighingApi, customerApi, configurationApi } from '../api/client';
import VirtualPortSimulator from './VirtualPortSimulator';

const WeighingDashboard: React.FC = () => {
    const [liveWeight, setLiveWeight] = useState<number>(0);
    const [activeScalePort, setActiveScalePort] = useState<string>('VIRTUAL_COM2');
    const [vehicleReg, setVehicleReg] = useState('');
    const [stage, setStage] = useState<'tare' | 'load' | 'completed'>('tare');
    const [record, setRecord] = useState<any>(null);
    const [customer, setCustomer] = useState<any>(null);
    const [allCustomers, setAllCustomers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Advanced Features
    const [serialNumber, setSerialNumber] = useState('AUTO-GEN');
    const [weighmentType, setWeighmentType] = useState<'empty' | 'loaded'>('empty');
    const [secondaryContact, setSecondaryContact] = useState('');

    // New fields
    const [material, setMaterial] = useState('');
    const [charges, setCharges] = useState<string>('0');
    const [paymentMode, setPaymentMode] = useState('1');
    const [customerName, setCustomerName] = useState('');
    const [contactNumber, setContactNumber] = useState('');
    const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);

    // Net Banking Fields
    const [bankName, setBankName] = useState('');
    const [accountName, setAccountName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [bankBranch, setBankBranch] = useState('');
    const [accountType, setAccountType] = useState('Savings');

    // Update form fields when customer is selected from search
    useEffect(() => {
        if (customer) {
            setCustomerName(customer.name);
            setContactNumber(customer.contact_number);
        }
    }, [customer]);

    // Default configuration for demo/development
    const DEFAULT_STATION_ID = 1;
    const [availableScales, setAvailableScales] = useState<any[]>([]);

    // Fetch config
    const fetchConfig = async () => {
        try {
            const scalesRes = await configurationApi.getScales(DEFAULT_STATION_ID);
            const portsRes = await weighingApi.getPorts().catch(() => ({ data: [] }));
            
            const configuredPorts = scalesRes.data.map((s: any) => s.com_port);
            const extraScales = (portsRes.data || [])
                .filter((p: any) => !configuredPorts.includes(p.path))
                .map((p: any, idx: number) => ({
                    scale_id: 9990 + idx,
                    scale_name: `System Port`,
                    com_port: p.path,
                    baud_rate: 9600
                }));

            const combinedScales = [...scalesRes.data, ...extraScales];
            setAvailableScales(combinedScales);

            if (combinedScales.length > 0) {
                const exists = combinedScales.find((s:any) => s.com_port === activeScalePort);
                if (!exists) {
                    setActiveScalePort(combinedScales[0].com_port);
                }
            }
        } catch (err) {
            console.error('Failed to load scale config');
        }
    };

    // Mocking live weight for demonstration
    const fetchNextSerial = async () => {
        try {
            const res = await weighingApi.getNextSerial();
            setSerialNumber(res.data.serial_number);
        } catch (err) {
            setSerialNumber('AUTO-GEN (Error)');
        }
    };

    const fetchCustomersList = async () => {
        try {
            const res = await customerApi.getCustomers();
            setAllCustomers(res.data);
        } catch (err) {
            console.error('Failed to load customers');
        }
    };

    // Initial mount setup
    useEffect(() => {
        fetchNextSerial();
        fetchCustomersList();
        fetchConfig();
    }, []);

    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const res = await weighingApi.getLiveWeight(activeScalePort);
                setLiveWeight(res.data.weight);
            } catch (err) {
                // Silently ignore if polling fails occasionally
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [activeScalePort]);

    const handleTare = async () => {
        if (!transactionDate || isNaN(Date.parse(transactionDate))) {
            setError('Please enter a valid transaction date');
            return;
        }
        if (!validateMobile(contactNumber)) {
            setError('Please enter a valid 10-digit mobile number');
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const activeScale = availableScales.find(s => s.com_port === activeScalePort);
            const scaleId = activeScale ? activeScale.scale_id : 1;
            
            const response = await weighingApi.createTare({
                station_id: DEFAULT_STATION_ID,
                scale_id: scaleId,
                vehicle_reg: vehicleReg,
                customer_id: customer?.customer_id,
                customer_name: customerName,
                contact_number: contactNumber,
                secondary_contact: secondaryContact,
                transaction_date: new Date(transactionDate)
            });
            setRecord(response.data);
            setStage('load');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to capture tare weight');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLoad = async () => {
        setIsLoading(true);
        setError(null);
        try {
            let targetRecord = record;

            // If we are strictly capturing "Loaded Weight" without a current active record on screen
            if (weighmentType === 'loaded' && (!record || !record.weighing_id)) {
                if (!vehicleReg) {
                    setError('Please enter Vehicle Registration');
                    setIsLoading(false);
                    return;
                }
                const tareRes = await weighingApi.getLastValidTare(vehicleReg);
                const validTare = tareRes.data.valid_tare;
                if (!validTare) {
                    setError('No recent Empty Weight found for this vehicle. Please capture Empty Weight first.');
                    setIsLoading(false);
                    return;
                }

                const tareDate = new Date(validTare.transaction_date).getTime();
                const now = new Date().getTime();
                const validityMs = (validTare.customer?.tare_validity_hours || 24) * 60 * 60 * 1000;
                if (now - tareDate > validityMs) {
                    setError(`Tare weight has expired (valid for ${validTare.customer?.tare_validity_hours || 24} hours). Please capture a new Empty Weight.`);
                    setIsLoading(false);
                    return;
                }

                targetRecord = validTare;
                setRecord(validTare);
                setCustomerName(validTare.customer_name || validTare.customer?.name || '');
                setContactNumber(validTare.contact_number || validTare.customer?.contact_number || '');
                setSecondaryContact(validTare.secondary_contact || '');
            }

            if (!targetRecord?.weighing_id) {
                setError('No valid tare record to attach loaded weight to.');
                setIsLoading(false);
                return;
            }

            const response = await weighingApi.captureLoadedWeight(targetRecord.weighing_id);
            setRecord(response.data);
            setStage('completed');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to capture loaded weight');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        if (!record?.weighing_id) return;
        if (!transactionDate || isNaN(Date.parse(transactionDate))) {
            setError('Please enter a valid transaction date');
            return;
        }
        if (!validateMobile(contactNumber)) {
            setError('Please enter a valid 10-digit mobile number');
            return;
        }
        setIsLoading(true);
        try {
            const payload: any = {
                material_loaded: material,
                charges: parseFloat(charges),
                payment_mode: { payment_mode_id: parseInt(paymentMode) },
                customer_name: customerName,
                contact_number: contactNumber,
                secondary_contact: secondaryContact,
                transaction_date: new Date(transactionDate)
            };

            if (paymentMode === '3') {
                payload.bank_name = bankName;
                payload.account_name = accountName;
                payload.account_number = accountNumber;
                payload.bank_branch = bankBranch;
                payload.account_type = accountType;
            }

            const response = await weighingApi.updateRecord(record.weighing_id, payload);
            setRecord(response.data);
            alert('Record saved successfully');
        } catch (err: any) {
            setError('Failed to save record');
        } finally {
            setIsLoading(false);
        }
    };

    const shareSocial = (platform: 'whatsapp' | 'telegram') => {
        if (!record) return;
        const text = `Weighment Details - ${record.serial_number}\n` +
            `Date: ${new Date(record.transaction_date || transactionDate).toLocaleDateString()}\n` +
            `Party Name: ${customerName || record.customer_name || 'N/A'}\n` +
            `Vehicle: ${record.vehicle_reg}\n` +
            `Material: ${material}\n` +
            `Tare: ${record.tare_weight} KG\n` +
            `Loaded: ${record.loaded_weight || 'N/A'} KG\n` +
            `Net: ${record.net_weight || 'N/A'} KG\n` +
            `Charges: ${parseFloat(charges).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}\n` +
            `Station: WS-1`;

        const encodedText = encodeURIComponent(text);
        const contact = platform === 'whatsapp' ? (secondaryContact || contactNumber) : contactNumber;
        const url = platform === 'whatsapp'
            ? `https://wa.me/${contact}?text=${encodedText}`
            : `https://t.me/share/url?url=${window.location.href}&text=${encodedText}`;

        window.open(url, '_blank');
    };

    const handleDelete = async () => {
        if (!record?.weighing_id || !window.confirm('Are you sure you want to delete this entry?')) return;
        setIsLoading(true);
        try {
            await weighingApi.deleteRecord(record.weighing_id);
            reset();
            alert('Record deleted');
        } catch (err: any) {
            setError('Failed to delete record');
        } finally {
            setIsLoading(false);
        }
    };

    const handleNavigate = async (direction: 'prev' | 'next') => {
        if (!record?.weighing_id) return;
        try {
            const response = await weighingApi.navigate(record.weighing_id, direction);
            if (response.data) {
                setRecord(response.data);
                setVehicleReg(response.data.vehicle_reg);
                setMaterial(response.data.material_loaded || '');
                setCharges(response.data.charges?.toString() || '0');
                setCustomerName(response.data.customer?.name || response.data.customer_name || '');
                setContactNumber(response.data.customer?.contact_number || response.data.contact_number || '');
                setSecondaryContact(response.data.secondary_contact || '');
                if (response.data.transaction_date) {
                    setTransactionDate(new Date(response.data.transaction_date).toISOString().split('T')[0]);
                }

                // Advanced Payment Details
                setPaymentMode(response.data.payment_mode?.payment_mode_id?.toString() || '1');
                setBankName(response.data.bank_name || '');
                setAccountName(response.data.account_name || '');
                setAccountNumber(response.data.account_number || '');
                setBankBranch(response.data.bank_branch || '');
                setAccountType(response.data.account_type || 'Savings');

                setStage(response.data.loaded_weight ? 'completed' : 'load');
            }
        } catch (err) {
            console.error('Navigation failed');
        }
    };

    const validateMobile = (num: string) => {
        if (!num) return true;
        return /^[0-9]{10}$/.test(num);
    };

    const handlePrint = () => {
        window.print();
    };

    const reset = () => {
        setStage('tare');
        setRecord(null);
        setVehicleReg('');
        setMaterial('');
        setCharges('0');
        setCustomerName('');
        setContactNumber('');
        setSecondaryContact('');
        setTransactionDate(new Date().toISOString().split('T')[0]);
        setPaymentMode('1');
        setBankName('');
        setAccountName('');
        setAccountNumber('');
        setBankBranch('');
        setAccountType('Savings');
        setCustomer(null);
        setWeighmentType('empty');
        fetchNextSerial();
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'F2') {
                e.preventDefault();
                setLiveWeight(0);
            } else if (e.key === 'F5') {
                e.preventDefault();
                reset();
            } else if (e.key === 'Enter') {
                const target = e.target as HTMLElement;
                if (!['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) {
                    if (record && stage === 'completed') {
                        e.preventDefault();
                        handlePrint();
                    }
                }
            }
        };
        // Use window for global keyboard shortcuts
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [stage, record, transactionDate, customerName]); // Included essential dependencies for stable closures

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-slate-100 mb-2">Weighing Station</h2>
                    <p className="text-slate-400">Capture vehicle weights and process transactions.</p>
                </div>
                <div className="w-80">
                    <CustomerSearch onSelect={(c: any) => setCustomer(c)} />
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Live Weight Display */}
                <div className="lg:col-span-2 space-y-8">
                    {customer && (
                        <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-4 flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-500">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="text-xs text-indigo-400 font-bold uppercase tracking-wider">Active Customer</p>
                                    <p className="text-white font-bold tracking-tight">{customer.name}</p>
                                </div>
                            </div>
                            <button onClick={() => setCustomer(null)} className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">Change</button>
                        </div>
                    )}

                    <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-8 backdrop-blur-sm shadow-2xl overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-4 flex gap-2">
                            <select 
                                value={activeScalePort} 
                                onChange={(e) => setActiveScalePort(e.target.value)}
                                className="bg-slate-800 text-xs text-white border border-slate-700 rounded-lg px-2 outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                                {availableScales.map(s => (
                                    <option key={s.scale_id} value={s.com_port}>{s.scale_name} ({s.com_port})</option>
                                ))}
                                {availableScales.length === 0 && <option value={activeScalePort}>{activeScalePort}</option>}
                            </select>
                            <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${activeScalePort ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-700 text-slate-400'
                                }`}>
                                <div className={`w-2 h-2 rounded-full ${activeScalePort ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></div>
                                Live Scale
                            </span>
                        </div>

                        <div className="flex flex-col items-center justify-center py-10">
                            <span className="text-sm font-medium text-slate-500 uppercase tracking-widest mb-4">Current Weight</span>
                            <div className="flex items-baseline gap-4">
                                <span className="text-9xl font-black text-white tabular-nums tracking-tighter">
                                    {liveWeight.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                                </span>
                                <span className="text-4xl font-bold text-indigo-500">KG</span>
                            </div>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="bg-slate-800/30 border border-white/5 rounded-3xl p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                {error && (
                                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-xs font-bold text-center">
                                        {error}
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Transaction Date</label>
                                    <input
                                        type="date"
                                        value={transactionDate}
                                        onKeyDown={(e) => e.preventDefault()}
                                        onClick={(e) => (e.target as any).showPicker?.()}
                                        onChange={(e) => setTransactionDate(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Serial Number</label>
                                    <input
                                        type="text"
                                        value={record?.serial_number || serialNumber}
                                        readOnly
                                        className="w-full bg-slate-900/50 border border-slate-700/50 text-slate-400 px-4 py-3 rounded-xl outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Customer / Party Name</label>
                                    <select
                                        value={customer?.customer_id || ''}
                                        onChange={(e) => {
                                            const selectedId = e.target.value;
                                            if (!selectedId) {
                                                setCustomer(null);
                                                setCustomerName('');
                                                setContactNumber('');
                                                return;
                                            }
                                            const c = allCustomers.find(x => x.customer_id === parseInt(selectedId));
                                            if (c) {
                                                setCustomer(c);
                                                setCustomerName(c.name);
                                                setContactNumber(c.contact_number);
                                            }
                                        }}
                                        className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer appearance-none"
                                    >
                                        <option value="">-- Select Customer --</option>
                                        {allCustomers.map(c => (
                                            <option key={c.customer_id} value={c.customer_id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Contact Number</label>
                                    <input
                                        type="text"
                                        value={contactNumber}
                                        onChange={(e) => setContactNumber(e.target.value)}
                                        placeholder="Mobile"
                                        className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">WhatsApp Number (Optional)</label>
                                    <input
                                        type="text"
                                        value={secondaryContact}
                                        onChange={(e) => setSecondaryContact(e.target.value)}
                                        placeholder="Mobile"
                                        className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Weighment Type</label>
                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => setWeighmentType('empty')}
                                            className={`flex-1 py-3 rounded-xl border font-bold text-sm transition-all ${weighmentType === 'empty' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                                        >
                                            Empty Weight
                                        </button>
                                        <button
                                            onClick={() => setWeighmentType('loaded')}
                                            className={`flex-1 py-3 rounded-xl border font-bold text-sm transition-all ${weighmentType === 'loaded' ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                                        >
                                            Loaded Weight
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Vehicle Registration</label>
                                    <div className="relative">
                                        <Truck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                                        <input
                                            type="text"
                                            value={vehicleReg}
                                            onChange={(e) => setVehicleReg(e.target.value.toUpperCase())}
                                            placeholder="KA-01-AB-1234"
                                            disabled={stage !== 'tare'}
                                            className="w-full bg-slate-900 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all disabled:opacity-50"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-2">Loaded Material</label>
                                    <input
                                        type="text"
                                        value={material}
                                        onChange={(e) => setMaterial(e.target.value)}
                                        placeholder="Enter material..."
                                        className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Charges (₹)</label>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={charges}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                // Only allow numeric with up to 2 decimal places
                                                if (/^\d*\.?\d{0,2}$/.test(val)) {
                                                    setCharges(val);
                                                }
                                            }}
                                            placeholder="0.00"
                                            className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Payment Mode</label>
                                        <select
                                            value={paymentMode}
                                            onChange={(e) => setPaymentMode(e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                        >
                                            <option value="1">Cash</option>
                                            <option value="2">GPay</option>
                                            <option value="3">Net Banking</option>
                                        </select>
                                    </div>
                                </div>
                                {paymentMode === '3' && (
                                    <div className="pt-4 border-t border-white/10 space-y-4 animate-in slide-in-from-top-2">
                                        <div className="flex items-center gap-2 text-indigo-400 mb-2">
                                            <Building size={16} />
                                            <span className="font-bold text-sm uppercase tracking-wider">Net Banking Details</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-slate-500 mb-1">Bank Name</label>
                                                <input
                                                    type="text"
                                                    value={bankName}
                                                    onChange={(e) => setBankName(e.target.value)}
                                                    placeholder="e.g. HDFC Bank"
                                                    className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-slate-500 mb-1">A/c Holder Name</label>
                                                <input
                                                    type="text"
                                                    value={accountName}
                                                    onChange={(e) => setAccountName(e.target.value)}
                                                    className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-slate-500 mb-1">Account Number</label>
                                                <input
                                                    type="text"
                                                    value={accountNumber}
                                                    onChange={(e) => setAccountNumber(e.target.value)}
                                                    className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-slate-500 mb-1">Branch</label>
                                                <input
                                                    type="text"
                                                    value={bankBranch}
                                                    onChange={(e) => setBankBranch(e.target.value)}
                                                    className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-500 mb-1">Account Type</label>
                                            <select
                                                value={accountType}
                                                onChange={(e) => setAccountType(e.target.value)}
                                                className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                                            >
                                                <option value="Savings">Savings</option>
                                                <option value="Current">Current</option>
                                                <option value="Overdraft">Overdraft</option>
                                                <option value="Loan">Loan</option>
                                            </select>
                                        </div>
                                    </div>
                                )}
                                {paymentMode === '2' && (
                                    <div className="pt-4 border-t border-white/10 flex flex-col items-center justify-center animate-in zoom-in-95">
                                        <div className="flex items-center gap-2 text-emerald-400 mb-4">
                                            <ScanLine size={16} />
                                            <span className="font-bold text-sm uppercase tracking-wider">GPay QR Ready</span>
                                        </div>
                                        <div className="bg-white p-4 rounded-xl">
                                            <QRCodeSVG
                                                value={`upi://pay?pa=weighscale@bank&pn=WeighScale%20Company&cu=INR&am=${charges}`}
                                                size={150}
                                            />
                                        </div>
                                        <p className="text-xs text-slate-500 mt-4 text-center">Scan with any UPI app to pay <br /><span className="font-bold text-white">₹{charges || '0'}</span></p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-4 pt-4 border-t border-white/5">
                            {!record?.loaded_weight && weighmentType === 'empty' && (
                                <button
                                    onClick={handleTare}
                                    disabled={!vehicleReg || isLoading}
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} />}
                                    Capture Empty
                                </button>
                            )}
                            {!record?.loaded_weight && weighmentType === 'loaded' && (
                                <button
                                    onClick={handleLoad}
                                    disabled={!vehicleReg || isLoading}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} />}
                                    Capture Loaded
                                </button>
                            )}

                            {record && (
                                <>
                                    <button onClick={handleSave} className="px-6 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-2xl transition-all">
                                        Save
                                    </button>
                                    <button onClick={handlePrint} className="px-6 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-2xl transition-all">
                                        Print
                                    </button>
                                    <button onClick={handleDelete} className="px-6 bg-rose-600/20 hover:bg-rose-600/30 text-rose-500 font-bold rounded-2xl transition-all">
                                        Delete
                                    </button>
                                </>
                            )}

                            {(stage === 'completed' || !isLoading) && (
                                <button onClick={reset} className="px-6 bg-slate-800 text-slate-400 hover:text-white font-bold rounded-2xl transition-all">
                                    New
                                </button>
                            )}
                        </div>

                        <div className="flex justify-between items-center pt-4 text-slate-500">
                            <div className="flex gap-2">
                                <button onClick={() => handleNavigate('prev')} disabled={!record} className="p-2 hover:bg-white/5 rounded-lg disabled:opacity-20">Previous</button>
                                <button onClick={() => handleNavigate('next')} disabled={!record} className="p-2 hover:bg-white/5 rounded-lg disabled:opacity-20">Next</button>
                            </div>
                            <span className="text-xs uppercase tracking-widest font-bold">
                                Stage: <span className="text-indigo-400">{stage}</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Transaction Summary */}
                <div className="space-y-6">
                    <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-6 backdrop-blur-sm">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <Info className="text-indigo-400" size={20} />
                            Summary
                        </h3>

                        <div className="space-y-4">
                            <div className="flex justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5">
                                <span className="text-slate-400">Tare Weight</span>
                                <span className="text-white font-bold">
                                    {(record?.tare_weight !== undefined && record?.tare_weight !== null)
                                        ? `${Number(record.tare_weight).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} KG`
                                        : '--'}
                                </span>
                            </div>
                            <div className="flex justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5">
                                <span className="text-slate-400">Loaded Weight</span>
                                <span className="text-white font-bold">
                                    {(record?.loaded_weight !== undefined && record?.loaded_weight !== null)
                                        ? `${Number(record.loaded_weight).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} KG`
                                        : '--'}
                                </span>
                            </div>
                            <div className="pt-4 border-t border-slate-700 flex justify-between items-center">
                                <span className="text-slate-100 font-bold">Net Weight</span>
                                <span className="text-2xl font-black text-indigo-400">
                                    {(record?.net_weight !== undefined && record?.net_weight !== null)
                                        ? `${Number(record.net_weight).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} KG`
                                        : '--'}
                                </span>
                            </div>
                        </div>

                        {record && (
                            <div className="mt-8 flex gap-3">
                                <button
                                    onClick={() => shareSocial('whatsapp')}
                                    className="flex-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/20 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                                >
                                    WhatsApp
                                </button>
                                <button
                                    onClick={() => shareSocial('telegram')}
                                    className="flex-1 bg-sky-600/20 hover:bg-sky-600/30 text-sky-400 border border-sky-500/20 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                                >
                                    Telegram
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-6 shadow-2xl">
                        <h3 className="text-white font-bold mb-4">Quick Shortcuts</h3>
                        <ul className="space-y-3 text-sm text-indigo-100">
                            <li onClick={() => setLiveWeight(0)} className="flex items-center gap-2 bg-white/10 p-2 rounded-lg cursor-pointer hover:bg-white/20 transition-all">
                                <div className="w-6 h-6 bg-white/20 rounded flex items-center justify-center text-[10px] font-mono">F2</div>
                                Zero Scale
                            </li>
                            <li onClick={(e) => { e.preventDefault(); reset(); }} className="flex items-center gap-2 bg-white/10 p-2 rounded-lg cursor-pointer hover:bg-white/20 transition-all">
                                <div className="w-6 h-6 bg-white/20 rounded flex items-center justify-center text-[10px] font-mono">F5</div>
                                Fresh List
                            </li>
                            <li onClick={() => {
                                if (record && stage === 'completed') {
                                    handlePrint();
                                } else {
                                    alert('Cannot print: Record is not completed.');
                                }
                            }} className="flex items-center gap-2 bg-white/10 p-2 rounded-lg cursor-pointer hover:bg-white/20 transition-all">
                                <div className="w-6 h-6 bg-white/20 rounded flex items-center justify-center text-[10px] font-mono">ENTER</div>
                                Print Slip
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
            {/* <VirtualPortSimulator activeScalePort={activeScalePort} /> */}
        </div>
    );
};

export default WeighingDashboard;
