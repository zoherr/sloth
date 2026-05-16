"use client";
import { useEffect, useMemo, useState } from "react";
import KanbanBoard from "./KanbanBoard";
import AddNoteModal from "./AddNoteModal";
import useNotesStore from "@/store/useNotesStore";

const VIEWS = ["Grid View", "List View", "Column View", "Row View"];

export default function NotesPage() {
    const [showModal, setShowModal] = useState(false);
    const [activeView, setActiveView] = useState("List View");
    const [defaultColumn, setDefaultColumn] = useState("todo");
    const [search, setSearch] = useState("");

    const {
        notes,
        isFetching,
        isCreating,
        fetchNotes,
        createNote,
        deleteNote,
        moveNote,
    } = useNotesStore();

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    const openModalForColumn = (colId) => {
        setDefaultColumn(colId);
        setShowModal(true);
    };

    const filteredNotes = useMemo(
        () =>
            notes.filter((n) =>
                n.title.toLowerCase().includes(search.toLowerCase())
            ),
        [notes, search]
    );

    const totalByCol = (id) => notes.filter((n) => n.column === id).length;

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
      `}</style>

            <nav className="bg-white border-b border-slate-100 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-40">
                <div className="flex items-center gap-2 sm:gap-4">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-violet-200">
                        🦥
                    </div>
                    <div className="hidden sm:flex items-center gap-1 text-xs text-slate-400">
                        <span className="hover:text-slate-600 cursor-pointer">Dashboard</span>
                        <span className="text-slate-200">›</span>
                        <span className="hover:text-slate-600 cursor-pointer">Project</span>
                        <span className="text-slate-200">›</span>
                        <span className="text-violet-600 font-semibold">Project PlanetX</span>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <div className="relative hidden sm:block">
                        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search notes…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg w-44 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition"
                        />
                    </div>

                    <div className="flex -space-x-2">
                        {["bg-violet-400", "bg-emerald-400", "bg-rose-400", "bg-amber-400"].map((c, i) => (
                            <div key={i} className={`w-7 h-7 rounded-full border-2 border-white ${c} hidden sm:flex items-center justify-center text-[9px] font-bold text-white`}>
                                {String.fromCharCode(65 + i)}
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={() => { setDefaultColumn("todo"); setShowModal(true); }}
                        className="flex items-center gap-1.5 bg-gradient-to-r from-violet-500 to-violet-600 text-white text-xs font-semibold px-3 py-2 rounded-lg shadow-md shadow-violet-200 hover:opacity-90 transition whitespace-nowrap"
                    >
                        <span className="text-base leading-none">+</span>
                        <span className="hidden sm:inline">Add Note</span>
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-400 to-violet-600 shadow-lg shadow-violet-200 flex items-center justify-center text-2xl">
                            🗒
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-slate-800" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Project PlanetX
                            </h1>
                            <div className="flex items-center gap-3 mt-2 flex-wrap">
                                {VIEWS.map((v) => (
                                    <button
                                        key={v}
                                        onClick={() => setActiveView(v)}
                                        className={`text-xs font-medium px-2.5 py-1 rounded-md transition-colors ${activeView === v
                                                ? "bg-violet-100 text-violet-700"
                                                : "text-slate-400 hover:text-slate-600"
                                            }`}
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-3 text-xs text-slate-500 bg-white border border-slate-100 rounded-xl px-4 py-2.5 shadow-sm">
                            <span><span className="font-bold text-slate-700">{totalByCol("todo")}</span> Todo</span>
                            <span className="text-slate-200">|</span>
                            <span><span className="font-bold text-amber-500">{totalByCol("in_progress")}</span> Active</span>
                            <span className="text-slate-200">|</span>
                            <span><span className="font-bold text-emerald-500">{totalByCol("completed")}</span> Done</span>
                        </div>
                        <button className="text-xs text-slate-500 border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50 transition flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
                            </svg>
                            Filter
                        </button>
                        <button className="text-xs text-slate-500 border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50 transition flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
                            </svg>
                            Sort
                        </button>
                        <button className="text-xs font-semibold text-white bg-gradient-to-r from-violet-500 to-violet-600 rounded-lg px-3 py-2 shadow-sm shadow-violet-200 hover:opacity-90 transition flex items-center gap-1.5">
                            Export Data
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="sm:hidden mb-4">
                    <div className="relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search notes…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition"
                        />
                    </div>
                </div>

                {isFetching ? (
                    <div className="py-16 flex items-center justify-center">
                        <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                                <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" className="opacity-90" />
                            </svg>
                            Loading notes...
                        </div>
                    </div>
                ) : (
                    <KanbanBoard
                        notes={filteredNotes}
                        onDelete={deleteNote}
                        onMoveNote={moveNote}
                        onAddToColumn={openModalForColumn}
                    />
                )}

                {filteredNotes.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                        <span className="text-5xl mb-3">🦥</span>
                        <p className="text-sm font-medium">No notes match your search</p>
                    </div>
                )}
            </main>

            {showModal && (
                <AddNoteModal
                    onClose={() => setShowModal(false)}
                    isSubmitting={isCreating}
                    onAdd={async (payload) => {
                        const result = await createNote(payload);
                        if (result.ok) {
                            setShowModal(false);
                        }
                    }}
                    defaultColumn={defaultColumn}
                />
            )}
        </div>
    );
}