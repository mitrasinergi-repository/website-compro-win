import { useEffect, useState } from "react";
import { X, Image as ImageIcon } from "lucide-react";
import { apiClient } from "../../api/client";

export default function GalleryPickerModal({ open, onClose, onSelect, selectedId }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) return;
        let active = true;

        async function loadGallery() {
            setLoading(true);
            setError("");
            try {
                const res = await apiClient.get("/admin/gallery/gallery_upload/get_gallery");
                if (!active) return;
                const list = Array.isArray(res)
                    ? res
                    : Array.isArray(res?.data)
                      ? res.data
                      : res?.data?.data || [];
                setItems(list);
            } catch (err) {
                if (!active) return;
                setError(err.message || "Gagal memuat data galeri.");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadGallery();
        return () => {
            active = false;
        };
    }, [open]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <div>
                        <h3 className="text-base font-semibold text-slate-900">
                            Select from Gallery
                        </h3>
                        <p className="text-xs text-slate-500">
                            Pilih gambar dari koleksi galeri.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                    {loading && (
                        <p className="py-8 text-center text-sm text-slate-500">
                            Memuat koleksi galeri...
                        </p>
                    )}
                    {error && (
                        <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                            {error}
                        </p>
                    )}
                    {!loading && !error && items.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                            <ImageIcon className="mb-2 h-8 w-8" />
                            <p className="text-sm">Belum ada gambar di galeri.</p>
                        </div>
                    )}
                    {!loading && !error && items.length > 0 && (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                            {items.map((item) => {
                                const imgUrl = item.image_url || item.url || item.file_url || "";
                                const isSelected = Number(selectedId) === Number(item.id);
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => {
                                            onSelect(item);
                                            onClose();
                                        }}
                                        className={`group overflow-hidden rounded-lg border text-left transition ${
                                            isSelected
                                                ? "border-slate-900 ring-2 ring-slate-900"
                                                : "border-slate-200 hover:border-slate-400"
                                        }`}
                                    >
                                        <div className="aspect-square w-full bg-slate-100">
                                            {imgUrl ? (
                                                <img
                                                    src={imgUrl}
                                                    alt={item.title || `Gallery #${item.id}`}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-slate-400">
                                                    <ImageIcon className="h-6 w-6" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-2">
                                            <p className="truncate text-xs font-medium text-slate-800">
                                                {item.title || `Image #${item.id}`}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
