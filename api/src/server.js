import app from "./app.js";
import dotenv from 'dotenv';
dotenv.config();
import ENV from "./config/env.config.js";
import { connectDB } from "./config/database.config.js";

app.listen(ENV.PORT, () => {
    connectDB();
    console.log(`Server is running on port ${ENV.PORT}`);
});