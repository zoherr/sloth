"use client";
import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import NoteCard from "./NoteCard";
import { COLUMNS } from "@/lib/notesData";

function SortableCard({ note, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: note.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <NoteCard note={note} onDelete={onDelete} />
    </div>
  );
}

function DroppableColumn({ col, notes, onDelete, onAddToColumn }) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });

  return (
    <div ref={setNodeRef} className="flex flex-col gap-3 min-h-[200px]">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
          <h3 className="text-sm font-bold text-slate-700">
            {col.label}
          </h3>
          <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            {notes.length}
          </span>
        </div>
        <button
          onClick={() => onAddToColumn(col.id)}
          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-violet-100 hover:text-violet-600 flex items-center justify-center text-slate-400 text-lg font-light transition-colors"
          aria-label={`Add to ${col.label}`}
        >
          +
        </button>
      </div>

      <div className={`flex flex-col gap-3 rounded-xl transition-colors ${isOver ? "bg-violet-50/60" : "bg-transparent"}`}>
        <SortableContext items={notes.map((n) => n.id)} strategy={verticalListSortingStrategy}>
          {notes.map((note) => (
            <SortableCard key={note.id} note={note} onDelete={onDelete} />
          ))}
        </SortableContext>

        {notes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-slate-100 rounded-xl text-slate-300">
            <span className="text-3xl mb-2">🦥</span>
            <p className="text-xs font-medium">Nothing here yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function KanbanBoard({ notes, onDelete, onMoveNote, onAddToColumn }) {
  const [activeNote, setActiveNote] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragStart = ({ active }) => {
    setActiveNote(notes.find((n) => n.id === active.id) || null);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveNote(null);
    if (!over) return;

    const targetColumn = COLUMNS.find((c) => c.id === over.id);
    const targetNote = notes.find((n) => n.id === over.id);
    const newColumn = targetColumn?.id ?? targetNote?.column;

    if (!newColumn) return;

    onMoveNote(active.id, newColumn);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {COLUMNS.map((col) => {
          const colNotes = notes.filter((n) => n.column === col.id);

          return (
            <DroppableColumn
              key={col.id}
              col={col}
              notes={colNotes}
              onDelete={onDelete}
              onAddToColumn={onAddToColumn}
            />
          );
        })}
      </div>

      <DragOverlay>
        {activeNote ? <NoteCard note={activeNote} onDelete={() => {}} /> : null}
      </DragOverlay>
    </DndContext>
  );
}