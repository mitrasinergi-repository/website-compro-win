import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Shared_useProducts from "../../hooks/Shared_useProducts";
import Shared_useSolutions from "../../hooks/Shared_useSolutions";
import { useLanguage } from "../../i18n/LanguageContext";

function FlagIcon({ lang }) {
    if (lang === "id") {
        return (
            <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0 rounded-full"
                aria-hidden="true"
            >
                <defs>
                    <clipPath id="flag-id-clip">
                        <circle cx="12" cy="12" r="12" />
                    </clipPath>
                </defs>
                <g clipPath="url(#flag-id-clip)">
                    <rect width="24" height="12" fill="#E70011" />
                    <rect y="12" width="24" height="12" fill="#FFFFFF" />
                </g>
                <circle cx="12" cy="12" r="11.5" fill="none" stroke="#D9DEDB" />
            </svg>
        );
    }
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 shrink-0 rounded-full"
            aria-hidden="true"
        >
            <defs>
                <clipPath id="flag-en-clip">
                    <circle cx="12" cy="12" r="12" />
                </clipPath>
            </defs>
            <g clipPath="url(#flag-en-clip)">
                <rect width="24" height="24" fill="#012169" />
                <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4" />
                <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="1.6" />
                <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="7" />
                <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="4" />
            </g>
            <circle cx="12" cy="12" r="11.5" fill="none" stroke="#D9DEDB" />
        </svg>
    );
}

