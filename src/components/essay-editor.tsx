"use client";

import { useState, useRef, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Sparkles, FileText, Loader2, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import {
  EssayContextPreview,
  type ProfileData,
} from "@/components/essay-context-preview";

interface ExistingEssay {
  id: string;
  type: string;
  version: number;
  content: string;
  wordCount: number | null;
  status: string;
  provider: string | null;
  createdAt: string;
}

interface ProgramPreview {
  titleZh: string | null;
  titleEn: string;
  school: { nameZh: string };
  category: string;
  degreeType: string;
}

export function EssayEditor({
  applicationId,
  existingEssays,
  profile,
  program,
}: {
  applicationId: string;
  existingEssays: ExistingEssay[];
  profile: ProfileData;
  program: ProgramPreview;
}) {
  const [essayType, setEssayType] = useState("PS");
  const [wordLimit, setWordLimit] = useState(800);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<ExistingEssay | null>(
    existingEssays[0] || null
  );

  // 上下文编辑状态
  const [contextOverrides, setContextOverrides] = useState<
    Partial<ProfileData>
  >({});
  const [syncToProfile, setSyncToProfile] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const editor = useEditor({
    extensions: [StarterKit],
    content: selectedVersion?.content || "",
    editorProps: {
      attributes: {
        class:
          "prose prose-invert max-w-none min-h-[400px] p-4 focus:outline-none",
      },
    },
  });

  const selectVersion = (essay: ExistingEssay) => {
    setSelectedVersion(essay);
    setGeneratedText("");
    editor?.commands.setContent(essay.content);
  };

  const handleContextChange = useCallback(
    (field: string, value: string | number | null) => {
      setContextOverrides((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // 流式生成文书
  const generate = useCallback(async () => {
    setIsGenerating(true);
    setError("");
    setGeneratedText("");
    editor?.commands.setContent("");

    const controller = new AbortController();
    abortRef.current = controller;

    const hasOverrides = Object.keys(contextOverrides).length > 0;

    try {
      const res = await fetch("/api/llm/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId,
          essayType,
          wordLimit,
          contextOverrides: hasOverrides ? contextOverrides : undefined,
          syncToProfile,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "生成失败");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            if (data.error) throw new Error(data.error);
            if (data.done) {
              // 显示同步反馈
              if (data.synced) {
                toast.success("文书已生成，修改已同步到学生档案");
              }
              // 刷新页面以加载新版本
              window.location.reload();
              return;
            }
            if (data.content) {
              fullText += data.content;
              setGeneratedText(fullText);
              editor?.commands.insertContent(data.content);
            }
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError(err.message);
        toast.error(err.message);
      }
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  }, [applicationId, essayType, wordLimit, editor, contextOverrides, syncToProfile]);

  const stop = () => abortRef.current?.abort();

  const copyToClipboard = () => {
    const text = editor?.getText() || "";
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = editor?.getText().split(/\s+/).filter(Boolean).length || 0;

  return (
    <div className="space-y-4">
      {/* 上下文预览 */}
      <EssayContextPreview
        profile={profile}
        program={program}
        overrides={contextOverrides}
        onChange={handleContextChange}
        syncToProfile={syncToProfile}
        onSyncToggle={setSyncToProfile}
      />

      {/* 生成控制栏 */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs text-[var(--muted)]">
              文书类型
            </label>
            <select
              value={essayType}
              onChange={(e) => setEssayType(e.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
            >
              <option value="PS">Personal Statement</option>
              <option value="SOP">Statement of Purpose</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--muted)]">
              字数上限
            </label>
            <input
              type="number"
              value={wordLimit}
              onChange={(e) => setWordLimit(parseInt(e.target.value) || 800)}
              className="w-24 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div className="flex-1" />
          {isGenerating ? (
            <button
              onClick={stop}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--danger)] px-4 py-2 text-sm text-white hover:opacity-90"
            >
              <Loader2 className="h-4 w-4 animate-spin" /> 生成中... 点击停止
            </button>
          ) : (
            <button
              onClick={generate}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[var(--primary-hover)]"
            >
              <Sparkles className="h-4 w-4" /> 生成 {essayType}
            </button>
          )}
        </div>
        {error && (
          <p className="mt-2 text-xs text-[var(--danger)]">⚠ {error}</p>
        )}
      </div>

      {/* 历史版本 */}
      {existingEssays.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {existingEssays.map((e) => (
            <button
              key={e.id}
              onClick={() => selectVersion(e)}
              className={`rounded-lg px-3 py-1.5 text-xs transition-colors ${
                selectedVersion?.id === e.id
                  ? "bg-[var(--primary)] text-white"
                  : "bg-[var(--card)] text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {e.type} v{e.version} · {e.wordCount || 0} 词 · {e.provider}
            </button>
          ))}
        </div>
      )}

      {/* 编辑器 */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2">
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <FileText className="h-3.5 w-3.5" />
            {selectedVersion
              ? `${selectedVersion.type} v${selectedVersion.version}`
              : "新文书"}
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs ${
                wordCount > wordLimit
                  ? "text-[var(--danger)]"
                  : "text-[var(--muted)]"
              }`}
            >
              {wordCount} / {wordLimit} 词
            </span>
            <button
              onClick={copyToClipboard}
              className="inline-flex items-center gap-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              {copied ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copied ? "已复制" : "复制"}
            </button>
          </div>
        </div>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
