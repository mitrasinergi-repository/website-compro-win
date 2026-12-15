import { Image as ImageIcon } from "lucide-react";

export default function Shared_GallerySlot({ label, image, onPick, onClear }) {
    const imgUrl = image?.image_url || image?.url || image?.file_url || "";
    return (
        <div className="rounded-lg border border-slate-200 p-3">
            <p className="mb-2 text-xs font-medium text-slate-700">{label}</p>
            <div className="mb-2 flex aspect-video items-center justify-center overflow-hidden rounded-md bg-slate-100">
                {imgUrl ? (
                    <img
                        src={imgUrl}
                        alt={image?.title || label}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <ImageIcon className="h-6 w-6 text-slate-400" />
                )}
            </div>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={onPick}
                    className="flex-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                    Select from Gallery
                </button>
                {imgUrl && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="rounded-md border border-rose-200 px-2 py-1.5 text-xs text-rose-600 hover:bg-rose-50"
                    >
                        Hapus
                    </button>
                )}
            </div>
        </div>
    );
}