export default function Shared_Navbar() {
    const { lang, toggleLang } = useLanguage();
    const { products } = Shared_useProducts();
    const { solutions } = Shared_useSolutions();
    const [isOpen, setIsOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [mobileExpanded, setMobileExpanded] = useState(null);
    const location = useLocation();

    const productChildren = [
        {
            key: "all-products",
            nameId: "Semua Produk",
            nameEn: "All Products",
            path: "/products",
        },
        ...products.map((item) => ({
            key: `product-${item.id}`,
            nameId: item.name_id || item.title_id || item.name || `Produk ${item.id}`,
            nameEn: item.name_en || item.title_en || item.name || `Product ${item.id}`,
            path: `/products?product=${item.id}`,
        })),
    ];

    // Solusi tidak memiliki halaman "Semua Solusi", langsung mengarah ke masing-masing solusi
    const solutionChildren = solutions.map((item) => ({
        key: `solution-${item.id}`,
        nameId: item.title_id || item.title_en || `Solusi ${item.id}`,
        nameEn: item.title_en || item.title_id || `Solution ${item.id}`,
        path: `/solutions/${item.id}`,
    }));

    const navLinks = [
        { key: "home", nameId: "Beranda", nameEn: "Home", path: "/" },
        {
            key: "products",
            nameId: "Produk",
            nameEn: "Products",
            path: "/products",
            hasAllPage: true,
            children: productChildren,
        },
        {
            key: "solutions",
            nameId: "Solusi",
            nameEn: "Solutions",
            activePrefix: "/solutions",
            hasAllPage: false,
            children: solutionChildren,
        },
        { key: "projects", nameId: "Proyek", nameEn: "Projects", path: "/projects" },
        { key: "about", nameId: "Tentang", nameEn: "About", path: "/about" },
        { key: "gallery", nameId: "Galeri", nameEn: "Gallery", path: "/gallery" },
        { key: "career", nameId: "Karier", nameEn: "Career", path: "/career" },
    ];

    const getName = (link) => (lang === "id" ? link.nameId : link.nameEn);

    const isLinkActive = (link) => {
        if (link.path === "/") return location.pathname === "/";
        const prefix = link.activePrefix || link.path?.split("?")[0];
        return prefix ? location.pathname.startsWith(prefix) : false;
    };

    const desktopLinkClass = (active) =>
        `rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
            active
                ? "bg-[#254B38] text-white font-semibold shadow-sm"
                : "text-body hover:text-primary"
        }`;

    const LanguageButton = ({ className = "" }) => (
        <button
            type="button"
            onClick={toggleLang}
            aria-label={
                lang === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"
            }
            className={`flex items-center gap-2 rounded-full border-2 border-primary px-4 py-1.5 text-sm font-semibold text-primary transition-colors hover:bg-primary-light ${className}`}
        >
            <FlagIcon lang={lang} />
            {lang.toUpperCase()}
        </button>
    );

    return (
        <nav
            className="fixed top-4 left-1/2 z-50 w-[94%] max-w-6xl -translate-x-1/2"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
            {/* Floating rounded bar */}
            <div className="flex items-center justify-between rounded-full border border-slate-200/80 bg-white/95 px-10 py-3 shadow-lg backdrop-blur">
                {/* Logo */}
                <Link to="/" className="flex shrink-0 items-center">
                    <img
                        src="/images/logo-win.png"
                        alt="Wavetek"
                        className="h-10 w-auto"
                    />
                </Link>

                {/* Menu Desktop + Action Buttons */}
                <div className="hidden items-center gap-8 lg:flex">
                    <div className="flex items-center space-x-3">
                        {navLinks.map((link) => {
                            const active = isLinkActive(link);

                            if (link.children) {
                                return (
                                    <div
                                        key={link.key}
                                        className="relative"
                                        onMouseEnter={() => setOpenDropdown(link.key)}
                                        onMouseLeave={() => setOpenDropdown(null)}
                                    >
                                        {link.hasAllPage ? (
                                            <Link
                                                to={link.path}
                                                className={`flex items-center gap-1.5 ${desktopLinkClass(active)}`}
                                            >
                                                {getName(link)}
                                                {link.key === "solutions" && (
                                                    <ChevronDown className="h-4 w-4" />
                                                )}
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenDropdown((prev) =>
                                                        prev === link.key ? null : link.key,
                                                    )
                                                }
                                                className={`flex cursor-pointer items-center gap-1.5 ${desktopLinkClass(active)}`}
                                            >
                                                {getName(link)}
                                                <ChevronDown className="h-4 w-4" />
                                            </button>
                                        )}

                                        {openDropdown === link.key && (
                                            <div className="absolute top-full left-0 w-64 pt-3">
                                                <div className="max-h-80 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
                                                    {link.children.length === 0 ? (
                                                        <span className="block px-4 py-2.5 text-sm text-slate-400">
                                                            {lang === "id"
                                                                ? "Belum ada data solusi"
                                                                : "No solutions available"}
                                                        </span>
                                                    ) : (
                                                        link.children.map((child) => (
                                                            <Link
                                                                key={child.key}
                                                                to={child.path}
                                                                onClick={() =>
                                                                    setOpenDropdown(null)
                                                                }
                                                                className="block rounded-xl px-4 py-2.5 text-sm font-medium text-body transition-colors hover:bg-primary-light hover:text-primary"
                                                            >
                                                                {getName(child)}
                                                            </Link>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            }

                            return (
                                <Link
                                    key={link.key}
                                    to={link.path}
                                    className={desktopLinkClass(active)}
                                >
                                    {getName(link)}
                                </Link>
                            );
                        })}
                    </div>

                    <div className="flex items-center space-x-3">
                        <Link
                            to="/contact"
                            className="flex items-center gap-2 rounded-full border-2 border-primary bg-primary px-5 py-2 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-transparent hover:text-primary"
                        >
                            {lang === "id" ? "Hubungi Kami" : "Contact Us"}
                            <ArrowRight size={16} />
                        </Link>
                        <LanguageButton />
                    </div>
                </div>

                {/* Hamburger Menu (Mobile) */}
                <div className="flex items-center lg:hidden">
                    <button
                        type="button"
                        onClick={() => setIsOpen(!isOpen)}
                        className="text-primary focus:outline-none"
                    >
                        {isOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {isOpen && (
                <div className="mt-2 max-h-[75vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-xl lg:hidden">
                    <div className="space-y-1 px-4 pt-4 pb-6">
                        {navLinks.map((link) => {
                            const active = isLinkActive(link);
                            const isExpanded = mobileExpanded === link.key;
                            const mobileClass = `flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                                active
                                    ? "bg-primary text-white"
                                    : "text-body hover:bg-primary-light hover:text-primary"
                            }`;

                            if (link.children) {
                                return (
                                    <div key={link.key}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setMobileExpanded((prev) =>
                                                    prev === link.key ? null : link.key,
                                                )
                                            }
                                            className={mobileClass}
                                        >
                                            <span>{getName(link)}</span>
                                            <ChevronDown
                                                className={`h-4 w-4 transition-transform ${
                                                    isExpanded ? "rotate-180" : ""
                                                }`}
                                            />
                                        </button>
                                        {isExpanded && (
                                            <div className="mt-1 ml-4 space-y-1 border-l-2 border-primary-icon pl-3">
                                                {link.children.length === 0 ? (
                                                    <span className="block px-3 py-2 text-sm text-slate-400">
                                                        {lang === "id"
                                                            ? "Belum ada data solusi"
                                                            : "No solutions available"}
                                                    </span>
                                                ) : (
                                                    link.children.map((child) => (
                                                        <Link
                                                            key={child.key}
                                                            to={child.path}
                                                            onClick={() => setIsOpen(false)}
                                                            className="block rounded-lg px-3 py-2 text-sm text-body hover:bg-primary-light hover:text-primary"
                                                        >
                                                            {getName(child)}
                                                        </Link>
                                                    ))
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            }

                            return (
                                <Link
                                    key={link.key}
                                    to={link.path}
                                    className={mobileClass}
                                    onClick={() => setIsOpen(false)}
                                >
                                    <span>{getName(link)}</span>
                                </Link>
                            );
                        })}

                        <div className="flex flex-col gap-3 pt-4">
                            <Link
                                to="/contact"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center justify-center gap-2 rounded-full border-2 border-primary bg-primary px-4 py-3 font-semibold text-white transition-all hover:bg-transparent hover:text-primary"
                            >
                                {lang === "id" ? "Hubungi Kami" : "Contact Us"}
                                <ArrowRight size={18} />
                            </Link>
                            <LanguageButton className="justify-center py-3" />
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
