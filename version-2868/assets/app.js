(function () {
  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function initMobileMenu() {
    var button = document.querySelector('[data-menu-button]');
    var panel = document.querySelector('[data-mobile-panel]');
    if (!button || !panel) {
      return;
    }
    button.addEventListener('click', function () {
      panel.classList.toggle('is-open');
    });
  }

  function initImages() {
    all('.cover-image').forEach(function (image) {
      image.addEventListener('error', function () {
        image.classList.add('is-hidden');
      }, { once: true });
    });
  }

  function initHero() {
    var hero = document.querySelector('[data-hero]');
    if (!hero) {
      return;
    }
    var slides = all('[data-hero-slide]', hero);
    var dots = all('[data-hero-dot]', hero);
    var nextButton = hero.querySelector('[data-hero-next]');
    var prevButton = hero.querySelector('[data-hero-prev]');
    var current = 0;
    var timer = null;

    function show(index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        show(index);
        start();
      });
    });

    if (nextButton) {
      nextButton.addEventListener('click', function () {
        show(current + 1);
        start();
      });
    }

    if (prevButton) {
      prevButton.addEventListener('click', function () {
        show(current - 1);
        start();
      });
    }

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function initRails() {
    all('.rail-shell').forEach(function (shell) {
      var rail = shell.querySelector('[data-rail]');
      var left = shell.querySelector('[data-rail-left]');
      var right = shell.querySelector('[data-rail-right]');
      if (!rail) {
        return;
      }
      function scrollByCard(direction) {
        var amount = Math.max(260, Math.floor(rail.clientWidth * 0.72));
        rail.scrollBy({ left: direction * amount, behavior: 'smooth' });
      }
      if (left) {
        left.addEventListener('click', function () {
          scrollByCard(-1);
        });
      }
      if (right) {
        right.addEventListener('click', function () {
          scrollByCard(1);
        });
      }
    });
  }

  function getSearchText(card) {
    return [
      card.getAttribute('data-title') || '',
      card.getAttribute('data-region') || '',
      card.getAttribute('data-type') || '',
      card.getAttribute('data-year') || '',
      card.getAttribute('data-genre') || '',
      card.getAttribute('data-tags') || '',
      card.getAttribute('data-category') || ''
    ].join(' ').toLowerCase();
  }

  function initListFilters() {
    all('[data-list-filter]').forEach(function (form) {
      var input = form.querySelector('[data-list-filter-input]');
      var list = document.querySelector('[data-filter-list]');
      var empty = document.querySelector('[data-empty-state]');
      if (!input || !list) {
        return;
      }
      var cards = all('.search-card', list);
      function applyFilter() {
        var query = input.value.trim().toLowerCase();
        var visible = 0;
        cards.forEach(function (card) {
          var matched = !query || getSearchText(card).indexOf(query) !== -1;
          card.classList.toggle('is-hidden', !matched);
          if (matched) {
            visible += 1;
          }
        });
        if (empty) {
          empty.classList.toggle('is-visible', visible === 0);
        }
      }
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        applyFilter();
      });
      input.addEventListener('input', applyFilter);
      applyFilter();
    });
  }

  function initSearchPage() {
    var page = document.querySelector('[data-search-page]');
    if (!page) {
      return;
    }
    var form = page.querySelector('[data-search-tools]');
    var input = page.querySelector('[data-search-input]');
    var category = page.querySelector('[data-category-select]');
    var year = page.querySelector('[data-year-select]');
    var results = page.querySelector('[data-search-results]');
    var empty = page.querySelector('[data-empty-state]');
    if (!form || !input || !results) {
      return;
    }
    var cards = all('.search-card', results);
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get('q') || '';
    if (initialQuery) {
      input.value = initialQuery;
    }

    function applyFilter() {
      var query = input.value.trim().toLowerCase();
      var cat = category ? category.value : '';
      var yr = year ? year.value : '';
      var visible = 0;
      cards.forEach(function (card) {
        var text = getSearchText(card);
        var matchedQuery = !query || text.indexOf(query) !== -1;
        var matchedCategory = !cat || card.getAttribute('data-category') === cat;
        var matchedYear = !yr || card.getAttribute('data-year') === yr;
        var matched = matchedQuery && matchedCategory && matchedYear;
        card.classList.toggle('is-hidden', !matched);
        if (matched) {
          visible += 1;
        }
      });
      if (empty) {
        empty.classList.toggle('is-visible', visible === 0);
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      applyFilter();
      var value = input.value.trim();
      var next = new URL(window.location.href);
      if (value) {
        next.searchParams.set('q', value);
      } else {
        next.searchParams.delete('q');
      }
      window.history.replaceState({}, '', next.toString());
    });
    input.addEventListener('input', applyFilter);
    if (category) {
      category.addEventListener('change', applyFilter);
    }
    if (year) {
      year.addEventListener('change', applyFilter);
    }
    applyFilter();
  }

  function initPlayers() {
    all('[data-player]').forEach(function (player) {
      var video = player.querySelector('video');
      var button = player.querySelector('[data-play-button]');
      var cover = player.querySelector('[data-player-cover]');
      var source = player.getAttribute('data-video-src');
      var ready = false;
      var hlsInstance = null;

      if (!video || !source) {
        return;
      }

      function attachSource() {
        if (ready) {
          return;
        }
        ready = true;
        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({ enableWorker: true, lowLatencyMode: true });
          hlsInstance.loadSource(source);
          hlsInstance.attachMedia(video);
          hlsInstance.on(window.Hls.Events.ERROR, function (event, data) {
            if (!data || !data.fatal) {
              return;
            }
            if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
              hlsInstance.startLoad();
            } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
              hlsInstance.recoverMediaError();
            } else {
              hlsInstance.destroy();
              hlsInstance = null;
              video.src = source;
            }
          });
        } else {
          video.src = source;
        }
        video.controls = true;
      }

      function playVideo() {
        attachSource();
        var promise = video.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(function () {});
        }
      }

      if (button) {
        button.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          playVideo();
        });
      }

      if (cover) {
        cover.addEventListener('click', function () {
          playVideo();
        });
      }

      video.addEventListener('click', function () {
        if (video.paused) {
          playVideo();
        } else {
          video.pause();
        }
      });

      video.addEventListener('play', function () {
        player.classList.add('is-playing');
      });

      video.addEventListener('pause', function () {
        player.classList.remove('is-playing');
      });

      window.addEventListener('beforeunload', function () {
        if (hlsInstance) {
          hlsInstance.destroy();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initImages();
    initHero();
    initRails();
    initListFilters();
    initSearchPage();
    initPlayers();
  });
})();
