import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./auth/AuthContext";
import { GuestOnly, RequireAuth, RequirePermission } from "./auth/guards";
import AdminLayout from "./layouts/AdminLayout";
import PublicLayout from "./layouts/PublicLayout";
import AdminClients from "./pages/admin/ClientAdmin";
import Dashboard from "./pages/admin/Dashboard";
import AdminJobs from "./pages/admin/JobAdmin";
import Login from "./pages/admin/Login";
import AdminMenus from "./pages/admin/Menus";
import AdminMessages from "./pages/admin/Messages";
import AdminPosts from "./pages/admin/Posts";
import AdminProjects from "./pages/admin/ProjectAdmin";
import AdminProjectCategories from "./pages/admin/ProjectCategories";
import AdminServices from "./pages/admin/Services";
import AdminSolutions from "./pages/admin/Solutions";
import AdminSettings from "./pages/admin/Settings";
import AdminTeam from "./pages/admin/Team";
import AdminUserGroups from "./pages/admin/UserGroups";
import AdminUsers from "./pages/admin/Users";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import Home from "./pages/public/Home";
import News from "./pages/public/News";
import Portfolio from "./pages/public/Portfolio";
import Products from "./pages/public/Products";
import Services from "./pages/public/Services";
import SolutionDetail from "./pages/public/SolutionDetail";
import AdminGallery from "./pages/admin/GalleryAdmin";
import AdminCompanyProfile from "./pages/admin/CompanyProfile";
import AdminProducts from './pages/admin/ProductAdmin';
import ConfigMailAdmin from './pages/admin/ConfigMailAdmin';
import HeroAdmin from './pages/admin/HeroAdmin';

import { LanguageProvider } from "./i18n/LanguageContext";

export default function App() {
    return (
        <LanguageProvider>
        <AuthProvider>
            <BrowserRouter>
            <Toaster position="top-right" richColors />
                <Routes>
                    {/* Halaman Publik */}
                    <Route element={<PublicLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/products" element={<Products />} />
                        <Route path="/solutions/:id" element={<SolutionDetail />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/services" element={<Services />} />
                        <Route path="/portfolio" element={<Portfolio />} />
                        <Route path="/news" element={<News />} />
                        <Route path="/contact" element={<Contact />} />
                    </Route>

                    {/* Login Admin */}
                    <Route element={<GuestOnly />}>
                        <Route path="/admin/login" element={<Login />} />
                    </Route>

                    {/* Panel Admin (/admin/*) */}
                    <Route path="/admin" element={<RequireAuth />}>
                        <Route element={<AdminLayout />}>
                            <Route index element={<Dashboard />} />
                            <Route path="dashboard" element={<Dashboard />} />
                            <Route
                                path="company-profile"
                                element={<AdminCompanyProfile />}
                            />
                            <Route path="jobs" element={<AdminJobs />} />
                            <Route
                                path="services"
                                element={<AdminServices />}
                            />
                            <Route
                                path="solutions"
                                element={<AdminSolutions />}
                            />
                            <Route
                                path="hero"
                                element={<HeroAdmin />}
                            />
                            <Route
                                path="projects"
                                element={<AdminProjects />}
                            />
                            {/* <Route path="project-categories" element={<AdminProjectCategories />} /> */}
                            {/* <Route path="clients" element={<AdminClients />} /> */}
                            <Route path="gallery" element={<AdminGallery />} />
                            <Route path="products" element={<AdminProducts />} />
                            <Route path="team" element={<AdminTeam />} />
                            <Route path="posts" element={<AdminPosts />} />
                            <Route path="messages" element={<AdminMessages />} />
                            <Route path="config-email" element={<ConfigMailAdmin />} />
                            <Route path="settings" element={<AdminSettings />} />
                            <Route path="clients" element={<AdminClients /> } />

                            {/* Modul User Management */}
                            <Route
                                element={
                                    <RequirePermission permission="users" />
                                }
                            >
                                <Route path="users" element={<AdminUsers />} />
                            </Route>
                            <Route
                                element={
                                    <RequirePermission permission="usergroup" />
                                }
                            >
                                <Route
                                    path="usergroup"
                                    element={<AdminUserGroups />}
                                />
                            </Route>
                            <Route
                                element={
                                    <RequirePermission permission="menus" />
                                }
                            >
                                <Route path="menus" element={<AdminMenus />} />
                            </Route>
                        </Route>
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
        </LanguageProvider>
    );
}