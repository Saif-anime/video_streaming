import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { uploadVideo } from "../redux/videoSlice";

const Form = () => {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { uploading } = useSelector((state) => state.video);
  const submit = async (event) => {
    event.preventDefault(); setError("");
    if (!image || !video) { setError("Choose both a thumbnail image and a video file."); return; }
    const formData = new FormData(); formData.append("title", title); formData.append("desc", desc); formData.append("image", image); formData.append("video", video);
    try { await dispatch(uploadVideo(formData)).unwrap(); navigate("/dashboard"); }
    catch (message) { setError(message || "Upload failed. Please try again."); }
  };
  return <form onSubmit={submit} className="upload-panel"><div className="upload-grid"><label className="form-field"><span>Video title</span><input required maxLength="120" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give your video a clear title" /></label><label className="form-field"><span>Thumbnail image</span><div className="file-drop"><input required type="file" accept="image/*" onChange={(event) => setImage(event.target.files?.[0] || null)} />{image && <span className="subtle-text">Selected: {image.name}</span>}</div></label><label className="form-field upload-description"><span>Description</span><textarea rows="5" value={desc} onChange={(event) => setDesc(event.target.value)} placeholder="What should people know before they watch?" /></label><label className="form-field"><span>Video file</span><div className="file-drop"><input required type="file" accept="video/*" onChange={(event) => setVideo(event.target.files?.[0] || null)} />{video && <span className="subtle-text">Selected: {video.name}</span>}</div><small className="subtle-text">MP4, WebM and other browser-compatible formats work best.</small></label></div>{error && <p className="auth-error">{error}</p>}<div className="upload-actions"><button disabled={uploading} className="primary-button">{uploading ? "Uploading your video…" : "Publish video　↗"}</button><span className="subtle-text">Your video will be visible to everyone.</span></div></form>;
};
export default Form;
