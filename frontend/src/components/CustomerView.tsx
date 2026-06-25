import React, { useState, useEffect } from 'react';
import { Users, Search, Plus, Edit2, Phone, MapPin, Loader2, X } from 'lucide-react';
import { customerApi } from '../api/client';

const CustomerView: React.FC = () => {
    const [customers, setCustomers] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        contact_number: '',
        location: '',
        tare_validity_hours: 24
    });

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        setIsLoading(true);
        try {
            const response = searchQuery
                ? await customerApi.searchCustomers(searchQuery)
                : await customerApi.getCustomers();
            setCustomers(response.data);
        } catch (err) {
            console.error('Failed to fetch customers');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchCustomers();
    };

    const openModal = (customer: any = null) => {
        if (customer) {
            setEditingCustomer(customer);
            setFormData({
                name: customer.name,
                contact_number: customer.contact_number,
                location: customer.location || '',
                tare_validity_hours: customer.tare_validity_hours || 24
            });
        } else {
            setEditingCustomer(null);
            setFormData({ name: '', contact_number: '', location: '', tare_validity_hours: 24 });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.contact_number && !/^[0-9]{10}$/.test(formData.contact_number)) {
            alert('Please enter a valid 10-digit mobile number');
            return;
        }

        setIsLoading(true);
        try {
            if (editingCustomer) {
                await customerApi.updateCustomer(editingCustomer.customer_id, formData);
            } else {
                await customerApi.createCustomer(formData);
            }
            setIsModalOpen(false);
            fetchCustomers();
        } catch (err) {
            alert('Failed to save customer');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-6xl mx-auto">
            <header className="mb-10 flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-slate-100 mb-2">Customer Management</h2>
                    <p className="text-slate-400">View and manage the customer master database.</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
                >
                    <Plus size={20} />
                    Add Customer
                </button>
            </header>

            <div className="bg-slate-800/30 border border-white/5 rounded-3xl p-8 backdrop-blur-sm">
                <form onSubmit={handleSearch} className="relative mb-8">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                    <input
                        type="text"
                        placeholder="Search by name or contact number..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-900/50 border border-slate-700 text-white pl-12 pr-4 py-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading ? (
                        <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-500 gap-4">
                            <Loader2 className="animate-spin text-indigo-500" size={40} />
                            <p className="font-medium">Loading customers...</p>
                        </div>
                    ) : customers.length > 0 ? (
                        customers.map((c) => (
                            <div key={c.customer_id} className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 hover:border-indigo-500/30 transition-all group relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => openModal(c)}
                                        className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg hover:bg-indigo-500 hover:text-white transition-all"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                </div>

                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-12 h-12 bg-indigo-600/20 text-indigo-400 rounded-xl flex items-center justify-center font-bold text-xl uppercase">
                                        {c.name[0]}
                                    </div>
                                    <div>
                                        <h4 className="text-white font-bold text-lg leading-tight">{c.name}</h4>
                                        <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mt-1">ID: CUS-{c.customer_id.toString().padStart(4, '0')}</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <Phone size={16} className="text-indigo-400/50" />
                                        <span className="text-sm font-medium">{c.contact_number}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <MapPin size={16} className="text-indigo-400/50" />
                                        <span className="text-sm font-medium">{c.location || 'No location set'}</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center">
                            <div className="w-16 h-16 bg-slate-800 rounded-3xl mx-auto flex items-center justify-center text-slate-600 mb-4">
                                <Users size={32} />
                            </div>
                            <p className="text-slate-500 font-medium">No customers found.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md p-8 shadow-2xl relative animate-in zoom-in-95 duration-300">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 p-2 text-slate-500 hover:text-white transition-colors"
                        >
                            <X size={24} />
                        </button>

                        <h3 className="text-2xl font-bold text-white mb-6">
                            {editingCustomer ? 'Edit Customer' : 'New Customer'}
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    placeholder="Enter customer name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Contact Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="tel"
                                        value={formData.contact_number}
                                        onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                                        className="w-full bg-slate-800 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                        placeholder="Mobile or WhatsApp"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Location (Optional)</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className="w-full bg-slate-800 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                        placeholder="City/Region"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-2">Tare Validity (Hours)</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={formData.tare_validity_hours}
                                    onChange={(e) => setFormData({ ...formData, tare_validity_hours: parseInt(e.target.value) })}
                                    className="w-full bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    placeholder="24"
                                />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-[2] px-4 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Save Customer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerView;
