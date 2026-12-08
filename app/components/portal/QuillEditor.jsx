"use client";

import { useEffect, useRef } from "react";
import "quill/dist/quill.snow.css";

export default function QuillEditor({ value = "", onChange, placeholder = "Write project key points, features, and highlights..." }) {
  const containerRef = useRef(null);
  const quillRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    let active = true;
    let instance = null;
    const el = containerRef.current;
    if (!el) return;

    import("quill").then(({ default: Quill }) => {
      if (!active || !containerRef.current) return;
      containerRef.current.innerHTML = "";
      const editorEl = document.createElement("div");
      containerRef.current.appendChild(editorEl);

      instance = new Quill(editorEl, {
        theme: "snow",
        placeholder,
        modules: {
          toolbar: [
            [{ header: [2, 3, false] }],
            ["bold", "italic", "underline"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["link", "clean"],
          ],
        },
      });

      if (value) {
        instance.clipboard.dangerouslyPasteHTML(value);
      }

      instance.on("text-change", () => {
        const html = instance.root.innerHTML;
        onChangeRef.current?.(html === "<p><br></p>" ? "" : html);
      });

      quillRef.current = instance;
    });

    return () => {
      active = false;
      quillRef.current = null;
      if (el) el.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const q = quillRef.current;
    if (!q) return;
    const current = q.root.innerHTML === "<p><br></p>" ? "" : q.root.innerHTML;
    if ((value || "") !== current) {
      q.clipboard.dangerouslyPasteHTML(value || "");
    }
  }, [value]);

  return (
    <div className="mt-1.5 overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-900 [&_.ql-toolbar]:border-0 [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-slate-200 [&_.ql-toolbar]:bg-slate-50 [&_.ql-container]:border-0 [&_.ql-editor]:min-h-[160px] [&_.ql-editor]:text-sm [&_.ql-editor]:text-slate-900">
      <div ref={containerRef} />
    </div>
  );
}
