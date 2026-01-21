import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactPlayer from "react-player";
import Loading from "../../components/Loading";
import Breadcrumb from "../../components/Breadcrumb";
import { api } from "../../services/api";

export default function SessionLearningPage() {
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
        if (mounted) setError(err?.response?.data?.message || "Failed to load session");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [sessionId]);

  if (loading) {
    return (
      <div className="container py-4">
        <Loading label="Loading session..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-4">
        <div className="alert alert-danger">{error}</div>
        <Link to="/courses" className="btn btn-outline-primary">
          Back to courses
        </Link>
      </div>
    );
  }

  // Build breadcrumb from session data
  const breadcrumbItems = [{ label: "Academy", path: "/courses" }];
  
  if (session?.sectionId?.courseId) {
    const course = session.sectionId.courseId;
    // Add course hierarchy to breadcrumb
    if (course.parentId) {
      // Would need to fetch parent, but for now just show course
      breadcrumbItems.push({ label: course.title, path: `/courses/${course._id}` });
    } else {
      breadcrumbItems.push({ label: course.title, path: `/courses/${course._id}` });
    }
  }
  
  breadcrumbItems.push({ label: session?.title || "Session", path: "" });

  return (
    <div className="container">
      <Breadcrumb items={breadcrumbItems} />
      
      <div className="content-area">
        <h2 className="page-title">{session?.title}</h2>

        <div className="file-grid">
          <div className="file-card">
            <div className="file-icon">🎥</div>
            <h3>Video Lecture</h3>
            <p>Watch the video lecture for this session</p>
            {session?.videoUrl ? (
              <div style={{ marginTop: "20px" }}>
                <div className="ratio ratio-16x9" style={{ borderRadius: "10px", overflow: "hidden" }}>
                  <ReactPlayer url={session.videoUrl} width="100%" height="100%" controls />
                </div>
              </div>
            ) : (
              <div className="text-secondary small">No video added for this session.</div>
            )}
          </div>

          <div className="file-card">
            <div className="file-icon">📄</div>
            <h3>Session Study Material</h3>
            <p>Download or view the study material for this session</p>
            {session?.studyMaterialUrl ? (
              <a className="file-button" href={session.studyMaterialUrl} target="_blank" rel="noreferrer">
                Open Material
              </a>
            ) : (
              <div className="text-secondary small">Not uploaded yet.</div>
            )}
          </div>

          <div className="file-card">
            <div className="file-icon">📊</div>
            <h3>Classroom PPT</h3>
            <p>Access the PowerPoint presentation used in class</p>
            {session?.pptUrl ? (
              <a className="file-button" href={session.pptUrl} target="_blank" rel="noreferrer">
                Open PPT
              </a>
            ) : (
              <div className="text-secondary small">Not uploaded yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

