import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true          
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(cookieParser());

import userRoute from './src/routes/user.routes.js';
import complaintRoute from './src/routes/complaint.routes.js';
import geminiRoutes from "./src/routes/gemini.routes.js";

app.use('/api/v1/user/', userRoute);
app.use('/api/v1/complaint/', complaintRoute);
app.use("/api/v1/gemini", geminiRoutes);

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({ message: "Route not found" });
});

// global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Something went wrong!", error: err.message });
});

app.listen(process.env.PORT, () => {
    console.log(`app listening on ${process.env.PORT}`);
})

export { app };
