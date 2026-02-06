const express = require("express");
const multer = require("multer");
const AdmZip = require("adm-zip");
const fs = require("fs");
const path = require("path");

const app = express();
const upload = multer({ dest: "uploads/" });

const PUBLIC_DIR = path.join(__dirname, "public");

// Middleware to resolve extension-less imports (e.g. import App from './App')
app.use((req, res, next) => {
  // If the request doesn't have an extension, check if a .tsx or .ts file exists
  if (!path.extname(req.path)) {
    const filePath = path.join(__dirname, req.path);
    const extensions = ['.tsx', '.ts', '.jsx', '.js'];
    
    for (const ext of extensions) {
      if (fs.existsSync(filePath + ext)) {
        req.url += ext;
        break;
      }
    }
  }
  next();
});

// Serve public files (index.html, styles)
app.use(express.static(PUBLIC_DIR));

// Serve root files (index.tsx, App.tsx, etc)
app.use(express.static(__dirname, {
  setHeaders: (res, filePath) => {
    // Ensure TSX/TS files are served as text/plain or javascript for Babel to consume
    if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
  }
}));

app.post("/deploy", upload.single("site"), (req, res) => {
  if (!req.file) {
    return res.status(400).send("❌ ZIP file missing");
  }

  // Clear old site files (except UI files)
  if (fs.existsSync(PUBLIC_DIR)) {
      fs.readdirSync(PUBLIC_DIR).forEach(file => {
        if (!["index.html", "style.css"].includes(file)) {
          fs.rmSync(path.join(PUBLIC_DIR, file), { recursive: true, force: true });
        }
      });
  }

  // Extract ZIP
  try {
      const zip = new AdmZip(req.file.path);
      zip.extractAllTo(PUBLIC_DIR, true);
      res.send("✅ Site deployed successfully! <br><a href='/'>Go Back</a>");
  } catch (err) {
      res.status(500).send("Failed to unzip file.");
  } finally {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
  }
});

app.listen(3000, () => {
  console.log("🚀 Mini Netlify running at http://localhost:3000");
});