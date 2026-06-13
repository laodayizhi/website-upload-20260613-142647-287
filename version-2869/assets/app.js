(function () {
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function initMobileMenu() {
    var toggle = qs('[data-menu-toggle]');
    var panel = qs('[data-mobile-panel]');
    if (!toggle || !panel) {
      return;
    }

    toggle.addEventListener('click', function () {
      var open = panel.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  function initHeroCarousel() {
    var carousel = qs('[data-hero-carousel]');
    if (!carousel) {
      return;
    }

    var slides = qsa('[data-hero-slide]', carousel);
    var dots = qsa('[data-hero-dot]', carousel);
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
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

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-hero-dot')) || 0);
        start();
      });
    });

    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function initScrollRows() {
    qsa('[data-scroll-row]').forEach(function (row) {
      var section = row.closest('section');
      var left = section ? qs('[data-scroll-left]', section) : null;
      var right = section ? qs('[data-scroll-right]', section) : null;

      if (left) {
        left.addEventListener('click', function () {
          row.scrollBy({ left: -420, behavior: 'smooth' });
        });
      }

      if (right) {
        right.addEventListener('click', function () {
          row.scrollBy({ left: 420, behavior: 'smooth' });
        });
      }
    });
  }

  function initCardFilters() {
    var input = qs('[data-filter-input]');
    var grid = qs('[data-card-grid]');
    if (!input || !grid) {
      return;
    }

    var cards = qsa('[data-movie-card]', grid);
    var count = qs('[data-visible-count]');
    var empty = qs('[data-empty-state]');

    function update() {
      var keyword = normalize(input.value);
      var visible = 0;

      cards.forEach(function (card) {
        var haystack = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-year'),
          card.getAttribute('data-region'),
          card.getAttribute('data-type'),
          card.getAttribute('data-genre'),
          card.getAttribute('data-tags')
        ].join(' '));
        var matched = !keyword || haystack.indexOf(keyword) !== -1;
        card.hidden = !matched;
        if (matched) {
          visible += 1;
        }
      });

      if (count) {
        count.textContent = String(visible);
      }
      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    input.addEventListener('input', update);
    update();
  }

  function initCardSorting() {
    var grid = qs('[data-card-grid]');
    if (!grid) {
      return;
    }

    qsa('[data-sort-card]').forEach(function (button) {
      button.addEventListener('click', function () {
        var mode = button.getAttribute('data-sort-card');
        var cards = qsa('[data-movie-card]', grid);

        cards.sort(function (a, b) {
          if (mode === 'title') {
            return String(a.getAttribute('data-title')).localeCompare(String(b.getAttribute('data-title')), 'zh-CN');
          }
          if (mode === 'region') {
            return String(a.getAttribute('data-region')).localeCompare(String(b.getAttribute('data-region')), 'zh-CN');
          }
          var yearA = Number(a.getAttribute('data-year')) || 0;
          var yearB = Number(b.getAttribute('data-year')) || 0;
          return yearB - yearA;
        });

        cards.forEach(function (card) {
          grid.appendChild(card);
        });

        qsa('[data-sort-card]').forEach(function (item) {
          item.classList.toggle('is-active', item === button);
        });
      });
    });
  }

  function movieCardTemplate(movie) {
    return [
      '<article class="movie-card movie-card--search">',
      '  <a class="poster-link" href="' + movie.url + '" aria-label="观看' + escapeHtml(movie.title) + '">',
      '    <img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
      '    <span class="play-mark">▶</span>',
      '    <span class="quality-mark">HD</span>',
      '  </a>',
      '  <div class="card-body">',
      '    <div class="card-meta"><a href="' + movie.categoryUrl + '">' + escapeHtml(movie.category) + '</a><span>' + escapeHtml(movie.year) + '</span></div>',
      '    <h3><a href="' + movie.url + '">' + escapeHtml(movie.title) + '</a></h3>',
      '    <p>' + escapeHtml(movie.oneLine) + '</p>',
      '    <div class="card-tags"><span>' + escapeHtml(movie.region) + '</span><span>' + escapeHtml(movie.type) + '</span></div>',
      '  </div>',
      '</article>'
    ].join('');
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"]/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
      }[char];
    });
  }

  function initSearchPage() {
    var page = qs('[data-search-page]');
    if (!page || !window.MOVIE_INDEX) {
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var keyword = params.get('q') || '';
    var input = qs('[data-search-input]');
    var title = qs('[data-search-title]');
    var results = qs('[data-search-results]');
    var empty = qs('[data-search-empty]');

    if (input) {
      input.value = keyword;
    }

    var normalizedKeyword = normalize(keyword);
    var matched = normalizedKeyword ? window.MOVIE_INDEX.filter(function (movie) {
      return normalize([
        movie.title,
        movie.year,
        movie.region,
        movie.type,
        movie.genre,
        movie.tags,
        movie.oneLine,
        movie.category
      ].join(' ')).indexOf(normalizedKeyword) !== -1;
    }) : window.MOVIE_INDEX.slice(0, 48);

    if (title) {
      title.textContent = normalizedKeyword ? '“' + keyword + '”的搜索结果（' + matched.length + '）' : '推荐影片';
    }

    if (results) {
      results.innerHTML = matched.slice(0, 120).map(movieCardTemplate).join('');
    }

    if (empty) {
      empty.hidden = matched.length !== 0;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initHeroCarousel();
    initScrollRows();
    initCardFilters();
    initCardSorting();
    initSearchPage();
  });
})();
