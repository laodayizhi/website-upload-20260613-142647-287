(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function initMenu() {
        var button = document.querySelector("[data-menu-button]");
        var menu = document.querySelector("[data-mobile-menu]");
        if (!button || !menu) {
            return;
        }
        button.addEventListener("click", function () {
            menu.classList.toggle("is-open");
            button.textContent = menu.classList.contains("is-open") ? "×" : "☰";
        });
    }

    function initHero() {
        var hero = document.querySelector("[data-hero]");
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
        var progress = hero.querySelector("[data-hero-progress]");
        var next = hero.querySelector("[data-hero-next]");
        var prev = hero.querySelector("[data-hero-prev]");
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === index);
            });
            if (progress) {
                progress.style.width = ((index + 1) / slides.length * 100) + "%";
            }
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5000);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener("click", function () {
                show(dotIndex);
                start();
            });
        });
        if (next) {
            next.addEventListener("click", function () {
                show(index + 1);
                start();
            });
        }
        if (prev) {
            prev.addEventListener("click", function () {
                show(index - 1);
                start();
            });
        }
        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function initSortGrid() {
        var buttonsWrap = document.querySelector("[data-sort-buttons]");
        var grid = document.querySelector("[data-sort-grid]");
        if (!buttonsWrap || !grid) {
            return;
        }
        var original = Array.prototype.slice.call(grid.children);
        buttonsWrap.addEventListener("click", function (event) {
            var button = event.target.closest("[data-sort]");
            if (!button) {
                return;
            }
            Array.prototype.forEach.call(buttonsWrap.querySelectorAll("button"), function (item) {
                item.classList.toggle("is-active", item === button);
            });
            var items = original.slice();
            var mode = button.getAttribute("data-sort");
            if (mode === "hot") {
                items.sort(function (a, b) {
                    return b.textContent.length - a.textContent.length;
                });
            } else if (mode === "random") {
                items.sort(function () {
                    return Math.random() - 0.5;
                });
            } else {
                items = original.slice();
            }
            items.forEach(function (item) {
                grid.appendChild(item);
            });
        });
    }

    function normalize(value) {
        return (value || "").toString().trim().toLowerCase();
    }

    function initFilters() {
        var panel = document.querySelector("[data-filter-panel]");
        var grid = document.querySelector(".filter-grid");
        if (!panel || !grid) {
            return;
        }
        var search = panel.querySelector(".filter-search");
        var region = panel.querySelector(".filter-region");
        var type = panel.querySelector(".filter-type");
        var year = panel.querySelector(".filter-year");
        var cards = Array.prototype.slice.call(grid.querySelectorAll(".filter-card"));
        var empty = document.querySelector("[data-empty-state]");
        var params = new URLSearchParams(window.location.search);
        var query = params.get("q");
        if (query && search) {
            search.value = query;
        }

        function apply() {
            var q = normalize(search && search.value);
            var r = normalize(region && region.value);
            var t = normalize(type && type.value);
            var y = normalize(year && year.value);
            var visible = 0;
            cards.forEach(function (card) {
                var match = true;
                var text = normalize(card.getAttribute("data-search"));
                if (q && text.indexOf(q) === -1) {
                    match = false;
                }
                if (r && normalize(card.getAttribute("data-region")) !== r) {
                    match = false;
                }
                if (t && normalize(card.getAttribute("data-type")) !== t) {
                    match = false;
                }
                if (y && normalize(card.getAttribute("data-year")) !== y) {
                    match = false;
                }
                card.classList.toggle("is-hidden", !match);
                if (match) {
                    visible += 1;
                }
            });
            if (empty) {
                empty.classList.toggle("is-visible", visible === 0);
            }
        }

        [search, region, type, year].forEach(function (control) {
            if (control) {
                control.addEventListener("input", apply);
                control.addEventListener("change", apply);
            }
        });
        apply();
    }

    function initPlayers() {
        var players = Array.prototype.slice.call(document.querySelectorAll(".js-player"));
        players.forEach(function (player) {
            var video = player.querySelector("video");
            var overlay = player.querySelector(".video-overlay");
            var source = player.getAttribute("data-src");
            var started = false;
            var hls = null;
            if (!video || !source) {
                return;
            }

            function playVideo() {
                var playPromise = video.play();
                if (playPromise && typeof playPromise.catch === "function") {
                    playPromise.catch(function () {
                        if (overlay) {
                            overlay.classList.remove("is-loading");
                        }
                    });
                }
            }

            function load() {
                if (started) {
                    playVideo();
                    return;
                }
                started = true;
                player.classList.add("is-ready");
                if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true,
                        backBufferLength: 90
                    });
                    hls.loadSource(source);
                    hls.attachMedia(video);
                    hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                        playVideo();
                    });
                    hls.on(window.Hls.Events.ERROR, function (event, data) {
                        if (data && data.fatal) {
                            hls.destroy();
                            video.src = source;
                            playVideo();
                        }
                    });
                } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
                    video.src = source;
                    video.addEventListener("loadedmetadata", playVideo, { once: true });
                    video.load();
                } else {
                    video.src = source;
                    video.load();
                    playVideo();
                }
            }

            if (overlay) {
                overlay.addEventListener("click", function (event) {
                    event.preventDefault();
                    load();
                });
            }
            video.addEventListener("click", function () {
                if (!started) {
                    load();
                }
            });
            window.addEventListener("beforeunload", function () {
                if (hls) {
                    hls.destroy();
                }
            });
        });
    }

    ready(function () {
        initMenu();
        initHero();
        initSortGrid();
        initFilters();
        initPlayers();
    });
})();
