import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { connectDB, PORT, FRONTEND_URL } from "./config";
import assignmentRoutes from "./routes/assignments";
import { setSocketIO, startWorker } from "./services/queueService";

const app = express();
const httpServer = createServer(app);

/*  Socket.IO  */

const io = new Server(httpServer, {
  cors: { origin: FRONTEND_URL, methods: ["GET", "POST"] },
});

setSocketIO(io);

io.on("connection", (socket) => {
  console.log(`🔌 Connected: ${socket.id}`);

  socket.on("join", (assignmentId: string) => {
    socket.join(assignmentId);
    console.log(`📎 ${socket.id} joined ${assignmentId}`);
  });

  socket.on("disconnect", () => {
    console.log(`🔌 Disconnected: ${socket.id}`);
  });
});

/*  Middleware  */

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* Routes  */

app.use("/api/assignments", assignmentRoutes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

/* Start  */

(async () => {
  await connectDB();
  startWorker();
  httpServer.listen(PORT, () =>
    console.log(`🚀 Server listening on http://localhost:${PORT}`)
  );
})();
