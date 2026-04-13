import { useState, useRef, useCallback } from "react";
import "./App.css";

function formatSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export default function App() {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const addFiles = useCallback((incoming) => {
    const imageFiles = Array.from(incoming).filter((f) =>
      f.type.startsWith("image/")
    );
    if (imageFiles.length === 0) return;
    setFiles((prev) => [
      ...prev,
      ...imageFiles.map((f) => ({
        file: f,
        preview: URL.createObjectURL(f),
      })),
    ]);
    setStatus({ type: "", msg: "" });
  }, []);

  const removeFile = (idx) => {
    setFiles((prev) => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const clearAll = () => {
    files.forEach((f) => URL.revokeObjectURL(f.preview));
    setFiles([]);
    setStatus({ type: "", msg: "" });
  };

  /* ---- drag & drop handlers ---- */
  const onDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };
  const onDragLeave = () => setDragging(false);
  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  /* ---- merge request ---- */
  const mergeToPdf = async () => {
    if (files.length === 0) return;
    setStatus({ type: "loading", msg: "Merging images..." });

    const formData = new FormData();
    files.forEach((f) => formData.append("files", f.file));

    try {
      const res = await fetch("/api/merge-to-pdf", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error(`Server responded ${res.status}`);

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "merged.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setStatus({ type: "success", msg: "PDF downloaded successfully!" });
    } catch (err) {
      setStatus({ type: "error", msg: "Merge failed: " + err.message });
    }
  };

  return (
    <div className="app-container">
      <h1 className="app-title">Image → PDF Merger</h1>
      <p className="app-subtitle">
        Upload images, reorder if needed, and merge them into a single PDF.
      </p>

      {/* Drop zone */}
      <div
        className={`drop-zone${dragging ? " dragging" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <div className="drop-zone-icon">📁</div>
        <p className="drop-zone-text">
          Drag & drop images here or <span>browse files</span>
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="file-list">
          {files.map((f, idx) => (
            <div className="file-card" key={idx}>
              <img className="file-thumb" src={f.preview} alt="" />
              <div className="file-info">
                <div className="file-name">{f.file.name}</div>
                <div className="file-size">{formatSize(f.file.size)}</div>
              </div>
              <button
                className="file-remove"
                title="Remove"
                onClick={() => removeFile(idx)}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="actions">
        {files.length > 0 && (
          <button className="btn btn-secondary" onClick={clearAll}>
            Clear All
          </button>
        )}
        <button
          className="btn btn-primary"
          disabled={files.length === 0 || status.type === "loading"}
          onClick={mergeToPdf}
        >
          {status.type === "loading" ? "Merging..." : "Merge to PDF"}
        </button>
      </div>

      {/* Status */}
      {status.msg && (
        <p className={`status ${status.type}`}>{status.msg}</p>
      )}
    </div>
  );
}
