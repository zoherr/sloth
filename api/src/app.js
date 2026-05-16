import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import helmet from 'helmet';
import errorHandler from './middlewares/error.middleware.js';
import authRouter from './routes/auth.route.js';
import noteRouter from './routes/note.route.js';
import cookieParser from 'cookie-parser';   
const app = express();

app.use(morgan('dev'));
app.use(cookieParser());
app.use(
    cors({
        origin: "http://localhost:3000",
        credentials: true,
    })
);
app.use(helmet());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/notes", noteRouter);

app.use(errorHandler);

export default app;