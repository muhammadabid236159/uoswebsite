(() => {
  const frame = document.getElementById('hero-background-video');
  if (!frame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const loopFade = document.querySelector('.hero-video-loop-fade');
  let isRestarting = false;
  let playerCreated = false;

  const initializePlayer = () => {
    if (playerCreated || !window.YT?.Player) return;
    playerCreated = true;
    new window.YT.Player(frame, {
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        playsinline: 1,
        rel: 0,
        start: 17,
        origin: window.location.origin
      },
      events: {
        onReady: (event) => {
          event.target.mute();
          if (typeof event.target.getCurrentTime === 'function' && event.target.getCurrentTime() < 17) {
            event.target.seekTo(17, true);
          }
          event.target.playVideo();
        },
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.ENDED) {
            isRestarting = true;
            loopFade?.classList.add('is-visible');
            event.target.seekTo(17, true);
            event.target.playVideo();
          } else if (event.data === window.YT.PlayerState.PLAYING && isRestarting) {
            isRestarting = false;
            window.setTimeout(() => loopFade?.classList.remove('is-visible'), 700);
          }
        }
      }
    });
  };

  window.onYouTubeIframeAPIReady = initializePlayer;
  const api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api';
  api.async = true;
  api.addEventListener('load', initializePlayer, { once: true });
  document.head.appendChild(api);
})();
