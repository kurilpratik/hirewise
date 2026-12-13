import React, { useRef, useState } from "react";
import { CheckCircle2, FileText, Loader2, Upload, XCircle } from "lucide-react";

import { API_BASE } from "@/lib/api";
import { cn } from "@/lib/utils";

// Matches the server's multer limit (server/middleware/upload.midd.js).
const MAX_BYTES = 5 * 1024 * 1024;
const isAccepted = (f) =>
  /\.(pdf|txt)$/i.test(f.name) ||
  ["application/pdf", "text/plain"].includes(f.type);

async function uploadOne(file, jobId) {
  const form = new FormData();
  form.append("file", file);
  form.append("jobId", jobId);
  const res = await fetch(`${API_BASE}/api/apps/create`, {
    method: "POST",
    body: form,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Upload failed (${res.status})`);
  return body.application;
}

const statusView = {
  queued: { icon: FileText, text: "Waiting", cls: "text-ink-muted" },
  uploading: {
    icon: Loader2,
    text: "Reading and scoring…",
    cls: "text-brand",
    spin: true,
  },
  done: { icon: CheckCircle2, text: "Scored", cls: "text-match" },
  failed: { icon: XCircle, cls: "text-warn" },
};

export default function ResumeUploader({ jobId, onUploaded }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [items, setItems] = useState([]);
  const busy = items.some(
    (i) => i.status === "uploading" || i.status === "queued",
  );

  const update = (id, patch) =>
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const addFiles = async (fileList) => {
    const batch = Array.from(fileList || []).map((file, n) => {
      const id = `${Date.now()}-${n}-${file.name}`;
      if (!isAccepted(file))
        return { id, file, status: "failed", error: "Only PDF or TXT files" };
      if (file.size > MAX_BYTES)
        return { id, file, status: "failed", error: "Larger than 5 MB" };
      return { id, file, status: "queued" };
    });
    if (!batch.length) return;
    setItems((list) => [...batch, ...list]);

    // One at a time: each upload is parsed and scored by the AI on the server.
    for (const item of batch.filter((b) => b.status === "queued")) {
      update(item.id, { status: "uploading" });
      try {
        await uploadOne(item.file, jobId);
        update(item.id, { status: "done" });
        onUploaded?.();
      } catch (err) {
        update(item.id, { status: "failed", error: err.message });
      }
    }
  };

  return (
    <div className="flex max-w-[760px] flex-col gap-4 px-5 pt-6 pb-8 md:px-7">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2.5 rounded-[14px] border-[1.5px] border-dashed px-6 py-12 text-center transition-colors",
          "focus-within:ring-brand focus-within:ring-2",
          dragging
            ? "border-brand bg-brand-tint"
            : "bg-brand-wash border-[#b9bff5]",
        )}
      >
        <Upload
          className="text-brand size-8"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <span className="text-ink text-[15px] font-semibold">
          Drop resumes here, or browse
        </span>
        <span className="text-ink-muted text-[13px]">
          One or many at once · PDF or TXT · up to 5 MB each
        </span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.txt,application/pdf,text/plain"
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {items.length > 0 ? (
        <ul
          className="border-line divide-line divide-y rounded-xl border"
          aria-live="polite"
        >
          {items.map((item) => {
            const v = statusView[item.status];
            const Icon = v.icon;
            return (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <FileText
                  className="text-ink-muted size-5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-ink truncate text-[13px] font-medium">
                    {item.file.name}
                  </div>
                  <div className="text-ink-muted text-xs">
                    {(item.file.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
                <div className={cn("flex items-center gap-1.5 text-xs", v.cls)}>
                  <Icon
                    className={cn("size-4", v.spin && "animate-spin")}
                    aria-hidden="true"
                  />
                  {item.error || v.text}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-ink-muted text-[13px]">
          Each resume is read, scored against the required skills and ranked.
          New candidates appear in the Candidates tab as soon as they’re scored.
        </p>
      )}
      {busy && (
        <p className="text-ink-muted text-xs">
          You can switch tabs while these finish.
        </p>
      )}
    </div>
  );
}
