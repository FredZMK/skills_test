import io
from typing import List

from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from PIL import Image

app = FastAPI(title="Image to PDF Merger")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/merge-to-pdf")
async def merge_images_to_pdf(files: List[UploadFile] = File(...)):
    """
    Receive multiple image files, merge them into a single PDF (one image per page),
    and return the PDF as a downloadable stream.
    """
    if len(files) == 0:
        return {"error": "No files uploaded"}

    images: List[Image.Image] = []
    for f in files:
        data = await f.read()
        img = Image.open(io.BytesIO(data))
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")
        images.append(img)

    pdf_buffer = io.BytesIO()
    if len(images) == 1:
        images[0].save(pdf_buffer, format="PDF")
    else:
        images[0].save(pdf_buffer, format="PDF", save_all=True, append_images=images[1:])

    pdf_buffer.seek(0)

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=merged.pdf"},
    )


@app.get("/api/health")
async def health():
    return {"status": "ok"}
