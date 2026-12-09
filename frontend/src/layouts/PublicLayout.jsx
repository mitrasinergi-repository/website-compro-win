import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import apiClient from '../api/client';

const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/about', label: 'About' },
    { to: '/services', label: 'Services' },
    { to: '/portfolio', label: 'Portfolio' },
    { to: '/news', label: 'News' },
    { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {

    useEffect(() => {
        if (! sessionStorage.getItem('wavetek_visit_Tracked')) {
            apiClient
                .post('/public/track-visit')
                .then(() => sessionStorage.setItem('wavetek_visit_Tracked', '1'))
                .catch(() => {});
        }
    }, []);

    return (
        <div className="flex min-h-screen flex-col">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
                    <Link
                        to="/"
                        className="text-lg font-bold tracking-tight text-slate-900"
                    >
                        WAVETEK
                    </Link>
                    <nav className="flex flex-wrap items-center gap-5 text-sm font-medium">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                className={({ isActive }) =>
                                    isActive
                                        ? 'text-blue-600'
                                        : 'text-slate-600 hover:text-slate-900'
                                }
                            >
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
                <Outlet />
            </main>

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row">
                    <span>
                        © {new Date().getFullYear()} PT Wavetek. Seluruh hak
                        cipta dilindungi.
                    </span>
                    <Link to="/admin" className="hover:text-slate-700">
                        Panel Admin
                    </Link>
                </div>
            </footer>
        </div>
    );
}
