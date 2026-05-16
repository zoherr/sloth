"use client";
import { LABELS, AVATAR_COLORS } from "@/lib/notesData";

const progressColor = (pct, col) => {
  if (col === "completed") return "bg-emerald-500";
  if (pct >= 50) return "bg-amber-400";
  return "bg-violet-500";
};

export default function NoteCard({ note, onDelete }) {
  const labelMeta = LABELS[note.label];
  const isDone = note.column === "completed";

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-4 flex flex-col gap-3 group">
      <div className="flex items-start justify-between gap-2">
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${labelMeta.color}`}>
          {labelMeta.label}
        </span>
        <button
          onClick={() => onDelete(note.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-300 hover:text-rose-400 text-lg leading-none"
          aria-label="Delete note"
        >
          ×
        </button>
      </div>

      <p className="text-sm font-semibold text-slate-800 leading-snug">{note.title}</p>

      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Progress</span>
          <span className="text-[10px] font-semibold text-slate-500">
            {isDone ? "Done" : `${note.progress}%`}
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${progressColor(note.progress, note.column)}`}
            style={{ width: `${note.progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between mt-1">
        <div className="flex -space-x-1.5">
          {note.assignees.map((_, i) => (
            <div
              key={i}
              className={`w-6 h-6 rounded-full border-2 border-white ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-[9px] font-bold text-white`}
            >
              {String.fromCharCode(65 + i)}
            </div>
          ))}
          {note.extra && (
            <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[9px] font-semibold text-slate-600">
              +{note.extra}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            {note.comments}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {note.views}
          </span>
        </div>
      </div>
    </div>
  );
}