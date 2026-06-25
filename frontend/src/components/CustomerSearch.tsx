import React, { useState, useEffect } from 'react';
import { Search, UserPlus, MapPin, Phone } from 'lucide-react';
import api from '../api/client';

interface Customer {
    customer_id: number;
    name: string;
    contact_number: string;
    location: string;
}

interface CustomerSearchProps {
    onSelect: (customer: Customer) => void;
}

const CustomerSearch: React.FC<CustomerSearchProps> = ({ onSelect }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (query.length < 2) {
            setResults([]);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            setLoading(true);
            try {
                const response = await api.get(`/customers/search?q=${query}`);
                setResults(response.data);
            } catch (error) {
                console.error('Search error:', error);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [query]);

    return (
        <div className="relative">
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name or number..."
                    className="w-full bg-slate-900/50 border border-slate-700/50 text-white pl-12 pr-4 py-3 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                />
            </div>

            {results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-64 overflow-y-auto backdrop-blur-xl">
                    {results.map((customer) => (
                        <button
                            key={customer.customer_id}
                            onClick={() => {
                                onSelect(customer);
                                setQuery('');
                                setResults([]);
                            }}
                            className="w-full text-left p-4 hover:bg-indigo-600/20 border-b border-slate-700/50 last:border-none transition-colors group"
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-white group-hover:text-indigo-300 transition-colors uppercase tracking-tight">{customer.name}</p>
                                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                                        <span className="flex items-center gap-1"><Phone size={12} /> {customer.contact_number}</span>
                                        <span className="flex items-center gap-1"><MapPin size={12} /> {customer.location}</span>
                                    </div>
                                </div>
                                <UserPlus size={18} className="text-slate-600 group-hover:text-indigo-400" />
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {loading && (
                <div className="absolute top-1/2 right-4 -translate-y-1/2">
                    <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}
        </div>
    );
};

export default CustomerSearch;
