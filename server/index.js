import express from "express";
import cors from "cors";
import multer from "multer";
import { Queue } from "bullmq";

const queue = new Queue("file-upload-queue");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.originalname + "-" + uniqueSuffix);
  },
});
const upload = multer({ storage: storage });

const app = express();
app.use(cors());

app.get("/", (req, res) => {
  return res.json({ status: "All Good" });
});

app.post("/pdf", upload.single("file"), (req, res) => {
  console.log("All good here in upload");

  queue.add("file-ready", {
    filename: req.file.filename,
    destination: req.file.destination,
    path: req.file.path,
  });

  return res.json({ message: "Uploaded" });
});

app.listen(8000, () => {
  console.log("Server started on port 8000");
});
