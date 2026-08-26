import express from "express";
import cors from "cors";
import dotenv from "dotenv";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({limit: '10mb'}));

app.get("/", (req, res) => {
    res.send("ImageWeb backend running");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});