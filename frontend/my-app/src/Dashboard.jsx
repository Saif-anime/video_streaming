import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { fetchAllVideos, fetchPlaylists } from "./redux/videoSlice";
import Table from "./component/Table";

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { videos, playlists } = useSelector((state) => state.video);
  useEffect(() => { dispatch(fetchAllVideos()); dispatch(fetchPlaylists()); }, [dispatch]);
  const myVideos = videos.filter((video) => (video.userId?._id || video.userId) === (user?._id || user?.id));
  return <main className="content-page"><div className="dashboard-top"><div><span className="page-kicker">YOUR CREATOR STUDIO</span><h1 className="page-title">Good to see you, {user?.username}.</h1><p className="page-description">A home for everything you’ve shared and saved.</p></div><Link to="/dashboard/add_video" className="primary-button">＋ Upload a video</Link></div><div className="dashboard-section-title">Your videos <span className="subtle-text">{myVideos.length} published</span></div><div className="dashboard-panel"><Table videos={myVideos} /></div><h2 className="dashboard-section-title">Your playlists</h2>{playlists.length === 0 ? <div className="empty-state"><span className="empty-icon">▤</span><h3>Your saved collections live here</h3><p>Save a video to a playlist while watching.</p></div> : <div className="playlist-grid">{playlists.map((playlist) => <article className="playlist-card" key={playlist._id}><span className="page-kicker">PLAYLIST</span><h3>{playlist.name}</h3><p>{playlist.videos?.length || 0} videos</p>{playlist.videos?.[0] && <Link className="table-link" to={`/videos/${playlist.videos[0]._id || playlist.videos[0]}`}>Play playlist →</Link>}</article>)}</div>}</main>;
};
export default Dashboard;
