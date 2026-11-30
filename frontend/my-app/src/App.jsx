import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllVideos } from "./redux/videoSlice";
import Card from "./component/Card";

const categories = ["All videos", "Music", "Gaming", "Podcasts", "Travel", "Learning"];

const App = () => {
  const dispatch = useDispatch();
  const { videos, loading } = useSelector((state) => state.video);
  const [activeCategory, setActiveCategory] = useState("All videos");
  const [query, setQuery] = useState("");

  useEffect(() => { dispatch(fetchAllVideos()); }, [dispatch]);

  const filteredVideos = useMemo(() => videos.filter((video) => {
    const text = `${video.title} ${video.desc || ""} ${video.userId?.username || ""}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase());
    const matchesCategory = activeCategory === "All videos" || text.includes(activeCategory.toLowerCase());
    return matchesQuery && matchesCategory;
  }), [videos, query, activeCategory]);

  return (
    <main className="home-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="eyebrow"><span className="live-dot" /> YOUR NEXT FAVORITE VIDEO</span>
          <h1>Stories worth<br /><span>staying for.</span></h1>
          <p>Discover fresh perspectives, brilliant ideas, and the people behind them.</p>
        </div>
        <div className="banner-art" aria-hidden="true"><span className="art-orbit orbit-one" /><span className="art-orbit orbit-two" /><span className="art-play">▶</span><span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✦</span></div>
      </section>

      <section className="library-section">
        <div className="section-heading">
          <div><span className="eyebrow muted-eyebrow">THE COMMUNITY CHANNEL</span><h2>Explore videos</h2><p>Good things are playing right now.</p></div>
          <label className="search-box"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search videos or creators" aria-label="Search videos" /></label>
        </div>
        <div className="category-row" aria-label="Video categories">{categories.map((category) => <button key={category} onClick={() => setActiveCategory(category)} className={`category-chip ${activeCategory === category ? "selected" : ""}`}>{category}</button>)}</div>
        {loading ? <div className="empty-state"><span className="loading-spinner" /><p>Finding something good to watch…</p></div> : filteredVideos.length === 0 ? <div className="empty-state"><span className="empty-icon">◌</span><h3>{query ? "No matches just yet" : "The first frame is yours"}</h3><p>{query ? "Try a different title or creator." : "Videos from the community will show up here. Come back soon."}</p></div> : <div className="video-grid">{filteredVideos.map((video, index) => <Card key={video._id} video={video} index={index} />)}</div>}
      </section>
    </main>
  );
};

export default App;
