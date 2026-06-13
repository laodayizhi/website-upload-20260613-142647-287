(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    ready(function () {
        var menuButton = document.querySelector(".mobile-menu-button");
        var mobileNav = document.querySelector(".mobile-nav");

        if (menuButton && mobileNav) {
            menuButton.addEventListener("click", function () {
                var willOpen = mobileNav.hasAttribute("hidden");
                if (willOpen) {
                    mobileNav.removeAttribute("hidden");
                    menuButton.setAttribute("aria-expanded", "true");
                    menuButton.textContent = "×";
                } else {
                    mobileNav.setAttribute("hidden", "");
                    menuButton.setAttribute("aria-expanded", "false");
                    menuButton.textContent = "☰";
                }
            });
        }

        var hero = document.querySelector("[data-hero]");
        if (hero) {
            var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
            var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
            var next = hero.querySelector(".hero-next");
            var previous = hero.querySelector(".hero-prev");
            var activeIndex = 0;
            var timer = null;

            function setSlide(index) {
                if (!slides.length) {
                    return;
                }
                activeIndex = (index + slides.length) % slides.length;
                slides.forEach(function (slide, slideIndex) {
                    slide.classList.toggle("is-active", slideIndex === activeIndex);
                });
                dots.forEach(function (dot, dotIndex) {
                    dot.classList.toggle("is-active", dotIndex === activeIndex);
                });
            }

            function startTimer() {
                window.clearInterval(timer);
                timer = window.setInterval(function () {
                    setSlide(activeIndex + 1);
                }, 5200);
            }

            dots.forEach(function (dot, dotIndex) {
                dot.addEventListener("click", function () {
                    setSlide(dotIndex);
                    startTimer();
                });
            });

            if (next) {
                next.addEventListener("click", function () {
                    setSlide(activeIndex + 1);
                    startTimer();
                });
            }

            if (previous) {
                previous.addEventListener("click", function () {
                    setSlide(activeIndex - 1);
                    startTimer();
                });
            }

            setSlide(0);
            startTimer();
        }

        var searchPage = document.querySelector(".search-page");
        if (searchPage && window.siteSearchItems) {
            var params = new URLSearchParams(window.location.search);
            var query = (params.get("q") || "").trim();
            var input = searchPage.querySelector(".search-input");
            var title = searchPage.querySelector(".search-title");
            var results = searchPage.querySelector(".search-results");

            if (input) {
                input.value = query;
            }

            function render(items, keyword) {
                if (!results) {
                    return;
                }
                if (title) {
                    title.textContent = keyword ? "搜索结果" : "热门推荐";
                }
                if (!items.length) {
                    results.innerHTML = '<div class="empty-result">没有找到相关影片</div>';
                    return;
                }
                results.innerHTML = items.slice(0, 80).map(function (item) {
                    return [
                        '<article class="movie-card">',
                        '<a class="movie-cover-link" href="' + item.url + '" aria-label="' + escapeHtml(item.title) + '">',
                        '<img src="' + item.cover + '" alt="' + escapeHtml(item.title) + '" loading="lazy">',
                        '<span class="movie-cover-shade"></span>',
                        '<span class="movie-play-mark">▶</span>',
                        '</a>',
                        '<div class="movie-card-body">',
                        '<h3 class="movie-card-title"><a href="' + item.url + '">' + escapeHtml(item.title) + '</a></h3>',
                        '<p class="movie-card-desc">' + escapeHtml(item.summary) + '</p>',
                        '<div class="movie-card-meta"><span>' + escapeHtml(item.category) + '</span><span>' + escapeHtml(item.year) + '</span></div>',
                        '<div class="movie-tags"><span>' + escapeHtml(item.genre) + '</span></div>',
                        '</div>',
                        '</article>'
                    ].join("");
                }).join("");
            }

            function escapeHtml(value) {
                return String(value || "")
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/"/g, "&quot;")
                    .replace(/'/g, "&#039;");
            }

            if (query) {
                var lowered = query.toLowerCase();
                var found = window.siteSearchItems.filter(function (item) {
                    return [item.title, item.category, item.year, item.genre, item.summary].join(" ").toLowerCase().indexOf(lowered) !== -1;
                });
                render(found, query);
            }
        }
    });
})();
