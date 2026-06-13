import { H as Hls } from './hls.js';

function setStatus(statusElement, message) {
  if (statusElement) {
    statusElement.textContent = message;
  }
}

function initializePlayer() {
  const video = document.getElementById('movie-player');
  if (!video) {
    return;
  }

  const playerBox = video.closest('[data-player-box]');
  const statusElement = document.querySelector('[data-player-status]');
  const playButton = document.querySelector('[data-big-play]');
  const source = video.getAttribute('data-src');

  if (!source) {
    setStatus(statusElement, '当前影片暂未绑定播放源。');
    return;
  }

  if (Hls.isSupported()) {
    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: true
    });

    hls.loadSource(source);
    hls.attachMedia(video);

    hls.on(Hls.Events.MANIFEST_PARSED, function () {
      setStatus(statusElement, '播放源已就绪，点击播放。');
    });

    hls.on(Hls.Events.ERROR, function (_event, data) {
      if (!data || !data.fatal) {
        return;
      }

      if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
        setStatus(statusElement, '网络波动，正在重连播放源。');
        hls.startLoad();
        return;
      }

      if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
        setStatus(statusElement, '媒体解码异常，正在恢复。');
        hls.recoverMediaError();
        return;
      }

      setStatus(statusElement, '播放源初始化失败，请刷新页面重试。');
      hls.destroy();
    });
  } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = source;
    setStatus(statusElement, '播放源已就绪，点击播放。');
  } else {
    setStatus(statusElement, '当前浏览器不支持 HLS 播放。');
  }

  function playVideo() {
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {
        setStatus(statusElement, '浏览器需要再次点击后播放。');
      });
    }
  }

  if (playButton) {
    playButton.addEventListener('click', playVideo);
  }

  video.addEventListener('play', function () {
    if (playerBox) {
      playerBox.classList.add('is-playing');
    }
    setStatus(statusElement, '正在播放。');
  });

  video.addEventListener('pause', function () {
    if (playerBox) {
      playerBox.classList.remove('is-playing');
    }
  });

  video.addEventListener('waiting', function () {
    setStatus(statusElement, '正在缓冲。');
  });

  video.addEventListener('error', function () {
    setStatus(statusElement, '播放器发生错误，请检查播放源或网络。');
  });
}

document.addEventListener('DOMContentLoaded', initializePlayer);
