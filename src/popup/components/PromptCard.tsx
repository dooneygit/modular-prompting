import { useState } from "react";
import { useAppStore } from "../../store/promptStore";
import type { Prompt } from "../../store/promptStore";
import { Icon } from "./Icon";
import { DeletePromptModal } from "./DeletePromptModal";

const PROMPT_DND_TYPE = "application/prompt-json";

export function PromptCard({ prompt }: { prompt: Prompt }) {
  const { setEditingPromptId, togglePromptFavorite } = useAppStore();

  const [isDragging, setIsDragging] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const favorited = prompt.favorited;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData(
      PROMPT_DND_TYPE,
      JSON.stringify({
        id: prompt.id,
        title: prompt.title,
        content: prompt.content,
      })
    );
    e.dataTransfer.effectAllowed = "copy";

    const pill = document.createElement("div");
    pill.textContent = prompt.title;
    pill.style.cssText =
      "position:fixed;top:-200px;left:-200px;" +
      "background:#7d4a1f;color:#e7e5e4;" +
      "padding:2px 10px;border-radius:9999px;" +
      "font-size:11px;font-weight:600;font-family:Inter,system-ui,sans-serif;" +
      "white-space:nowrap;max-width:160px;overflow:hidden;text-overflow:ellipsis;" +
      "box-shadow:0 1px 3px rgba(0,0,0,.3);pointer-events:none;";
    document.body.appendChild(pill);
    e.dataTransfer.setDragImage(pill, pill.offsetWidth / 2, 12);
    setTimeout(() => document.body.removeChild(pill), 0);

    setIsDragging(true);
  };

  const handleDragEnd = () => setIsDragging(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = prompt.content.trim() ? prompt.content : prompt.title;
    await navigator.clipboard.writeText(text);
  };

  return (
    <>
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`p-3 bg-secondary rounded-lg border border-transparent hover:bg-secondary-dim transition-all group cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-start">
        <button
          type="button"
          onClick={() => setEditingPromptId(prompt.id)}
          className="flex-1 min-w-0 text-left rounded-md p-0 bg-transparent border-none cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-on-secondary focus-visible:outline-offset-2"
          aria-label={`Edit prompt: ${prompt.title}`}
        >
          <h3 className="text-sm font-semibold text-on-secondary truncate mb-2">
            {prompt.title}
          </h3>
          <p className="text-xs text-on-secondary-fixed-variant line-clamp-3 min-h-[3lh] leading-relaxed">
            {prompt.content}
          </p>
        </button>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 self-start w-0 overflow-hidden group-hover:w-auto group-hover:ml-2">
          <button
            type="button"
            aria-pressed={favorited}
            aria-label={
              favorited ? "Remove from favorites" : "Add to favorites"
            }
            onClick={(e) => {
              e.stopPropagation();
              togglePromptFavorite(prompt.id);
            }}
            className={
              favorited
                ? "p-1 text-on-secondary hover:text-on-secondary-fixed-variant transition-colors"
                : "p-1 text-on-secondary-fixed-variant hover:text-on-secondary transition-colors"
            }
          >
            <Icon name="star" filled={favorited} className="text-[16px]" />
          </button>
          <button
            type="button"
            aria-label="Copy prompt to clipboard"
            onClick={handleCopy}
            className="p-1 text-on-secondary-fixed-variant hover:text-on-secondary transition-colors"
          >
            <Icon name="content_copy" className="text-[16px]" />
          </button>
          <button
            type="button"
            aria-label="Delete prompt"
            onClick={(e) => {
              e.stopPropagation();
              setShowDeleteModal(true);
            }}
            className="p-1 text-on-secondary-fixed-variant hover:text-error transition-colors"
          >
            <Icon name="delete" className="text-[16px]" />
          </button>
        </div>
      </div>
    </div>
    {showDeleteModal && (
      <DeletePromptModal prompt={prompt} onClose={() => setShowDeleteModal(false)} />
    )}
    </>
  );
}
