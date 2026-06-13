(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    ready(function () {
        var video = document.querySelector(".js-player");
        var button = document.querySelector(".js-play-button");
        var mediaUrl = window.siteVideoUrl;
        var hlsInstance = null;
        var started = false;

        function playVideo() {
            if (!video || !mediaUrl) {
                return;
            }

            if (button) {
                button.classList.add("is-hidden");
            }

            video.controls = true;

            if (!started) {
                started = true;

                if (video.canPlayType("application/vnd.apple.mpegurl")) {
                    video.src = mediaUrl;
                    video.play().catch(function () {});
                    return;
                }

                if (window.Hls && window.Hls.isSupported()) {
                    hlsInstance = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true
                    });
                    hlsInstance.attachMedia(video);
                    hlsInstance.on(window.Hls.Events.MEDIA_ATTACHED, function () {
                        hlsInstance.loadSource(mediaUrl);
                        video.play().catch(function () {});
                    });
                    hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
                        video.play().catch(function () {});
                    });
                    return;
                }

                video.src = mediaUrl;
            }

            video.play().catch(function () {});
        }

        if (button) {
            button.addEventListener("click", playVideo);
        }

        if (video) {
            video.addEventListener("click", function () {
                if (video.paused) {
                    playVideo();
                }
            });
        }

        window.addEventListener("pagehide", function () {
            if (hlsInstance) {
                hlsInstance.destroy();
                hlsInstance = null;
            }
        });
    });
})();
