import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Read backend/.env and copy its values into process.env
dotenv.config();

const app = express();
const PORT = 3000;

const VISION_API_KEY = process.env.VISION_API_KEY;
const VISION_URL = "https://vision.googleapis.com/v1/images:annotate";
const MAX_LABELS = 5;
const MIN_SCORE = 0.7;

app.use(cors());
app.use(express.json({limit: '10mb'}));

app.get("/", (req, res) => {
    res.send("ImageWeb backend running");
});

app.post("/tag", async (req, res) => {
    const imageBase64 = req.body?.image;

    if (!imageBase64) {
        res.status(400).json({ error: "Request body must include 'image' as a base64 string" });
        return;
    }

    if (!VISION_API_KEY) {
        console.error("VISION_API_KEY is not set in backend/.env");
        res.status(500).json({ error: "Server is missing its Vision API key" });
        return;
    }

    const visionRequestBody = {
        requests: [
            {
                image: { content: imageBase64 },
                features: [{ type: "LABEL_DETECTION", maxResults: MAX_LABELS }],
            },
        ],
    };

    let visionData;
    try {
        const visionResponse = await fetch(VISION_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Goog-Api-Key": VISION_API_KEY,
            },
            body: JSON.stringify(visionRequestBody),
        });
        visionData = await visionResponse.json();
    } catch (error) {
        console.error("Error calling Vision API:", error.message);
        res.status(502).json({ error: "Could not reach Vision API" });
        return;
    }

    if (visionData.error) {
        console.error("Vision API error:", visionData.error.message);
        res.status(502).json({ error: "Vision API rejected the request" });
        return;
    }

    const imageResult = visionData.responses[0];

    if (imageResult.error) {
        console.error("Vision could not process the image:", imageResult.error.message);
        res.status(502).json({ error: "Vision could not process the image" });
        return;
    }

    const labels = imageResult.labelAnnotations || [];
    const confidentLabels = labels.filter((label) => label.score >= MIN_SCORE);
    const tags = confidentLabels.map((label) => label.description);

    res.json(tags);
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});