const HERO_VIDEOS = [
  "https://player.vimeo.com/external/498877543.sd.mp4?s=d001407da5a7f920256e4c764e5e8e390c5921fc&profile_id=164&oauth2_token_id=57447761",
  "https://player.vimeo.com/external/517724183.sd.mp4?s=81283626e2a22513eaebcf61c83c3c7db1a1f5a5&profile_id=164&oauth2_token_id=57447761",
  "https://player.vimeo.com/external/498876404.sd.mp4?s=45df4f8db35b2e9cc4502d99d3e8a4a35cf97fb3&profile_id=164&oauth2_token_id=57447761",
];

export function Hero() {
  return (
    <header className="hero">
      {HERO_VIDEOS.map((src) => (
        <div key={src} className="hero-panel">
          <video className="hero-video" autoPlay loop muted playsInline>
            <source src={src} type="video/mp4" />
          </video>
        </div>
      ))}
    </header>
  );
}
