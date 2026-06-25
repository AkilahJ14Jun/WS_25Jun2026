import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000',
});

export const weighingApi = {
    createTare: (data: {
        station_id: number;
        scale_id: number;
        vehicle_reg: string;
        customer_id?: number;
        customer_name?: string;
        contact_number?: string;
        secondary_contact?: string;
        transaction_date?: Date;
    }) => api.post('/weighings/tare', data),

    captureLoadedWeight: (id: number) =>
        api.put(`/weighings/${id}/load`),

    updateRecord: (id: number, data: any) =>
        api.patch(`/weighings/${id}`, data),

    deleteRecord: (id: number) =>
        api.delete(`/weighings/${id}`),

    navigate: (currentId: number, direction: 'prev' | 'next') =>
        api.get(`/weighings/${currentId}/navigation`, { params: { direction } }),

    getNextSerial: () => api.get('/weighings/next-serial'),
    getLastValidTare: (reg: string) => api.get(`/weighings/vehicle/${reg}/last-valid-tare`),

    getPorts: () => api.get('/weighings/ports'),
    simulateWeight: (sourcePort: string, targetPort: string, weight: number) => 
        api.post('/weighings/simulator', { sourcePort, targetPort, weight }),
    getLiveWeight: (port: string) => api.get(`/weighings/live-weight`, { params: { port } }),
};

export const configurationApi = {
    getScales: (stationId: number) => api.get('/configuration/scales', { params: { stationId } }),
    createScale: (data: any) => api.post('/configuration/scales', data),
    updateScale: (id: number, data: any) => api.put(`/configuration/scales/${id}`, data),
    deleteScale: (id: number) => api.delete(`/configuration/scales/${id}`),
    getCameras: (stationId: number) => api.get('/configuration/cameras', { params: { stationId } }),
    createCamera: (data: any) => api.post('/configuration/cameras', data),
    updateCamera: (id: number, data: any) => api.put(`/configuration/cameras/${id}`, data),
    deleteCamera: (id: number) => api.delete(`/configuration/cameras/${id}`),
    getPaymentModes: () => api.get('/configuration/payment-modes'),
};

export const customerApi = {
    getCustomers: () => api.get('/customers'),
    searchCustomers: (query: string) => api.get('/customers/search', { params: { q: query } }),
    createCustomer: (data: any) => api.post('/customers', data),
    updateCustomer: (id: number, data: any) => api.put(`/customers/${id}`, data),
};

export default api;
