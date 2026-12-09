import { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import ServiceList from '../../components/public/ServiceList';

export default function Services() {
    const [services, setServices] = useState([]);

    useEffect(() => {
        apiClient
            .get('/public/services')
            .then((res) => setServices(res?.data || []))
            .catch(() => {});
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-900">Layanan</h1>
            <ServiceList services={services} />
        </div>
    );
}
