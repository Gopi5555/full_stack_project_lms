import { API_URL } from "../config";
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { FaPlay, FaTrash, FaFolderOpen } from "react-icons/fa";
import "../styles/video.css";

function VideosList() {

    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(false);

    const user = JSON.parse(localStorage.getItem("user"));

    // ✅ FETCH VIDEOS (NO LOOP FIX)
    const fetchVideos = async () => {
        if (!user) return;

        setLoading(true);

        try {
            let res;

            if (user.role === "STUDENT") {
                res = await axios.get(
                    `${API_URL}/api/video/department/${user.department}`
                );
            } else {
                res = await axios.get(
                    `${API_URL}/api/video/all`
                );
            }

            setVideos(res.data);

        } catch (err) {
            console.error("Error fetching videos", err);
        } finally {
            setLoading(false);
        }
    };

    // ✅ RUN ONLY ONCE
    useEffect(() => {
        fetchVideos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.email]);

    // ✅ DELETE VIDEO (FIXED)
    const deleteVideo = async (id) => {

        if (user?.role !== "ADMIN") {
            alert("❌ Only Admin can delete videos");
            return;
        }

        const confirmDelete = window.confirm("Delete this video?");
        if (!confirmDelete) return;

        try {
            await axios.delete(`${API_URL}/api/video/${id}?email=${user.email}`);

            alert("✅ Video Deleted");

            // refresh list
            fetchVideos();

        } catch (err) {
            console.error(err);
            alert("❌ Delete Failed");
        }
    };

    return (
        <div>
            <div className="page-head">
                <div>
                    <h1>Videos</h1>
                    <p>{user?.role === "STUDENT" ? "Recorded sessions for your course" : "All uploaded sessions"}</p>
                </div>
            </div>

            {loading ? (
                <div className="videos-container">
                    {[1, 2, 3, 4].map((n) => <div key={n} className="skeleton skeleton-card" />)}
                </div>
            ) : videos.length === 0 ? (
                <div className="empty-state">
                    <div className="e-ico"><FaFolderOpen /></div>
                    <h3>No videos yet</h3>
                    <p>New sessions will show up here as soon as they are uploaded.</p>
                </div>
            ) : (
            <div className="videos-container">
                {videos.map((video) => (
                    <div className="video-card" key={video.id}>

                        <div className="video-thumbnail">
                            <span className="play-circle"><FaPlay /></span>
                        </div>

                        <div className="video-content">

                            <h3>{video.title}</h3>
                            <span className="badge-x" style={{ alignSelf: "flex-start" }}>
                                {(video.department || "").replace("_", " ")}
                            </span>

                            <div className="btn-row">
                                <Link to={`/video/${video.fileName}`}>
                                    <button className="play-btn" style={{ width: "100%" }}>
                                        <FaPlay size={11} /> Play
                                    </button>
                                </Link>

                                {user?.role === "ADMIN" && (
                                    <button
                                        className="delete-btn"
                                        onClick={() => deleteVideo(video.id)}
                                        aria-label="Delete video"
                                    >
                                        <FaTrash />
                                    </button>
                                )}
                            </div>

                        </div>
                    </div>
                ))}
            </div>
            )}
        </div>
    );
}

export default VideosList;