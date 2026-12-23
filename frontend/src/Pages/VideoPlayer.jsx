import { mediaQuery } from "../auth";
import { API_URL } from "../config";
import { useParams, Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

function VideoPlayer() {
    const { fileName } = useParams();

    return (
        <div className="player-wrap">
            <div className="page-head">
                <div>
                    <h1>Now playing</h1>
                    <p>{(fileName || "").replace(/^[0-9a-f-]{36}_/, "").replace(/\.[^.]+$/, "")}</p>
                </div>
                <div className="actions">
                    <Link to="/videos" className="download-btn">
                        <FaArrowLeft /> Back to videos
                    </Link>
                </div>
            </div>

            <video controls autoPlay>
                <source
                    src={`${API_URL}/api/video/play/${encodeURIComponent(fileName)}${mediaQuery()}`}
                    type="video/mp4"
                />
            </video>
        </div>
    );
}

export default VideoPlayer;
