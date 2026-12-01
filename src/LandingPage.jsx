import React, { useEffect, useState } from "react";
import { ArrowRight, Building2, ChevronLeft, ChevronRight, LogIn, MapPin, UserPlus } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const imageGroups = [
  { id: "slides", title: "A place to feel at home", description: "Explore our property." },
  { id: "content", title: "Thoughtfully made for living", description: "Discover what makes La Grâce special." },
  { id: "logo", title: "Our property", description: "The La Grâce Apartments identity." },
];

function LandingPage({ user, notice, onNavigate, onSignOut }) {
  const [images, setImages] = useState({ slides: [], content: [], logo: [] });
  const [videos, setVideos] = useState({ slides: [], content: [] });
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const loadErrors = [];
    async function loadCategory(resource, id) {
      try {
        const response = await fetch(`${API_URL}/${resource}/${id}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Could not load property ${resource}.`);
        return data;
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          console.error(`Could not load ${id} ${resource}:`, loadError);
          loadErrors.push(`${id} ${resource}`);
        }
        return [];
      }
    }

    Promise.all([
      Promise.all(imageGroups.map(async ({ id }) => [id, await loadCategory("images", id)])),
      Promise.all(["slides", "content"].map(async (id) => [id, await loadCategory("videos", id)])),
    ])
      .then(([imageGroupsResult, videoGroupsResult]) => {
        if (controller.signal.aborted) return;
        setImages(Object.fromEntries(imageGroupsResult));
        setVideos(Object.fromEntries(videoGroupsResult));
        setError(loadErrors.length ? `Could not load some property media: ${loadErrors.join(", ")}.` : "");
      })
      .catch((loadError) => {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Could not load property media.");
        }
      });
    return () => controller.abort();
  }, []);

  const heroItems = [
    ...images.slides.map((image) => ({
      id: image.photo_id,
      name: image.photo_name,
      description: image.description,
      type: "image",
    })),
    ...videos.slides.map((video) => ({
      id: video.video_id,
      name: video.video_name,
      description: video.description,
      type: "video",
    })),
  ];
  const hasHeroVideos = videos.slides.length > 0;

  useEffect(() => {
    if (heroItems.length < 2 || hasHeroVideos) return undefined;
    const intervalId = window.setInterval(() => {
      setActiveSlideIndex((currentIndex) => (currentIndex + 1) % heroItems.length);
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [heroItems.length, hasHeroVideos]);

  const logo = images.logo[0];
  const activeSlide = heroItems[activeSlideIndex];

  function showPreviousSlide() {
    if (!heroItems.length) return;
    setActiveSlideIndex((currentIndex) =>
      (currentIndex - 1 + heroItems.length) % heroItems.length,
    );
  }

  function showNextSlide() {
    if (!heroItems.length) return;
    setActiveSlideIndex((currentIndex) => (currentIndex + 1) % heroItems.length);
  }

  return (
    <div className="landing-page">
      <header className="site-header">
        <a className="site-brand" href="/" onClick={(event) => { event.preventDefault(); onNavigate("/"); }}>
          <span className="site-brand-mark">
            {logo ? (
              <img src={`${API_URL}/images/logo/${logo.photo_id}/file`} alt="" />
            ) : <Building2 size={21} />}
          </span>
          <span className="site-brand-copy"><strong>La Grâce</strong><small>APARTMENTS</small></span>
        </a>
        <nav className="site-nav" aria-label="Main navigation">
          <a className="site-nav-active" href="#welcome">Home</a>
          <a href="#property">The property</a>
          <a href="#gallery">Photos</a>
          <a href="#videos">Videos</a>
          {user ? (
            <>
              {user.role === "owner" && (
                <button className="site-nav-primary" onClick={() => onNavigate("/dashboard")}>Dashboard <ArrowRight size={15} /></button>
              )}
              <button className="site-nav-link site-nav-account" onClick={onSignOut}>Sign out</button>
            </>
          ) : (
            <>
              <button className="site-nav-link" onClick={() => onNavigate("/login")}><LogIn size={15} /> Log in</button>
              <button className="site-nav-primary" onClick={() => onNavigate("/signup")}><UserPlus size={15} /> Join us</button>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="landing-hero" id="welcome" aria-label="Welcome to La Grâce Apartments">
          <div className="landing-hero-copy">
            <span className="landing-eyebrow"><span /> Welcome to La Grâce</span>
            <h1>Find your place<br />to feel at <em>home.</em></h1>
            <p>Thoughtful apartments, welcoming spaces, and attentive living in a community made for every day.</p>
            {user?.role === "resident" ? (
              <p className="landing-notice">Signed in as {user.full_name}. Owner dashboard access is restricted.</p>
            ) : notice ? <p className="landing-notice">{notice}</p> : null}
            <div className="landing-hero-actions">
              <button className="landing-cta" onClick={() => onNavigate(user?.role === "owner" ? "/dashboard" : "/signup")}>
                {user?.role === "owner" ? "Open dashboard" : "Become a resident"} <ArrowRight size={16} />
              </button>
              <a className="landing-gallery-link" href="#gallery">Explore the property <ArrowRight size={15} /></a>
            </div>
            <div className="landing-location"><MapPin size={14} /><span>La Grâce Apartments</span></div>
          </div>

          <div className="landing-hero-visual" role="group" aria-roledescription="carousel" aria-label="Property media carousel">
            {heroItems.length ? (
              <>
                {heroItems.map((item, index) => (
                  <div
                    className={`landing-slide${index === activeSlideIndex ? " is-active" : ""}`}
                    key={`${item.type}-${item.id}`}
                    aria-hidden={index !== activeSlideIndex}
                  >
                    {item.type === "video" ? (
                      <video
                        className="landing-slide-photo"
                        src={`${API_URL}/videos/slides/${item.id}/file`}
                        aria-label={item.description || item.name}
                        controls
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <img
                        className="landing-slide-photo"
                        src={`${API_URL}/images/slides/${item.id}/file`}
                        alt={item.description || item.name}
                      />
                    )}
                  </div>
                ))}
                {activeSlide && (
                  <div className="landing-image-caption">
                    <span>{activeSlide.type === "video" ? "Featured video" : "Featured space"}</span>
                    <strong>{activeSlide.description || activeSlide.name}</strong>
                  </div>
                )}
                {heroItems.length > 1 && (
                  <div className="landing-slide-controls" aria-label="Choose a property photo">
                    <button type="button" aria-label="Previous property photo" onClick={showPreviousSlide}><ChevronLeft size={17} /></button>
                    <span>{String(activeSlideIndex + 1).padStart(2, "0")} / {String(heroItems.length).padStart(2, "0")}</span>
                    <button type="button" aria-label="Next property photo" onClick={showNextSlide}><ChevronRight size={17} /></button>
                  </div>
                )}
              </>
            ) : (
              <div className="landing-image-placeholder">
                <Building2 size={54} />
                <span>Welcome to La Grâce</span>
              </div>
            )}
          </div>
        </section>

        {error && <div className="alert landing-alert" role="alert">{error}</div>}

        <section className="landing-property" id="property">
          <div className="landing-property-heading">
            <div>
              <span className="landing-section-eyebrow">A considered way to live</span>
              <h2>Comfort, community,<br />and care in every detail.</h2>
            </div>
            <p>La Grâce brings warm interiors and a dependable residential experience together in one welcoming place.</p>
          </div>
          <div className="landing-feature-grid">
            <article><span>01</span><h3>Comfortable spaces</h3><p>Thoughtfully arranged homes designed for everyday living.</p></article>
            <article><span>02</span><h3>Attentive management</h3><p>A clear, responsive experience for residents and guests.</p></article>
            <article><span>03</span><h3>A place to belong</h3><p>A calm community atmosphere that feels welcoming from the start.</p></article>
          </div>
        </section>

        <section className="landing-gallery" id="gallery">
          <div className="landing-section-heading">
            <div>
              <span className="landing-section-eyebrow">Inside La Grâce</span>
              <h2>Property photos.</h2>
            </div>
            <p>Browse photos of the apartments and shared spaces.</p>
          </div>
          {imageGroups.filter((group) => group.id === "content").map((group) => (
            <div className="landing-image-group" key={group.id}>
              <div className="landing-group-title">
                <h3>{group.title}</h3>
                <span>{String(images.content.length).padStart(2, "0")} {images.content.length === 1 ? "photo" : "photos"}</span>
              </div>
              {images.content.length ? (
                <div className="landing-image-grid">
                  {images[group.id].map((image) => (
                    <figure key={image.photo_id}>
                      <img
                        src={`${API_URL}/images/${group.id}/${image.photo_id}/file`}
                        alt={image.description || image.photo_name}
                        loading="lazy"
                      />
                      <figcaption>
                        <strong>{image.photo_name}</strong>
                        {image.description && <span>{image.description}</span>}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <div className="landing-empty">Photos for this section will appear here.</div>
              )}
            </div>
          ))}
        </section>

        <section className="landing-gallery landing-video-gallery" id="videos">
          <div className="landing-section-heading">
            <div>
              <span className="landing-section-eyebrow">Take a closer look</span>
              <h2>Property videos.</h2>
            </div>
            <p>Watch videos featuring La Grâce and its living spaces.</p>
          </div>
          <div className="landing-image-group">
            <div className="landing-group-title">
              <h3>Thoughtfully made for living</h3>
              <span>{String(videos.content.length).padStart(2, "0")} {videos.content.length === 1 ? "video" : "videos"}</span>
            </div>
            {videos.content.length ? (
              <div className="landing-image-grid">
                {videos.content.map((video) => (
                  <figure key={video.video_id}>
                    <video
                      src={`${API_URL}/videos/content/${video.video_id}/file`}
                      aria-label={video.description || video.video_name}
                      controls
                      playsInline
                      preload="metadata"
                    />
                    <figcaption>
                      <strong>{video.video_name}</strong>
                      {video.description && <span>{video.description}</span>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <div className="landing-empty">Videos for this section will appear here.</div>
            )}
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <span>© {new Date().getFullYear()} La Grâce Apartments</span>
        <span>Made for a better place to call home <b>♥</b></span>
      </footer>
    </div>
  );
}

export default LandingPage;
