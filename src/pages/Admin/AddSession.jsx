import { useEffect, useState } from "react";
import {
  createSession,
  listCourses,
  listSectionsByCourse,
} from "../../services/lmsService";
import { uploadPdf, uploadPpt, uploadVideo } from "../../services/uploadService";

export default function AddSessionPage() {
  const [courses, setCourses] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    courseId: "",
    sectionId: "",
    title: "",
    duration: "",
    videoUrl: "",
    studyMaterialUrl: "",
    pptUrl: "",
  });

  const [uploading, setUploading] = useState({
    video: false,
    pdf: false,
    ppt: false,
  });

  useEffect(() => {
    (async () => {
      const data = await listCourses();
      setCourses(data);
      if (data[0]?._id) {
        const courseId = data[0]._id;
        setForm((f) => ({ ...f, courseId }));
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      if (!form.courseId) return;
      const secs = await listSectionsByCourse(form.courseId);
      const sorted = [...secs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setSections(sorted);
      setForm((f) => ({ ...f, sectionId: sorted[0]?._id || "" }));
    })();
  }, [form.courseId]);

  async function handleVideoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    setUploading((u) => ({ ...u, video: true }));
    setError("");
    try {
      const result = await uploadVideo(file);
      setForm((f) => ({ ...f, videoUrl: result.url }));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to upload video");
    } finally {
      setUploading((u) => ({ ...u, video: false }));
    }
  }

  async function handlePdfUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    setUploading((u) => ({ ...u, pdf: true }));
    setError("");
    try {
      const result = await uploadPdf(file);
      setForm((f) => ({ ...f, studyMaterialUrl: result.url }));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to upload PDF");
    } finally {
      setUploading((u) => ({ ...u, pdf: false }));
    }
  }

  async function handlePptUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    setUploading((u) => ({ ...u, ppt: true }));
    setError("");
    try {
      const result = await uploadPpt(file);
      setForm((f) => ({ ...f, pptUrl: result.url }));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to upload PPT");
    } finally {
      setUploading((u) => ({ ...u, ppt: false }));
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await createSession({
        sectionId: form.sectionId,
        title: form.title,
        duration: form.duration,
        videoUrl: form.videoUrl,
        studyMaterialUrl: form.studyMaterialUrl,
        pptUrl: form.pptUrl,
      });
      setSuccess("Session created successfully!");
      setForm((f) => ({ ...f, title: "", duration: "", videoUrl: "", studyMaterialUrl: "", pptUrl: "" }));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create session");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container app-shell" style={{ maxWidth: 900 }}>
      <div className="content-area">
        <h2 className="page-title">Add Session</h2>
        <p className="text-secondary mb-4">Add learning content under a section.</p>

        {error ? <div className="alert alert-danger">{error}</div> : null}
        {success ? <div className="alert alert-success">{success}</div> : null}

        <form onSubmit={onSubmit} className="vstack gap-3">
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label">Course</label>
              <select
                className="form-select"
                value={form.courseId}
                onChange={(e) => setForm((f) => ({ ...f, courseId: e.target.value }))}
                required
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Section</label>
              <select
                className="form-select"
                value={form.sectionId}
                onChange={(e) => setForm((f) => ({ ...f, sectionId: e.target.value }))}
                required
              >
                {sections.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.title}
                  </option>
                ))}
              </select>
              {sections.length === 0 ? (
                <div className="form-text">Create a section first.</div>
              ) : null}
            </div>
          </div>

          <div>
            <label className="form-label">Session title</label>
            <input
              className="form-control"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label className="form-label">Duration</label>
              <input
                className="form-control"
                value={form.duration}
                onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
                placeholder="e.g. 45 min"
              />
            </div>
            <div className="col-12 col-md-8">
              <label className="form-label">Video File</label>
              <input
                type="file"
                className="form-control"
                accept="video/*"
                onChange={handleVideoUpload}
                disabled={uploading.video}
              />
              {uploading.video && <div className="form-text">Uploading video...</div>}
              {form.videoUrl && !uploading.video && (
                <div className="form-text text-success">✓ Video uploaded: {form.videoUrl.split("/").pop()}</div>
              )}
              <div className="form-text">Upload MP4, WebM, or MOV video file (max 200MB)</div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label">Study Material (PDF)</label>
              <input
                type="file"
                className="form-control"
                accept="application/pdf"
                onChange={handlePdfUpload}
                disabled={uploading.pdf}
              />
              {uploading.pdf && <div className="form-text">Uploading PDF...</div>}
              {form.studyMaterialUrl && !uploading.pdf && (
                <div className="form-text text-success">✓ PDF uploaded: {form.studyMaterialUrl.split("/").pop()}</div>
              )}
              <div className="form-text">Upload PDF file (max 25MB)</div>
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Classroom PPT</label>
              <input
                type="file"
                className="form-control"
                accept=".ppt,.pptx"
                onChange={handlePptUpload}
                disabled={uploading.ppt}
              />
              {uploading.ppt && <div className="form-text">Uploading PPT...</div>}
              {form.pptUrl && !uploading.ppt && (
                <div className="form-text text-success">✓ PPT uploaded: {form.pptUrl.split("/").pop()}</div>
              )}
              <div className="form-text">Upload PPT or PPTX file (max 50MB)</div>
            </div>
          </div>

          <button
            className="btn btn-primary"
            disabled={loading || courses.length === 0 || sections.length === 0 || uploading.video || uploading.pdf || uploading.ppt}
          >
            {loading ? "Saving..." : "Create Session"}
          </button>
        </form>
      </div>
    </div>
  );
}

