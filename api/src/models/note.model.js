import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        column: {
            type: String,
            enum: ["todo", "in_progress", "completed"],
            default: "todo",
        },
        label: {
            type: String,
            enum: ["important", "high_priority", "meh", "ok", "not_important"],
            default: "ok",
        },
        progress: {
            type: Number,
            min: 0,
            max: 100,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const Note = mongoose.model("Note", noteSchema);

export default Note;