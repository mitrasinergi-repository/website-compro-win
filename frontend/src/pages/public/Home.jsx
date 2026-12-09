import { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import Hero from '../../components/public/Hero';
import ProjectGrid from '../../components/public/ProjectGrid';
import ServiceList from '../../components/public/ServiceList';

export default function Home() {
    const [services, setServices] = useState([]);
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        apiClient
            .get('/public/services')
            .then((res) => setServices(res?.data || []))
            .catch(() => {});
        apiClient
            .get('/public/projects')
            .then((res) => setProjects(res?.data || []))
            .catch(() => {});
    }, []);

    return (
        <div className="space-y-12">
            <Hero />
            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-900">
                    Layanan Kami
                </h2>
                <ServiceList services={services} />
            </section>
            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-900">
                    Portofolio Terbaru
                </h2>
                <ProjectGrid projects={projects} />
            </section>
        </div>
    );
}
