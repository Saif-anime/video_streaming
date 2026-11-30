import { Link } from "react-router";

const Card = ({ video, index = 0 }) => {
  if (!video) return null;
  const creator = video.userId?.username || "Community creator";
  return (
    <article className="video-card" style={{ "--card-order": index }}>
      <Link to={`/videos/${video._id}`} className="thumbnail-link" aria-label={`Watch ${video.title}`}>
        <img src={video.imageLink} alt={video.title} className="video-thumbnail" loading="lazy" />
        <span className="thumbnail-play">▶</span><span className="thumbnail-time">PLAY</span>
      </Link>
      <div className="card-details">
        <div className="creator-avatar">{creator.charAt(0).toUpperCase()}</div>
        <div className="card-copy"><Link to={`/videos/${video._id}`} className="video-title">{video.title}</Link><p className="creator-name">{creator}</p><p className="video-meta">{Number(video.views || 0).toLocaleString()} views <span>·</span> {Number(video.likes?.length || 0).toLocaleString()} likes</p></div>
        <span className="card-menu" aria-hidden="true">···</span>
      </div>
    </article>
  );
};

export default Card;
