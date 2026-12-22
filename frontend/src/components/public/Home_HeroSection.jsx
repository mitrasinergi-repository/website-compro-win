import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

function SmartLink({ to, className, style, children }) {
    const href = (to || "").trim() || "/";
    const isExternal =
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:");

    if (isExternal) {
        return (
            <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={
                    href.startsWith("http") ? "noopener noreferrer" : undefined
                }
                className={className}
                style={style}
            >
                {children}
            </a>
        );
    }

    return (
        <Link to={href} className={className} style={style}>
            {children}
        </Link>
    );
}

export default function Home_HeroSection({
    slides = [],
    tagline,
    subtitle,
    bgImage,
}) {
    const { pick, t } = useLanguage();

    const normalizedSlides = useMemo(
        () =>
            Array.isArray(slides) && slides.length > 0
                ? slides
                : [
                      {
                          id: "fallback-1",
                          image_url:
                              bgImage ||
                              "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1920&q=80",
                          title_id: tagline,
                          title_en: tagline,
                          subtitle_id: subtitle,
                          subtitle_en: subtitle,
                          primary_button_text_id: t("home.hero.viewProducts"),
                          primary_button_text_en: t("home.hero.viewProducts"),
                          primary_button_url: "/products",
                          secondary_button_text_id: t("home.hero.contact"),
                          secondary_button_text_en: t("home.hero.contact"),
                          secondary_button_url: "/contact",
                      },
                  ],
        [slides, bgImage, tagline, subtitle, t],
    );

    const totalSlides = normalizedSlides.length;
    const hasLoop = totalSlides > 1;

    // Susun track dengan clone slide terakhir di depan & clone slide pertama di belakang
    // agar perpindahan dari slide terakhir -> pertama (dan sebaliknya) lanjut searah tanpa reverse
    const trackSlides = useMemo(() => {
        if (!hasLoop) return normalizedSlides;
        return [
            { ...normalizedSlides[totalSlides - 1], __cloneKey: "clone-prev" },
            ...normalizedSlides,
            { ...normalizedSlides[0], __cloneKey: "clone-next" },
        ];
    }, [normalizedSlides, totalSlides, hasLoop]);

    // trackIndex: jika hasLoop, index 1..totalSlides adalah slide asli, 0 & totalSlides+1 adalah clone
    const [trackIndex, setTrackIndex] = useState(hasLoop ? 1 : 0);
    const [withTransition, setWithTransition] = useState(true);
    const [isPaused, setIsPaused] = useState(false);
    const [buttonsVisible, setButtonsVisible] = useState(true);
    const isAnimatingRef = useRef(false);

    // Reset posisi track jika jumlah slide berubah (misal setelah fetch API selesai)
    useEffect(() => {
        setWithTransition(false);
        setTrackIndex(totalSlides > 1 ? 1 : 0);
        setButtonsVisible(true);
        isAnimatingRef.current = false;
    }, [totalSlides]);

    // Aktifkan kembali transisi setelah snap instan dari clone ke slide asli
    useEffect(() => {
        if (!withTransition) {
            const raf1 = requestAnimationFrame(() => {
                const raf2 = requestAnimationFrame(() => {
                    setWithTransition(true);
                });
                return () => cancelAnimationFrame(raf2);
            });
            return () => cancelAnimationFrame(raf1);
        }
        return undefined;
    }, [withTransition]);

    // Hitung index slide asli yang sedang aktif (0 .. totalSlides - 1)
    const activeRealIndex = useMemo(() => {
        if (!hasLoop) return 0;
        if (trackIndex === 0) return totalSlides - 1;
        if (trackIndex === totalSlides + 1) return 0;
        return Math.min(Math.max(trackIndex - 1, 0), totalSlides - 1);
    }, [hasLoop, trackIndex, totalSlides]);

    const activeSlide =
        normalizedSlides[activeRealIndex] || normalizedSlides[0];

    const moveToTrackIndex = useCallback(
        (nextIdx) => {
            if (!hasLoop || isAnimatingRef.current) return;
            if (nextIdx === trackIndex) return;
            isAnimatingRef.current = true;
            setButtonsVisible(false);
            setWithTransition(true);
            setTrackIndex(nextIdx);
        },
        [hasLoop, trackIndex],
    );

    const goNext = useCallback(() => {
        if (!hasLoop) return;
        moveToTrackIndex(trackIndex + 1);
    }, [hasLoop, trackIndex, moveToTrackIndex]);

    const goPrev = useCallback(() => {
        if (!hasLoop) return;
        moveToTrackIndex(trackIndex - 1);
    }, [hasLoop, trackIndex, moveToTrackIndex]);

    const goToSlide = useCallback(
        (realIdx) => {
            if (!hasLoop) return;
            const targetTrackIdx = realIdx + 1;
            if (targetTrackIdx === trackIndex) return;
            moveToTrackIndex(targetTrackIdx);
        },
        [hasLoop, trackIndex, moveToTrackIndex],
    );

    // Fallback pengaman jika tab tidak aktif sehingga onTransitionEnd terlewat
    useEffect(() => {
        if (!isAnimatingRef.current) return undefined;
        const safetyTimer = setTimeout(() => {
            if (!isAnimatingRef.current) return;
            isAnimatingRef.current = false;
            if (hasLoop && trackIndex === totalSlides + 1) {
                setWithTransition(false);
                setTrackIndex(1);
            } else if (hasLoop && trackIndex === 0) {
                setWithTransition(false);
                setTrackIndex(totalSlides);
            }
            setButtonsVisible(true);
        }, 800);
        return () => clearTimeout(safetyTimer);
    }, [trackIndex, hasLoop, totalSlides]);

    const handleTrackTransitionEnd = (e) => {
        if (e.target !== e.currentTarget) return;
        isAnimatingRef.current = false;

        if (hasLoop && trackIndex === totalSlides + 1) {
            setWithTransition(false);
            setTrackIndex(1);
        } else if (hasLoop && trackIndex === 0) {
            setWithTransition(false);
            setTrackIndex(totalSlides);
        }

        setButtonsVisible(true);
    };

    useEffect(() => {
        if (!hasLoop || isPaused) return undefined;
        const timer = setInterval(goNext, 6500);
        return () => clearInterval(timer);
    }, [hasLoop, isPaused, goNext]);

    const primaryText = pick(activeSlide, "primary_button_text");
    const primaryUrl = activeSlide?.primary_button_url || "/products";
    const secondaryText = pick(activeSlide, "secondary_button_text");
    const secondaryUrl = activeSlide?.secondary_button_url || "/contact";

    return (
        <section
            className="relative overflow-hidden"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Horizontal Infinite Swipe Track (Background + Teks saja, tanpa tombol) */}
            <div
                onTransitionEnd={handleTrackTransitionEnd}
                className={`flex ${
                    withTransition
                        ? "transition-transform duration-700 ease-in-out"
                        : "transition-none"
                }`}
                style={{ transform: `translateX(-${trackIndex * 100}%)` }}
            >
                {trackSlides.map((slide, idx) => {
                    const img =
                        slide.image_url ||
                        bgImage ||
                        "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1920&q=80";
                    const slideTitle = pick(slide, "title") || tagline;
                    const slideSubtitle = pick(slide, "subtitle") || subtitle;
                    const isCurrent = idx === trackIndex;

                    return (
                        <div
                            key={slide.__cloneKey || slide.id || idx}
                            aria-hidden={!isCurrent}
                            className="relative flex min-h-[640px] w-full shrink-0 items-center md:min-h-[720px]"
                        >
                            {/* Background Image Statis */}
                            <div
                                className="absolute inset-0 bg-cover bg-center"
                                style={{ backgroundImage: `url('${img}')` }}
                            />
                            {/* Dark Overlay */}
                            <div
                                className="absolute inset-0"
                                style={{
                                    background:
                                        "linear-gradient(90deg, rgba(14, 21, 18, 0.82) 0%, rgba(18, 26, 22, 0.62) 52%, rgba(18, 26, 22, 0.42) 100%)",
                                }}
                            />

                            {/* Konten Teks Slide (ruang bawah disiapkan untuk tombol statis di layer atas) */}
                            <div className="relative z-10 mx-auto w-full max-w-6xl px-12 pt-36 pb-40 sm:px-14 md:pt-44 md:pb-44 lg:px-8">
                                <div className="max-w-2xl space-y-5">
                                    <h1
                                        className="text-3xl leading-[1.18] font-bold text-white sm:text-4xl md:text-[48px]"
                                        style={{ letterSpacing: "0.015em" }}
                                    >
                                        {slideTitle}
                                    </h1>

                                    {slideSubtitle && (
                                        <p
                                            className="max-w-xl leading-relaxed text-white/90"
                                            style={{
                                                fontSize: "16px",
                                                letterSpacing: "0.014em",
                                            }}
                                        >
                                            {slideSubtitle}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Layer Tombol CTA (Tidak ikut bergeser swipe kiri/kanan, melainkan animasi hilang -> muncul / fade-in) */}
            {(primaryText || secondaryText) && (
                <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 md:bottom-24">
                    <div className="mx-auto w-full max-w-6xl px-12 sm:px-14 lg:px-8">
                        <div
                            className={`pointer-events-auto flex flex-wrap items-center gap-3.5 transition-all duration-500 ease-out ${
                                buttonsVisible
                                    ? "translate-y-0 opacity-100"
                                    : "pointer-events-none translate-y-2 opacity-0 duration-150"
                            }`}
                        >
                            {primaryText && (
                                <SmartLink
                                    to={primaryUrl}
                                    className="inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition duration-200 hover:brightness-110"
                                    style={{ backgroundColor: "#3F7D5F" }}
                                >
                                    <span>{primaryText}</span>
                                    <ArrowRight className="h-4 w-4" />
                                </SmartLink>
                            )}

                            {secondaryText && (
                                <SmartLink
                                    to={secondaryUrl}
                                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold shadow-md transition duration-200 hover:bg-slate-100"
                                    style={{ color: "#3F7D5F" }}
                                >
                                    <span>{secondaryText}</span>
                                </SmartLink>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Zona Hover Tepi Kiri Layar -> Chevron simpel tanpa background */}
            {hasLoop && (
                <div className="group/left absolute inset-y-0 left-0 z-30 flex w-12 items-center justify-start pl-2 sm:w-16 sm:pl-4 md:w-20 md:pl-5">
                    <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Slide sebelumnya"
                        className="flex cursor-pointer items-center justify-center p-2 text-white/75 opacity-0 drop-shadow-md transition-all duration-300 group-hover/left:opacity-100 hover:scale-110 hover:text-white focus-visible:opacity-100 focus-visible:outline-none"
                    >
                        <ChevronLeft
                            className="h-8 w-8 sm:h-10 sm:w-10"
                            strokeWidth={1.75}
                        />
                    </button>
                </div>
            )}

            {/* Zona Hover Tepi Kanan Layar -> Chevron simpel tanpa background */}
            {hasLoop && (
                <div className="group/right absolute inset-y-0 right-0 z-30 flex w-12 items-center justify-end pr-2 sm:w-16 sm:pr-4 md:w-20 md:pr-5">
                    <button
                        type="button"
                        onClick={goNext}
                        aria-label="Slide berikutnya"
                        className="flex cursor-pointer items-center justify-center p-2 text-white/75 opacity-0 drop-shadow-md transition-all duration-300 group-hover/right:opacity-100 hover:scale-110 hover:text-white focus-visible:opacity-100 focus-visible:outline-none"
                    >
                        <ChevronRight
                            className="h-8 w-8 sm:h-10 sm:w-10"
                            strokeWidth={1.75}
                        />
                    </button>
                </div>
            )}

            {/* Bullet Indikator Slide di Tengah Bawah */}
            {hasLoop && (
                <div className="absolute inset-x-0 bottom-7 z-30 flex items-center justify-center gap-2.5">
                    {normalizedSlides.map((slide, idx) => {
                        const isCurrent = idx === activeRealIndex;
                        return (
                            <button
                                key={slide.id ?? idx}
                                type="button"
                                onClick={() => goToSlide(idx)}
                                aria-label={`Pilih slide ${idx + 1}`}
                                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                                    isCurrent
                                        ? "w-8 bg-white"
                                        : "w-2 bg-white/45 hover:bg-white/80"
                                }`}
                            />
                        );
                    })}
                </div>
            )}
        </section>
    );
}
