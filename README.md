# Image to PDF Merger

A full-stack application that merges multiple images into a single PDF file.

## Tech Stack
- **Frontend**: React.js + Vite
- **Backend**: Python FastAPI + Pillow

## Quick Start

### 1. Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8100 --reload
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5180 in your browser.

## Usage
1. Drag & drop or browse to select images (e.g. `test 1.jpg`, `test 2.png`)
2. Click **Merge to PDF**
3. The merged PDF downloads automatically
