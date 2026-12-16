"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import { highlight } from "sugar-high";

interface ReactPlaygroundProps {
  src: string;
  files?: string[];
  height?: number;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DEFAULT_FILES = ["app.js", "index.html"];

function getFileIcon(name: string): { label: string; className: string } {
  if (/\.(jsx?|mjs)$/i.test(name)) return { label: "JS", className: "text-ecru" };
  if (/\.tsx?$/i.test(name)) return { label: "TS", className: "text-light-sea-green" };
  if (/\.css$/i.test(name)) return { label: "CSS", className: "text-light-sea-green" };
  if (/\.html?$/i.test(name)) return { label: "HTML", className: "text-amaranth" };
  if (/\.json$/i.test(name)) return { label: "{ }", className: "text-ecru" };
  return { label: "•", className: "text-[var(--pg-muted)]" };
}

export default function ReactPlayground({ src, files = DEFAULT_FILES, height = 380 }: ReactPlaygroundProps) {
  const [sources, setSources] = useState<Record<string, string>>({});
  const [openFiles, setOpenFiles] = useState<string[]>([files[0]]);
  const [activeFile, setActiveFile] = useState<string | null>(files[0]);
  const [codeOnly, setCodeOnly] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const codeRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (!sidebarOpen) return;
    function handleClick(e: MouseEvent) {
      if (codeRef.current?.contains(e.target as Node)) {
        setSidebarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [sidebarOpen]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      files.map(async (name) => {
        const res = await fetch(`${BASE_PATH}/${src}/${name}`);
        return [name, await res.text()] as const;
      }),
    ).then((entries) => {
      if (!cancelled) setSources(Object.fromEntries(entries));
    });
    return () => {
      cancelled = true;
    };
  }, [src, files]);

  function openFile(name: string) {
    setOpenFiles((prev) => (prev.includes(name) ? prev : [...prev, name]));
    setActiveFile(name);
  }

  function closeFile(name: string) {
    const idx = openFiles.indexOf(name);
    if (idx === -1) return;
    const next = openFiles.filter((f) => f !== name);
    setOpenFiles(next);
    if (activeFile === name) {
      setActiveFile(next[idx] ?? next[idx - 1] ?? null);
    }
  }

  const currentCode = activeFile ? sources[activeFile] ?? "" : "";

  return (
    <div
      className={cn(
        "relative my-6 grid grid-cols-1 gap-0 rounded-md overflow-hidden border border-[var(--pg-border)]",
        !codeOnly && "md:grid-cols-2",
      )}
    >
      <button
        type="button"
        onClick={() => setCodeOnly((v) => !v)}
        className="absolute bottom-2 right-2 z-10 px-2 py-1 text-xs font-jet-brains-mono cursor-pointer rounded border border-[var(--pg-border)] text-[var(--pg-muted)] bg-[var(--pg-active)] backdrop-blur-sm hover:text-[var(--pg-text)]"
        aria-pressed={codeOnly}
      >
        {codeOnly ? "show preview" : "code only"}
      </button>
      <div className="relative flex flex-col bg-[var(--pg-bg)]" style={{ height: height + 37 }}>
        <div className="flex items-stretch border-b border-[var(--pg-border)] shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className={cn(
              "shrink-0 px-3 py-2 cursor-pointer border-r border-[var(--pg-border)] inline-flex items-center",
              sidebarOpen ? "text-[var(--pg-text)] bg-[var(--pg-active)]" : "text-[var(--pg-muted)] hover:text-[var(--pg-text)]",
            )}
            aria-label="Toggle file explorer"
            aria-pressed={sidebarOpen}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="2" y1="4" x2="14" y2="4" />
              <line x1="2" y1="8" x2="14" y2="8" />
              <line x1="2" y1="12" x2="14" y2="12" />
            </svg>
          </button>
          {openFiles.map((name) => {
            const icon = getFileIcon(name);
            const isActive = activeFile === name;
            return (
              <div
                key={name}
                className={cn(
                  "shrink-0 inline-flex items-center gap-1.5 pl-3 pr-2 text-xs font-jet-brains-mono border-r border-[var(--pg-border)]",
                  isActive ? "text-[var(--pg-text)] bg-[var(--pg-active)]" : "text-[var(--pg-muted)] hover:text-[var(--pg-text)]",
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveFile(name)}
                  className="inline-flex items-center gap-1.5 cursor-pointer py-2"
                >
                  <span className={cn("text-[9px] font-bold leading-none", icon.className)}>{icon.label}</span>
                  {name}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeFile(name);
                  }}
                  className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded text-[var(--pg-muted)] hover:text-[var(--pg-text)] hover:bg-[var(--pg-hover)] cursor-pointer"
                  aria-label={`Close ${name}`}
                >
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <line x1="1" y1="1" x2="7" y2="7" />
                    <line x1="7" y1="1" x2="1" y2="7" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>

        <div
          className={cn(
            "absolute top-[37px] left-0 bottom-0 z-20 w-44 bg-[var(--pg-active)] border-r border-[var(--pg-border)] flex flex-col overflow-y-auto transition-transform duration-200 ease-out",
            sidebarOpen ? "translate-x-0" : "-translate-x-full pointer-events-none",
          )}
          aria-hidden={!sidebarOpen}
        >
          <div className="px-3 py-2 text-[10px] uppercase tracking-wide text-[var(--pg-muted)] border-b border-[var(--pg-border)]">
            Files
          </div>
          {files.map((name) => {
            const icon = getFileIcon(name);
            const isActive = activeFile === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => openFile(name)}
                className={cn(
                  "shrink-0 px-3 py-1.5 text-left text-xs font-jet-brains-mono cursor-pointer inline-flex items-center gap-1.5",
                  isActive ? "text-[var(--pg-text)] bg-[var(--pg-hover)]" : "text-[var(--pg-muted)] hover:text-[var(--pg-text)] hover:bg-[var(--pg-hover)]",
                )}
              >
                <span className={cn("text-[9px] font-bold leading-none", icon.className)}>{icon.label}</span>
                {name}
              </button>
            );
          })}
        </div>

        {activeFile ? (
          <pre ref={codeRef} className="font-jet-brains-mono flex-1 min-h-0 p-4 bg-[var(--pg-bg)] text-[var(--pg-text)] overflow-auto leading-4 m-0">
            <code className="text-xs!" dangerouslySetInnerHTML={{ __html: highlight(currentCode) }} />
          </pre>
        ) : (
          <div className="flex-1 min-h-0 flex items-center justify-center text-[var(--pg-muted)] text-xs font-jet-brains-mono">
            No file open
          </div>
        )}
      </div>
      {!codeOnly && (
        <iframe
          src={`${BASE_PATH}/${src}/index.html`}
          title="React playground preview"
          sandbox="allow-scripts allow-same-origin"
          className="bg-white w-full border-t md:border-t-0 md:border-l border-[var(--pg-border)]"
          style={{ height: height + 37 }}
        />
      )}
    </div>
  );
}
