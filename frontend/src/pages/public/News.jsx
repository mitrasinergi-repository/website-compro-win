import { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import Card from '../../components/ui/Card';

export default function News() {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        apiClient
            .get('/public/posts')
            .then((res) => setPosts(res?.data || []))
            .catch(() => {});
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-900">
                Berita & Artikel
            </h1>
            {posts.length === 0 ? (
                <p className="text-sm text-slate-500">
                    Belum ada berita atau artikel yang dipublikasikan.
                </p>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.map((post) => (
                        <Card key={post.id || post.title} title={post.title}>
                            <p className="text-sm text-slate-600">
                                {post.excerpt}
                            </p>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
