import { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import ProjectGrid from '../../components/public/ProjectGrid';

export default function Portfolio() {
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        apiClient
            .get('/public/projects')
            .then((res) => setProjects(res?.data || []))
            .catch(() => {});
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-900">Portofolio</h1>
            <ProjectGrid projects={projects} />
        </div>
    );
}
