(function () {
  var frame = document.getElementById('hero-background-video');
  if (!frame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  var fadeOverlay = document.querySelector('.hero-video-loop-fade');
  var isRestarting = false;
  var fadeTimeout = null;

  function initPlayer() {
    if (!window.YT || !window.YT.Player) return;

    new window.YT.Player(frame, {
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        loop: 1,
        playlist: 'kiJp9k_xFp0',
        playsinline: 1,
        rel: 0,
        start: 7,
        origin: window.location.origin
      },
      events: {
        onReady: function (event) {
          event.target.mute();
          event.target.playVideo();
        },
        onStateChange: function (event) {
          if (event.data === window.YT.PlayerState.ENDED) {
            isRestarting = true;
            if (fadeTimeout) {
              clearTimeout(fadeTimeout);
              fadeTimeout = null;
            }
            if (fadeOverlay) {
              fadeOverlay.classList.add('is-visible');
            }
            event.target.seekTo(7, true);
            event.target.playVideo();
          } else if (event.data === window.YT.PlayerState.PLAYING && isRestarting) {
            isRestarting = false;
            if (fadeOverlay) {
              fadeTimeout = setTimeout(function () {
                fadeOverlay.classList.remove('is-visible');
              }, 700);
            }
          }
        }
      }
    });
  }

  if (window.YT && window.YT.Player) {
    initPlayer();
    return;
  }

  var prevReady = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = function () {
    if (typeof prevReady === 'function') prevReady();
    initPlayer();
  };

  var tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  tag.async = true;
  var firstScript = document.getElementsByTagName('script')[0];
  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(tag, firstScript);
  } else {
    document.head.appendChild(tag);
  }
})();
