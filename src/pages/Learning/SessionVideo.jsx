import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loading from "../../components/Loading";
import Breadcrumb from "../../components/Breadcrumb";
import { api } from "../../services/api";

function isYouTube(url) {
  return /youtube\.com|youtu\.be/i.test(url || "");
}

export default function SessionVideoPage() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [theater, setTheater] = useState(true);
  const playerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/sessions/${sessionId}`);
        if (!mounted) return;
        setSession(data);
      } catch (err) {
        if (mounted) setError(err?.response?.data?.message || "Failed to load video");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [sessionId]);

  async function goFullscreen() {
    const el = playerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await el.requestFullscreen();
    }
  }

  if (loading) {
    return (
      <div className="container app-shell">
        <div className="content-area">
          <Loading label="Loading video..." />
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

  const videoUrl = session?.videoUrl || "";

  const breadcrumbItems = [{ label: "Academy", path: "/courses" }];
  if (session?.sectionId?.courseId) {
    const course = session.sectionId.courseId;
    breadcrumbItems.push({ label: course.title, path: `/courses/${course._id}` });
  }
  breadcrumbItems.push({ label: session?.title || "Session", path: `/learn/${sessionId}` });
  breadcrumbItems.push({ label: "Video", path: "" });

  return (
    <div className="container app-shell">
      <Breadcrumb items={breadcrumbItems} />

      <div className="content-area">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h2 className="page-title mb-0">Video Lecture</h2>
          <div className="d-flex gap-2">
            <Link className="btn btn-outline-primary" to={`/learn/${sessionId}`}>
              Back
            </Link>
            <button className="btn btn-outline-primary" onClick={() => setTheater((t) => !t)}>
              {theater ? "Off screen" : "Theater"}
            </button>
            <button className="btn btn-primary" onClick={goFullscreen}>
              Full screen
            </button>
          </div>
        </div>

        <div
          ref={playerRef}
          className="mt-3"
          style={{
            width: "100%",
            maxWidth: theater ? "100%" : 860,
            margin: "0 auto",
            borderRadius: 12,
            overflow: "hidden",
            background: "#000",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          }}
        >
          {videoUrl ? (
            isYouTube(videoUrl) ? (
              <iframe
                title="YouTube Player"
                src={`https://www.youtube.com/embed/${extractYouTubeId(videoUrl)}?rel=0&modestbranding=1`}
                style={{ width: "100%", height: "70vh", border: 0 }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <video
                src={videoUrl}
                controls
                style={{ width: "100%", height: "70vh", objectFit: "contain" }}
              />
            )
          ) : (
            <div className="text-white p-4">No video uploaded for this session.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function extractYouTubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.replace("/", "");
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const parts = u.pathname.split("/");
    const idx = parts.findIndex((p) => p === "embed");
    if (idx >= 0 && parts[idx + 1]) return parts[idx + 1];
  } catch {
    // ignore
  }
  return "";
}

