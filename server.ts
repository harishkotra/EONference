import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import crypto from "crypto";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock Database
  const requests: any[] = [];
  const models = [
    { id: "sentiment-1", name: "Sentiment Classifier", provider: "AI-Labs-Alpha", price: "0.1 ZEN", hash: "0x123...abc" },
    { id: "trading-v2", name: "Trading Signal Generator", provider: "Quant-Node", price: "0.5 ZEN", hash: "0x456...def" },
    { id: "legal-sum", name: "Legal Document Summarizer", provider: "Lex-AI", price: "0.3 ZEN", hash: "0x789...ghi" }
  ];

  // API Routes
  app.get("/api/models", (req, res) => {
    res.json(models);
  });

  app.post("/api/inference/request", (req, res) => {
    const { modelId, input } = req.body;
    const requestId = crypto.randomBytes(8).toString("hex");
    
    const newRequest = {
      id: requestId,
      modelId,
      input,
      status: "pending",
      timestamp: new Date().toISOString()
    };
    
    requests.push(newRequest);
    
    // Simulate Worker Processing
    setTimeout(() => {
      const requestIndex = requests.findIndex(r => r.id === requestId);
      if (requestIndex !== -1) {
        const output = `Simulated output for: ${input.substring(0, 20)}...`;
        const inputHash = crypto.createHash("sha256").update(input).digest("hex");
        const outputHash = crypto.createHash("sha256").update(output).digest("hex");
        
        requests[requestIndex] = {
          ...requests[requestIndex],
          status: "completed",
          output,
          inputHash,
          outputHash,
          proofId: `proof-${crypto.randomBytes(4).toString("hex")}`,
          verificationStatus: "verified" // Simulated for now
        };
      }
    }, 2000);

    res.json({ requestId });
  });

  app.get("/api/inference/:id", (req, res) => {
    const request = requests.find(r => r.id === req.params.id);
    if (!request) return res.status(404).json({ error: "Not found" });
    res.json(request);
  });

  app.get("/api/results", (req, res) => {
    res.json(requests);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
