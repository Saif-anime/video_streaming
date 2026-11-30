import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchSingleVideo, fetchAllVideos, toggleLike, postComment, fetchPlaylists, createPlaylist } from "./redux/videoSlice";
import API from "./redux/api";

const VideoPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { videos, currentVideo, comments, playlists } = useSelector((state) => state.video);
  const [commentText, setCommentText] = useState("");
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { dispatch(fetchSingleVideo(id)); }, [id, dispatch]);
  useEffect(() => { if (!videos.length) dispatch(fetchAllVideos()); }, [videos.length, dispatch]);
  useEffect(() => { if (user) dispatch(fetchPlaylists()); }, [user, dispatch]);
  useEffect(() => {
    if (currentVideo?._id !== id) return;
    setLikesCount(currentVideo.likes?.length || 0);
    setIsLiked(Boolean(user && currentVideo.likes?.includes(user._id || user.id)));
    setIsSubscribed(Boolean(user && currentVideo.userId?.subscribers?.includes(user._id || user.id)));
  }, [currentVideo, id, user]);

  const requireLogin = () => {
    if (user) return true;
    navigate("/login");
    return false;
  };
  const handleLike = async () => {
    if (!requireLogin()) return;
    try { const result = await dispatch(toggleLike(id)).unwrap(); setLikesCount(result.likesCount); setIsLiked(result.isLiked); }
    catch { setNotice("Could not update your like. Please try again."); }
  };
  const handleSubscribe = async () => {
    if (!requireLogin() || !currentVideo?.userId?._id) return;
    try { const result = await API.post(`/auth/subscribe/${currentVideo.userId._id}`); setIsSubscribed(result.data.isSubscribed); }
    catch { setNotice("Could not update subscription. Please try again."); }
  };
  const handleComment = async (event) => {
    event.preventDefault();
    if (!requireLogin() || !commentText.trim()) return;
    try { await dispatch(postComment({ id, text: commentText })).unwrap(); setCommentText(""); }
    catch { setNotice("Your comment could not be posted. Please try again."); }
  };
  const saveComment = async (commentId) => {
    if (!editingText.trim()) return;
    try { const result = await API.put(`/videos/${id}/comment/${commentId}`, { text: editingText }); dispatch(fetchSingleVideo(id)); setEditingId(null); setEditingText(""); setNotice(result.data.message || "Comment updated."); }
    catch (error) { setNotice(error.response?.data?.message || "Could not update comment."); }
  };
  const handleCreatePlaylist = async (event) => {
    event.preventDefault();
    if (!newPlaylistName.trim()) return;
    try { await dispatch(createPlaylist({ name: newPlaylistName, videoId: id })).unwrap(); setNewPlaylistName(""); setNotice("Playlist created and video saved."); }
    catch { setNotice("Could not create playlist."); }
  };
  const handleAddToPlaylist = async (playlistId) => {
    try { await API.post("/videos/playlist/toggle-video", { playlistId, videoId: id }); dispatch(fetchPlaylists()); }
    catch { setNotice("Could not update playlist."); }
  };

  if (currentVideo?._id !== id) return <main className="content-page"><div className="empty-state"><span className="loading-spinner" /><p>Getting the video ready…</p></div></main>;
  const creator = currentVideo.userId?.username || "Community creator";
  return (
    <main className="watch-page">
      <div className="watch-main">
        <video className="watch-player" src={currentVideo.videoLink} poster={currentVideo.imageLink} controls playsInline preload="metadata">Your browser does not support video playback.</video>
        <h1 className="watch-title">{currentVideo.title}</h1>
        <div className="watch-toolbar"><div className="channel-row"><span className="channel-avatar">{creator.charAt(0).toUpperCase()}</span><div className="channel-info"><strong>{creator}</strong><small>{Number(currentVideo.userId?.subscribers?.length || 0).toLocaleString()} subscribers</small></div><button onClick={handleSubscribe} className={`subscribe-button ${isSubscribed ? "subscribed" : ""}`}>{isSubscribed ? "Subscribed" : "Subscribe"}</button></div><div className="watch-actions"><button onClick={handleLike} className={`watch-action ${isLiked ? "liked" : ""}`}><span>{isLiked ? "♥" : "♡"}</span> {likesCount.toLocaleString()}</button><button onClick={() => requireLogin() && setPlaylistOpen(!playlistOpen)} className="watch-action"><span>＋</span> Save</button></div></div>
        <div className="video-description"><span>{Number(currentVideo.views || 0).toLocaleString()} views</span><span> · </span>{currentVideo.desc || "Take a moment, settle in, and enjoy this video from the community."}</div>
        {playlistOpen && <section className="playlist-popover"><h3>Save to a playlist</h3>{playlists.map((playlist) => <button key={playlist._id} onClick={() => handleAddToPlaylist(playlist._id)}>{playlist.videos?.some((video) => (video._id || video) === id) ? "✓" : "+"}　{playlist.name}</button>)}<form onSubmit={handleCreatePlaylist}><input value={newPlaylistName} onChange={(e) => setNewPlaylistName(e.target.value)} placeholder="New playlist name" /><button type="submit" className="primary-button">Create</button></form></section>}
        <section className="comments-section"><div className="comments-heading"><h2>Conversation</h2><span>{comments.length} {comments.length === 1 ? "comment" : "comments"}</span></div><form className="comment-form" onSubmit={handleComment}><span className="comment-avatar">{user?.username?.charAt(0)?.toUpperCase() || "Y"}</span><div className="comment-compose"><textarea rows="2" value={commentText} onChange={(e) => setCommentText(e.target.value)} onFocus={() => { if (!user) navigate("/login"); }} placeholder={user ? "Add a thoughtful comment…" : "Log in to join the conversation"} /><div className="comment-submit-row"><span>{user ? "Be kind. Keep it thoughtful." : "Comments are for members."}</span><button disabled={!commentText.trim()} className="primary-button">Comment</button></div></div></form>
          <div className="comment-list">{comments.map((comment) => { const ownerId = comment.userId?._id || comment.userId; const isOwner = user && ownerId === (user._id || user.id); return <article className="comment-item" key={comment._id}><span className="comment-avatar">{comment.userId?.username?.charAt(0)?.toUpperCase() || "U"}</span><div className="comment-body"><div className="comment-author">{comment.userId?.username || "Member"}<span>Community member</span></div>{editingId === comment._id ? <><textarea className="edit-comment-input" value={editingText} onChange={(e) => setEditingText(e.target.value)} /><div className="edit-actions"><button onClick={() => { setEditingId(null); setEditingText(""); }}>Cancel</button><button className="primary-button" onClick={() => saveComment(comment._id)}>Save edit</button></div></> : <p>{comment.text}</p>}{isOwner && editingId !== comment._id && <button className="edit-comment" onClick={() => { setEditingId(comment._id); setEditingText(comment.text); }}>Edit comment</button>}</div></article>; })}</div>
        </section>
      </div>
      <aside className="related-column"><div className="related-heading"><div><span className="eyebrow muted-eyebrow">KEEP EXPLORING</span><h2>Up next</h2></div><Link to="/">See all ↗</Link></div>{videos.filter((video) => video._id !== id).slice(0, 8).map((video) => <Link className="related-video" to={`/videos/${video._id}`} key={video._id}><img src={video.imageLink} alt="" /><div><strong>{video.title}</strong><span>{video.userId?.username || "Community creator"}</span><small>{Number(video.views || 0).toLocaleString()} views</small></div></Link>)}</aside>
      {notice && <button className="notice-toast" onClick={() => setNotice("")}>{notice} <span>×</span></button>}
    </main>
  );
};

export default VideoPage;
