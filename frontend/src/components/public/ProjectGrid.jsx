import Card from '../ui/Card';

export default function ProjectGrid({ projects = [] }) {
    if (!projects.length) {
        return (
            <p className="text-sm text-slate-500">
                Belum ada portofolio proyek yang ditampilkan.
            </p>
        );
    }

    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
                <Card key={project.id || project.title} title={project.title}>
                    <p className="text-sm text-slate-600">
                        {project.summary || project.description}
                    </p>
                </Card>
            ))}
        </div>
    );
}
