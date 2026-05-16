import express from "express";
import {
    createNote,
    getNotes,
    getNoteById,
    updateNote,
    deleteNote,
} from "../controllers/note.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const noteRouter = express.Router();

noteRouter.use(authMiddleware);

noteRouter.post("/", createNote);
noteRouter.get("/", getNotes);
noteRouter.get("/:id", getNoteById);
noteRouter.put("/:id", updateNote);
noteRouter.delete("/:id", deleteNote);

export default noteRouter;