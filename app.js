import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import testRouter from "./routes/test.route.js";
import uploadRoute from "./routes/upload.route.js";
import authRoute from "./routes/auth.route.js";
import errorHandler from "./middlewares/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());


app.use('/api/test',testRouter);
app.use("/api/upload", uploadRoute);
app.use("/api/auth",authRoute);


app.use(errorHandler);
export default app;