import { useState } from "react";
import {
    Briefcase,
    Lightbulb,
    Building2,
    ChevronDown,
    ChevronUp,
    Folder,
    Home,
    Image,
    Lock,
    LogOut,
    Mail,
    MonitorPlay,
    Settings,
    Shield,
    Tag,
    UserCheck,
    Users,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const ROUTE_ALIASES = {
    dashboard: "/admin",
    users: "/admin/users",
    usergroup: "/admin/usergroup",
    menus: "/admin/menus",
    jobs: "/admin/jobs",
    client: '/admin/clients',
    service: "/admin/services",
    solution: "/admin/solutions",
    solutions: "/admin/solutions",
    project: "/admin/projects",
    // project_category: '/admin/project-categories',
    message: '/admin/messages',
    compro: '/admin/company-profile',
    config_mail: '/admin/config-email',
    gallery: '/admin/gallery',
    'gallery/gallery_upload' : '/admin/gallery',
    product: '/admin/products',
    'product/product_list' : '/admin/products',
    hero: '/admin/hero',
};

function resolveAdminPath(route) {
    if (!route) return "/admin";
    const clean = String(route).replace(/^\/+|\/+$/g, "");
    if (ROUTE_ALIASES[clean]) return ROUTE_ALIASES[clean];
    return clean.startsWith("admin/") ? `/${clean}` : `/admin/${clean}`;
}

function renderMenuIcon(iconName) {
    const key = String(iconName || "").toLowerCase();
    if (key.includes("home")) return <Home className="h-4 w-4 shrink-0" />;
    if (key.includes("lightbulb") || key.includes("box"))
        return <Lightbulb className="h-4 w-4 shrink-0" />;
    if (key.includes("user-lock") || key.includes("lock"))
        return <Lock className="h-4 w-4 shrink-0" />;
    if (key.includes("shield")) return <Shield className="h-4 w-4 shrink-0" />;
    if (key.includes("users")) return <Users className="h-4 w-4 shrink-0" />;
    if (key.includes("building"))
        return <Building2 className="h-4 w-4 shrink-0" />;
    if (key.includes("friend"))
        return <UserCheck className="h-4 w-4 shrink-0" />;
    if (key.includes("handshake"))
        return <Briefcase className="h-4 w-4 shrink-0" />;
    if (key.includes("briefcase"))
        return <Folder className="h-4 w-4 shrink-0" />;
    if (key.includes("folder")) return <Image className="h-4 w-4 shrink-0" />;
    if (key.includes("envelope")) return <Mail className="h-4 w-4 shrink-0" />;
    if (key.includes("image"))
        return <MonitorPlay className="h-4 w-4 shrink-0" />;
    return <Settings className="h-4 w-4 shrink-0" />;
}

export default function AdminLayout() {
    const { user, menus, logout } = useAuth();
    const location = useLocation();
    const [openDropdowns, setOpenDropdowns] = useState({});

    const toggleDropdown = (id) => {
        setOpenDropdowns((prev) => ({
            ...prev,
            [id]: prev[id] === undefined ? false : !prev[id],
        }));
    };

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
            isActive
                ? "bg-blue-800 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`;

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Sidebar */}
            <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-slate-200 bg-white p-4">
                <div>
                    <div className="mb-1 px-2 text-lg font-semibold text-slate-800">
                        Panel Admin
                    </div>
                    {user?.group_name && (
                        <div className="mb-5 px-2 text-xs text-slate-400">
                            Role: {user.group_name}
                        </div>
                    )}

                    <nav className="space-y-1">
                        {menus.map((menu) => {
                            if (menu.is_dropdown) {
                                const children = menu.children || [];
                                const hasActiveChild = children.some((sub) =>
                                    location.pathname.startsWith(
                                        resolveAdminPath(sub.route),
                                    ),
                                );
                                const isOpen =
                                    openDropdowns[menu.id] ??
                                    (hasActiveChild || true);

                                return (
                                    <div key={menu.id}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleDropdown(menu.id)
                                            }
                                            className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                                                hasActiveChild
                                                    ? "text-blue-800"
                                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                            }`}
                                        >
                                            <span className="flex items-center gap-3">
                                                {renderMenuIcon(menu.icon)}
                                                <span>{menu.title}</span>
                                            </span>
                                            {isOpen ? (
                                                <ChevronUp className="h-4 w-4 text-slate-400" />
                                            ) : (
                                                <ChevronDown className="h-4 w-4 text-slate-400" />
                                            )}
                                        </button>

                                        {isOpen && children.length > 0 && (
                                            <div className="mt-1 space-y-1 pl-9">
                                                {children.map((sub) => (
                                                    <NavLink
                                                        key={sub.id}
                                                        to={resolveAdminPath(
                                                            sub.route,
                                                        )}
                                                        className={({
                                                            isActive,
                                                        }) =>
                                                            `block rounded-md px-3 py-2 text-sm transition ${
                                                                isActive
                                                                    ? "font-semibold text-blue-800"
                                                                    : "text-slate-500 hover:text-slate-900"
                                                            }`
                                                        }
                                                    >
                                                        {sub.title}
                                                    </NavLink>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            }

                            const targetPath = resolveAdminPath(menu.route);
                            return (
                                <NavLink
                                    key={menu.id}
                                    to={targetPath}
                                    end={targetPath === "/admin"}
                                    className={linkClass}
                                >
                                    {renderMenuIcon(menu.icon)}
                                    <span>{menu.title}</span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* Tombol Logout */}
                <div className="pt-6">
                    <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-500 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-neutral-600"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Logout ({user?.name || "admin"})</span>
                    </button>
                </div>
            </aside>

            {/* Konten Utama */}
            <main className="flex-1 overflow-x-hidden p-6">
                <Outlet />
            </main>
        </div>
    );
}
