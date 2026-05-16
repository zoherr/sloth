import {
    createNoteService,
    getNotesService,
    getNoteByIdService,
    updateNoteService,
    deleteNoteService,
} from "../services/note.service.js";

const VALID_COLUMNS = ["todo", "in_progress", "completed"];
const VALID_LABELS = ["important", "high_priority", "meh", "ok", "not_important"];

export const createNote = async (req, res, next) => {
    try {
        const { title, column, label, progress } = req.body;

        if (!title || !title.trim()) {
            const err = new Error("Title is required");
            err.status = 400;
            return next(err);
        }

        if (title.trim().length > 200) {
            const err = new Error("Title must be 200 characters or less");
            err.status = 400;
            return next(err);
        }

        if (column && !VALID_COLUMNS.includes(column)) {
            const err = new Error(`Column must be one of: ${VALID_COLUMNS.join(", ")}`);
            err.status = 400;
            return next(err);
        }

        if (label && !VALID_LABELS.includes(label)) {
            const err = new Error(`Label must be one of: ${VALID_LABELS.join(", ")}`);
            err.status = 400;
            return next(err);
        }

        if (progress !== undefined && (typeof progress !== "number" || progress < 0 || progress > 100)) {
            const err = new Error("Progress must be a number between 0 and 100");
            err.status = 400;
            return next(err);
        }

        const note = await createNoteService(req.user._id, {
            title: title.trim(),
            column,
            label,
            progress,
        });

        res.status(201).json({ success: true, note });
    } catch (error) {
        if (!error.status) error.status = 500;
        next(error);
    }
};

export const getNotes = async (req, res, next) => {
    try {
        const notes = await getNotesService(req.user._id);
        res.status(200).json({ success: true, notes });
    } catch (error) {
        if (!error.status) error.status = 500;
        next(error);
    }
};

export const getNoteById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            const err = new Error("Invalid note ID");
            err.status = 400;
            return next(err);
        }

        const note = await getNoteByIdService(id, req.user._id);
        res.status(200).json({ success: true, note });
    } catch (error) {
        if (!error.status) error.status = 500;
        next(error);
    }
};

export const updateNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, column, label, progress } = req.body;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            const err = new Error("Invalid note ID");
            err.status = 400;
            return next(err);
        }

        if (Object.keys(req.body).length === 0) {
            const err = new Error("At least one field is required to update");
            err.status = 400;
            return next(err);
        }

        if (title !== undefined) {
            if (!title.trim()) {
                const err = new Error("Title cannot be empty");
                err.status = 400;
                return next(err);
            }
            if (title.trim().length > 200) {
                const err = new Error("Title must be 200 characters or less");
                err.status = 400;
                return next(err);
            }
        }

        if (column !== undefined && !VALID_COLUMNS.includes(column)) {
            const err = new Error(`Column must be one of: ${VALID_COLUMNS.join(", ")}`);
            err.status = 400;
            return next(err);
        }

        if (label !== undefined && !VALID_LABELS.includes(label)) {
            const err = new Error(`Label must be one of: ${VALID_LABELS.join(", ")}`);
            err.status = 400;
            return next(err);
        }

        if (progress !== undefined && (typeof progress !== "number" || progress < 0 || progress > 100)) {
            const err = new Error("Progress must be a number between 0 and 100");
            err.status = 400;
            return next(err);
        }

        const updates = {};
        if (title !== undefined) updates.title = title.trim();
        if (column !== undefined) updates.column = column;
        if (label !== undefined) updates.label = label;
        if (progress !== undefined) updates.progress = progress;

        const note = await updateNoteService(id, req.user._id, updates);
        res.status(200).json({ success: true, note });
    } catch (error) {
        if (!error.status) error.status = 500;
        next(error);
    }
};

export const deleteNote = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!id.match(/^[0-9a-fA-F]{24}$/)) {
            const err = new Error("Invalid note ID");
            err.status = 400;
            return next(err);
        }

        await deleteNoteService(id, req.user._id);
        res.status(200).json({ success: true, message: "Note deleted successfully" });
    } catch (error) {
        if (!error.status) error.status = 500;
        next(error);
    }
};