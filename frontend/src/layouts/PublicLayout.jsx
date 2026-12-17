import { useEffect } from "react";
import { Link, Outlet } from "react-router-dom";
import apiClient from "../api/client";
import Shared_Navbar from "../components/public/Shared_Navbar";

export default function PublicLayout() {
    useEffect(() => {
        if (!sessionStorage.getItem("wavetek_visit_Tracked")) {
            apiClient
                .post("/public/track-visit")
                .then(() =>
                    sessionStorage.setItem("wavetek_visit_Tracked", "1"),
                )
                .catch(() => {});
        }
    }, []);

    return (
        <div className="flex min-h-screen flex-col">
            <Shared_Navbar />

            <main className="flex-1">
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
