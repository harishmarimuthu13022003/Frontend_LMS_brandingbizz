import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loading from "../../components/Loading";
import Breadcrumb from "../../components/Breadcrumb";
import { api } from "../../services/api";

function isHttpUrl(url) {
  return /^https?:\/\//i.test(url || "");
}

export default function SessionPptPage() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/sessions/${sessionId}`);
        if (!mounted) return;
        setSession(data);
      } catch (err) {
        if (mounted) setError(err?.response?.data?.message || "Failed to load PPT");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [sessionId]);

  const pptUrl = session?.pptUrl || "";

  // Best “slide viewer” with minimal code: Office online embed (requires a public http(s) URL)
  const officeEmbedUrl = useMemo(() => {
    if (!pptUrl || !isHttpUrl(pptUrl)) return "";
    return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(pptUrl)}`;
  }, [pptUrl]);

  if (loading) {
    return (
      <div className="container app-shell">
        <div className="content-area">
          <Loading label="Loading PPT..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container app-shell">
        <div className="content-area">
          <div className="alert alert-danger">{error}</div>
          <Link className="btn btn-outline-primary" to={`/learn/${sessionId}`}>
            Back
          </Link>
        </div>
      </div>
    );
  }

  const breadcrumbItems = [{ label: "Academy", path: "/courses" }];
  if (session?.sectionId?.courseId) {
    const course = session.sectionId.courseId;
    breadcrumbItems.push({ label: course.title, path: `/courses/${course._id}` });
  }
  breadcrumbItems.push({ label: session?.title || "Session", path: `/learn/${sessionId}` });
  breadcrumbItems.push({ label: "Classroom PPT", path: "" });

  return (
    <div className="container app-shell">
      <Breadcrumb items={breadcrumbItems} />

      <div className="content-area">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h2 className="page-title mb-0">Classroom PPT</h2>
          <div className="d-flex gap-2">
            <Link className="btn btn-outline-primary" to={`/learn/${sessionId}`}>
              Back
            </Link>
            {pptUrl ? (
              <a className="btn btn-primary" href={pptUrl} target="_blank" rel="noreferrer">
                Download / Open
              </a>
            ) : null}
          </div>
        </div>

        <div className="mt-3">
          {!pptUrl ? (
            <div className="alert alert-info mb-0">No PPT uploaded for this session.</div>
          ) : officeEmbedUrl ? (
            <iframe
              title="PPT Viewer"
              src={officeEmbedUrl}
              style={{
                width: "100%",
                height: "75vh",
                border: "0",
                borderRadius: "12px",
                background: "#fff",
              }}
              allowFullScreen
            />
          ) : (
            <div className="alert alert-warning mb-0">
              PPT slide viewer needs a **public http(s) URL** (Cloudinary/hosting). Right now your PPT URL
              doesn’t look public, so please use the “Download / Open” button.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

