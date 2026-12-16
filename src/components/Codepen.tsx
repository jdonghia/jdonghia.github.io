"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface CodepenProps {
  html?: string;
  css?: string;
  js?: string;
  height?: number;
}

type Tab = "html" | "css" | "js";

const TABS: { id: Tab; label: string }[] = [
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "js", label: "JS" },
];

export default function Codepen({ html = "", css = "", js = "", height = 360 }: CodepenProps) {
  const [htmlCode, setHtmlCode] = useState(html);
  const [cssCode, setCssCode] = useState(css);
  const [jsCode, setJsCode] = useState(js);
  const [activeTab, setActiveTab] = useState<Tab>("html");
  const [srcDoc, setSrcDoc] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSrcDoc(
        `<!DOCTYPE html><html><head><style>${cssCode}</style></head><body>${htmlCode}<script>${jsCode}<\/script></body></html>`,
      );
    }, 250);
    return () => clearTimeout(timeout);
  }, [htmlCode, cssCode, jsCode]);

  const codeValue = activeTab === "html" ? htmlCode : activeTab === "css" ? cssCode : jsCode;
  const setCodeValue = activeTab === "html" ? setHtmlCode : activeTab === "css" ? setCssCode : setJsCode;

  return (
    <div className="my-6 grid grid-cols-1 md:grid-cols-2 gap-0 rounded-md overflow-hidden border border-cadet-gray dark:border-jet">
      <div className="flex flex-col bg-jet">
        <div className="flex border-b border-eerie-black">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3 py-2 text-xs font-jet-brains-mono cursor-pointer",
                activeTab === tab.id ? "text-seasalt bg-eerie-black" : "text-cadet-gray hover:text-seasalt",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <textarea
          value={codeValue}
          onChange={(e) => setCodeValue(e.target.value)}
          spellCheck={false}
          className="font-jet-brains-mono text-sm flex-1 p-4 bg-jet text-seasalt resize-none outline-none leading-5"
          style={{ height }}
        />
      </div>
      <iframe
        srcDoc={srcDoc}
        title="Codepen preview"
        sandbox="allow-scripts"
        className="bg-white w-full border-t md:border-t-0 md:border-l border-eerie-black"
        style={{ height: height + 37 }}
      />
    </div>
  );
}
