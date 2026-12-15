import { useEffect, useRef } from "react";
import { Bold, Italic, List, ListOrdered, Underline } from "lucide-react";

export default function RichTextEditor({ value = "", onChange, placeholder = "" }) {
    const editorRef = useRef(null);

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== (value || "")) {
            editorRef.current.innerHTML = value || "";
        }
    }, [value]);

    function exec(command) {
        document.execCommand(command, false, null);
        if (editorRef.current && onChange) {
            onChange(editorRef.current.innerHTML);
        }
    }

    return (
        <div className="overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-slate-500">
            <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
                <ToolbarButton onClick={() => exec("bold")} title="Bold">
                    <Bold className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton onClick={() => exec("italic")} title="Italic">
                    <Italic className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton onClick={() => exec("underline")} title="Underline">
                    <Underline className="h-4 w-4" />
                </ToolbarButton>
                <div className="mx-1 h-4 w-px bg-slate-300" />
                <ToolbarButton onClick={() => exec("insertUnorderedList")} title="Bullet List">
                    <List className="h-4 w-4" />
                </ToolbarButton>
                <ToolbarButton onClick={() => exec("insertOrderedList")} title="Numbered List">
                    <ListOrdered className="h-4 w-4" />
                </ToolbarButton>
            </div>
            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                data-placeholder={placeholder}
                onInput={(e) => onChange?.(e.currentTarget.innerHTML)}
                className="min-h-[120px] px-3 py-2 text-sm text-slate-900 focus:outline-none [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
            />
        </div>
    );
}

function ToolbarButton({ onClick, title, children }) {
    return (
        <button
            type="button"
            title={title}
            onMouseDown={(e) => {
                e.preventDefault();
                onClick();
            }}
            className="rounded p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
        >
            {children}
        </button>
    );
}
