/* ==========================================================================
   REKHTA LEARNING — MAIN APPLICATION CONTROLLER
   ========================================================================== */

(function (global) {
  const { allCourses, blogPosts, poets, mainPoetry, bookPages, urduLetters, wotdList, testimonials, heritageBooks } = global.RekhtaData;

  /* ------------------------------------------------------------------------
     Persisted State
     ------------------------------------------------------------------------ */
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('rekhta_' + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem('rekhta_' + key, JSON.stringify(val));
      } catch (_) {}
    }
  };

  const state = {
    theme: store.get('theme', 'light'),
    scriptMode: store.get('scriptMode', 'dual'), // 'dual' | 'tamil' | 'urdu'
    bookIndex: 0,
    bookOpen: false,
    xp: store.get('xp', 1250),
    enrolled: store.get('enrolled', [1]),
    wishlist: store.get('wishlist', [2, 5]),
    likedPosts: store.get('likedPosts', []),
    studentName: store.get('studentName', 'Saqib Ahmad Bhat'),
    wotdIndex: 0,
    quizStep: 0,
    quizScores: { Ghalib: 0, Iqbal: 0, Faiz: 0 },
    mushairaTimer: null
  };

  /* ------------------------------------------------------------------------
     Toast Notification System (Zero alert() popups)
     ------------------------------------------------------------------------ */
  function toast(message, type = 'info') {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const item = document.createElement('div');
    item.className = `toast toast-${type}`;
    const icon = type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-feather-alt';
    item.innerHTML = `<i class="fas ${icon}" style="color: var(--gold-dark); font-size: 1.05rem;"></i><span>${message}</span>`;
    stack.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateX(20px)';
      item.style.transition = '0.25s ease';
      setTimeout(() => item.remove(), 260);
    }, 3400);
  }

  function addXP(amount, reason) {
    state.xp += amount;
    store.set('xp', state.xp);
    const xpEl = document.getElementById('dashboardXP');
    if (xpEl) xpEl.innerHTML = `${state.xp.toLocaleString()} <i class="fas fa-star" style="color: var(--gold);"></i>`;
    if (reason) toast(`+${amount} XP — ${reason}`, 'success');
  }

  /* ------------------------------------------------------------------------
     Navigation & Mobile Menu
     ------------------------------------------------------------------------ */
  function navigateTo(pageName) {
    const target = document.getElementById(`${pageName}-page`);
    if (!target) return;
    global.RekhtaAudio.playSFX('click');
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active-page'));
    target.classList.add('active-page');

    document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
      a.classList.toggle('active', a.dataset.page === pageName);
    });

    if (pageName === 'dashboard') renderDashboard();
    if (pageName === 'home') {
      setTimeout(() => global.RekhtaFX.renderKnowledgeGraphLines(), 100);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    closeMobileMenu();
    store.set('lastPage', pageName);
  }

  function closeMobileMenu() {
    const navLinks = document.getElementById('navLinks');
    const menuBtn = document.getElementById('mobileMenuBtn');
    if (navLinks && navLinks.classList.contains('active')) {
      navLinks.classList.remove('active');
      if (menuBtn) {
        menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    }
  }

  /* ------------------------------------------------------------------------
     Theme & Accessibility
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    state.theme = theme;
    store.set('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) btn.innerHTML = theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  }

  function toggleTheme() {
    global.RekhtaAudio.playSFX('click');
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    toast(state.theme === 'dark' ? 'Shab-e-Ghazal Dark Theme enabled' : 'Parchment Light Theme enabled');
  }

  /* ------------------------------------------------------------------------
     Render Courses, Blogs, Poets, Library, Testimonials
     ------------------------------------------------------------------------ */
  function courseCardHTML(course) {
    const isEnrolled = state.enrolled.includes(course.id);
    const isWish = state.wishlist.includes(course.id);
    return `
      <article class="course-card" data-aos="fade-up">
        <div class="course-image">
          <img src="${course.image}" alt="${course.title}" loading="lazy">
          <span class="course-badge">${course.badge}</span>
          <span class="course-level">${course.level}</span>
        </div>
        <div class="course-content">
          <h3 style="margin-bottom: 0.35rem;">${course.title}</h3>
          <div class="course-meta">
            <span><i class="far fa-clock"></i> ${course.duration}</span>
            <span><i class="fas fa-users"></i> ${course.students.toLocaleString()}+</span>
            <span><i class="fas fa-star" style="color:var(--gold);"></i> ${course.rating}</span>
          </div>
          <p style="font-size: 0.9rem; color: var(--charcoal-light); margin-bottom: 0.9rem;">${course.description}</p>
          <div class="course-price">
            ${course.price} <span class="orig-price">${course.originalPrice}</span>
          </div>
          <div style="display: flex; gap: 0.5rem; margin-top: 0.85rem;">
            <button class="btn ${isEnrolled ? 'btn-secondary' : 'btn-primary'} btn-small" style="flex: 1;" onclick="viewCourseDetail(${course.id})">
              ${isEnrolled ? '<i class="fas fa-check"></i> Enrolled' : 'Explore & Enroll'}
            </button>
            <button class="btn btn-outline btn-small" onclick="openCoursePreview(${course.id})" title="Preview Course" aria-label="Preview ${course.title}">
              <i class="fas fa-play"></i>
            </button>
            <button class="btn btn-ghost btn-small" onclick="toggleWishlist(${course.id})" title="Save to Wishlist" aria-label="Wishlist ${course.title}" style="color: ${isWish ? 'var(--maroon)' : 'var(--charcoal-light)'};">
              <i class="${isWish ? 'fas' : 'far'} fa-heart"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderFeaturedCourses() {
    const el = document.getElementById('featuredCoursesGrid');
    if (el) el.innerHTML = allCourses.slice(0, 3).map(courseCardHTML).join('');
  }

  function renderAllCourses(filter = 'all', tag = null) {
    const el = document.getElementById('allCoursesGrid');
    if (!el) return;
    let list = filter === 'all' ? allCourses : allCourses.filter(c => c.level === filter);
    if (tag) {
      const t = tag.toLowerCase();
      list = list.filter(c =>
        c.title.toLowerCase().includes(t) ||
        c.description.toLowerCase().includes(t) ||
        c.category.toLowerCase().includes(t)
      );
      if (!list.length) list = allCourses;
    }
    el.innerHTML = list.map(courseCardHTML).join('');
  }

  function blogCardHTML(post) {
    const liked = state.likedPosts.includes(post.id);
    const baseLikes = 38 + post.id * 11 + (liked ? 1 : 0);
    return `
      <article class="card" style="padding: var(--space-md); display: flex; flex-direction: column;">
        <img src="${post.image}" alt="${post.title}" loading="lazy" style="width: 100%; height: 185px; object-fit: cover; border-radius: var(--radius-md); margin-bottom: var(--space-sm);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem;">
          <span class="badge-pill">${post.category}</span>
          <small style="color: var(--charcoal-light);"><i class="far fa-clock"></i> ${post.readTime}</small>
        </div>
        <h3 style="margin-bottom: 0.45rem;">${post.title}</h3>
        <p style="font-size: 0.9rem; color: var(--charcoal-light); flex: 1;">${post.excerpt}</p>
        <div style="display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--charcoal-light); margin-top: 0.75rem;">
          <span><i class="fas fa-pen-nib" style="color: var(--gold-dark);"></i> ${post.author}</span>
          <span>${post.date}</span>
        </div>
        <div class="blog-interaction">
          <button class="interaction-btn ${liked ? 'liked' : ''}" onclick="toggleBlogLike(${post.id})">
            <i class="${liked ? 'fas' : 'far'} fa-heart"></i> <span>${baseLikes}</span>
          </button>
          <button class="interaction-btn" onclick="shareArticle(${post.id})">
            <i class="fas fa-share-alt"></i> Share
          </button>
          <button class="btn btn-outline btn-small" style="margin-left: auto;" onclick="openArticleModal(${post.id})">Read Article</button>
        </div>
      </article>
    `;
  }

  function renderBlogs() {
    const hi = document.getElementById('blogHighlightsGrid');
    const all = document.getElementById('allBlogPostsGrid');
    if (hi) hi.innerHTML = blogPosts.slice(0, 3).map(blogCardHTML).join('');
    if (all) all.innerHTML = blogPosts.map(blogCardHTML).join('');
  }

  function renderScholars() {
    const grid = document.getElementById('scholarGrid');
    if (!grid) return;
    grid.innerHTML = poets.map(p => `
      <article class="scholar-card" onclick="openScholarModal('${p.id}')" tabindex="0" role="button" aria-label="Read about ${p.name}">
        <img class="scholar-avatar" src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${p.fallback}';">
        <h3 style="color: var(--maroon); margin-bottom: 0.25rem;">${p.name}</h3>
        <div style="font-size: 0.82rem; font-weight: 600; color: var(--gold-dark); text-transform: uppercase; letter-spacing: 0.04em;">${p.title}</div>
        <p style="font-size: 0.9rem; color: var(--charcoal-light); margin-top: 0.75rem; font-style: italic;">"${p.roman}"</p>
        <p class="tamil-script" style="font-size: 0.86rem; margin-top: 0.45rem;">${p.tamil}</p>
        <span style="display: inline-block; margin-top: 0.85rem; font-size: 0.82rem; color: var(--maroon); font-weight: 600;">Read &amp; Listen <i class="fas fa-arrow-right"></i></span>
      </article>
    `).join('');
  }

  function renderMainPoetry(poetFilter = 'all') {
    const grid = document.getElementById('poetryAnthologyGrid');
    if (!grid || !mainPoetry) return;
    const list = poetFilter === 'all' ? mainPoetry : mainPoetry.filter(p => p.poet === poetFilter);
    grid.innerHTML = list.map((item, idx) => `
      <article class="poetry-card" data-aos="fade-up" data-aos-delay="${(idx % 3) * 60}">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
          <strong style="color: var(--maroon); font-family: var(--font-serif); font-size: 1.2rem;">${item.poet}</strong>
          <span class="badge-pill">${item.emotion}</span>
        </div>
        <div class="urdu-script" lang="ur" style="font-size: 1.45rem; color: var(--maroon); text-align: right;">${item.urdu}</div>
        <p style="font-family: var(--font-serif); font-size: 1.12rem; font-style: italic; color: var(--charcoal);">"${item.roman}"</p>
        <div class="poetry-card-tamil" lang="ta">
          <div style="font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--maroon); font-weight: 700; margin-bottom: 0.2rem;">தமிழ் உணர்வு மொழிபெயர்ப்பு</div>
          ${item.tamil}
        </div>
        <p style="font-size: 0.88rem; color: var(--charcoal-light);">"${item.english}"</p>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: auto; padding-top: 0.5rem;">
          <button class="btn btn-primary btn-small" onclick="speakPoetryItem(${item.id}, 'roman')">
            <i class="fas fa-volume-up"></i> Urdu/Eng
          </button>
          <button class="btn btn-secondary btn-small" onclick="speakPoetryItem(${item.id}, 'ta')">
            <i class="fas fa-heart"></i> Listen Tamil
          </button>
          <button class="btn btn-outline btn-small" onclick="openMushaira(${item.id - 1})" title="Fullscreen Mushaira">
            <i class="fas fa-expand"></i>
          </button>
        </div>
      </article>
    `).join('');
  }

  function speakPoetryItem(id, mode = 'roman') {
    const item = mainPoetry.find(p => p.id === id);
    if (!item) return;
    if (mode === 'ta') {
      global.RekhtaAudio.speak(item.tamil, 'ta');
      toast(`Reciting ${item.poet} in Tamil`);
    } else {
      global.RekhtaAudio.speak(`${item.roman}. ${item.english}`);
      toast(`Reciting ${item.poet}`);
    }
  }

  function renderHeritageLibrary() {
    const grid = document.getElementById('heritageLibraryGrid');
    if (!grid) return;
    grid.innerHTML = heritageBooks.map((b, idx) => `
      <div class="book-mock" style="background-image: url('${b.image}');" onclick="previewLibraryBook(${idx})" title="Click to read excerpt from ${b.title}" role="button" tabindex="0"></div>
    `).join('');
  }

  function renderTestimonials() {
    const container = document.getElementById('testimonialsContainer');
    if (!container) return;
    container.innerHTML = testimonials.map(t => `
      <div class="swiper-slide">
        <div class="testimonial-card">
          <img src="${t.image}" alt="${t.name}" class="testimonial-avatar" loading="lazy" onerror="this.onerror=null;this.src='${t.fallback}';">
          <div style="color: var(--gold); margin-bottom: 0.5rem;">${'★'.repeat(t.rating)}</div>
          <p style="font-style: italic; color: var(--charcoal); margin-bottom: 0.85rem;">"${t.text}"</p>
          <strong style="color: var(--maroon);">${t.name}</strong>
          <div style="font-size: 0.82rem; color: var(--charcoal-light);">${t.location}</div>
        </div>
      </div>
    `).join('');

    if (typeof Swiper !== 'undefined') {
      new Swiper('.testimonial-slider', {
        loop: true,
        spaceBetween: 20,
        autoplay: { delay: 5000, disableOnInteraction: false },
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        breakpoints: {
          0: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1080: { slidesPerView: 3 }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Interactive 3D Diwan-e-Khas Book
     ------------------------------------------------------------------------ */
  function renderBookPage() {
    const page = bookPages[state.bookIndex];
    const poetEl = document.getElementById('bookPoet');
    const urduEl = document.getElementById('bookUrdu');
    const romanEl = document.getElementById('bookRoman');
    const transEl = document.getElementById('bookTrans');
    const counterEl = document.getElementById('bookCounter');
    if (!page || !urduEl) return;

    if (poetEl) poetEl.textContent = page.poet;
    urduEl.textContent = page.urdu;
    if (romanEl) romanEl.textContent = page.roman;
    if (transEl) {
      if (state.scriptMode === 'tamil') {
        transEl.innerHTML = `<span class="tamil-script" lang="ta">${page.tamil}</span>`;
      } else if (state.scriptMode === 'dual') {
        transEl.innerHTML = `<span class="tamil-script" lang="ta" style="display:block; margin-bottom:0.35rem;">${page.tamil}</span><span style="font-size:0.86rem; opacity:0.85;">"${page.english}"</span>`;
      } else {
        transEl.textContent = `"${page.english}"`;
      }
    }
    if (counterEl) counterEl.textContent = `${state.bookIndex + 1} / ${bookPages.length}`;
  }

  function openBook() {
    const stage = document.getElementById('digitalBook');
    if (!stage) return;
    if (!state.bookOpen) {
      state.bookOpen = true;
      stage.classList.add('open');
      global.RekhtaAudio.playSFX('flip');
    }
  }

  function turnBookPage(delta) {
    openBook();
    state.bookIndex = (state.bookIndex + delta + bookPages.length) % bookPages.length;
    global.RekhtaAudio.playSFX('flip');
    renderBookPage();
  }

  function speakBookPage() {
    const page = bookPages[state.bookIndex];
    global.RekhtaAudio.speak(page.roman + '. ' + page.english);
    toast(`Reciting ${page.poet}'s couplet`);
  }

  /* ------------------------------------------------------------------------
     Interactive Nastaliq Alphabet & Qalam Pad
     ------------------------------------------------------------------------ */
  let qalamController = null;

  function renderLetterGrid() {
    const grid = document.getElementById('urduLetterGrid');
    if (!grid) return;
    grid.innerHTML = urduLetters.map((l, idx) => `
      <button class="letter-tile ${idx === 0 ? 'active' : ''}" onclick="selectUrduLetter(${idx}, this)">
        <span class="letter-glyph">${l.char}</span>
        <span class="letter-name">${l.name}</span>
      </button>
    `).join('');
  }

  function selectUrduLetter(idx, btn) {
    const letter = urduLetters[idx];
    if (!letter) return;
    document.querySelectorAll('.letter-tile').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const guide = document.getElementById('qalamGuide');
    const info = document.getElementById('selectedLetterInfo');
    if (guide) guide.textContent = letter.char;
    if (info) info.innerHTML = `<strong>${letter.name}</strong> (${letter.sound}) — Example: <span class="urdu-script" style="font-size:1.15rem;">${letter.sample}</span>`;
    if (qalamController) qalamController.clear();
    global.RekhtaAudio.speak(`${letter.name}, pronounced ${letter.sound}`);
  }

  /* ------------------------------------------------------------------------
     Mushaira Cinema Mode (Opt-In Fullscreen Poetic Experience)
     ------------------------------------------------------------------------ */
  let mushairaIdx = 0;

  function renderMushairaSlide() {
    const v = mainPoetry[mushairaIdx % mainPoetry.length];
    const elPoet = document.getElementById('mushairaPoet');
    const elUrdu = document.getElementById('mushairaUrdu');
    const elRoman = document.getElementById('mushairaRoman');
    const elTamil = document.getElementById('mushairaTamil');
    const elEng = document.getElementById('mushairaEng');
    if (elPoet) elPoet.textContent = `${v.poet} • ${v.emotion}`;
    if (elUrdu) elUrdu.textContent = v.urdu;
    if (elRoman) elRoman.textContent = v.roman;
    if (elTamil) elTamil.textContent = v.tamil;
    if (elEng) elEng.textContent = `"${v.english}"`;
  }

  function openMushaira(startIdx = 0) {
    mushairaIdx = ((startIdx % mainPoetry.length) + mainPoetry.length) % mainPoetry.length;
    const overlay = document.getElementById('mushairaOverlay');
    if (!overlay) return;
    renderMushairaSlide();
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    global.RekhtaAudio.startAmbient();

    clearInterval(state.mushairaTimer);
    state.mushairaTimer = setInterval(() => {
      mushairaIdx = (mushairaIdx + 1) % mainPoetry.length;
      renderMushairaSlide();
    }, 9000);
  }

  function closeMushaira() {
    const overlay = document.getElementById('mushairaOverlay');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
    clearInterval(state.mushairaTimer);
  }

  /* ------------------------------------------------------------------------
     Modals: Course Detail, Preview, Scholar, Article, Event, Auth
     ------------------------------------------------------------------------ */
  function openModal(modalId) {
    document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    global.RekhtaAudio.playSFX('click');
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function viewCourseDetail(courseId) {
    const course = allCourses.find(c => c.id === courseId);
    if (!course) return;
    const isEnrolled = state.enrolled.includes(course.id);
    const isWish = state.wishlist.includes(course.id);
    const container = document.getElementById('courseDetailContainer');
    container.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <button class="btn btn-ghost btn-small" onclick="navigateTo('courses')"><i class="fas fa-arrow-left"></i> Back to All Courses</button>
      </div>
      <div class="course-header">
        <div><img src="${course.image}" alt="${course.title}" style="width: 100%; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg);"></div>
        <div>
          <span class="badge-pill">${course.level} • ${course.duration}</span>
          <h1 style="margin: 0.65rem 0;">${course.title}</h1>
          <p style="color: var(--charcoal-light);">${course.description}</p>
          <div style="margin: 1rem 0; color: var(--gold); font-weight: 600;">
            ${'★'.repeat(Math.floor(course.rating))} <span style="color: var(--charcoal);">${course.rating} (${course.students.toLocaleString()}+ students)</span>
          </div>
          <div class="course-price" style="font-size: 2rem; margin: 0.75rem 0;">
            ${course.price} <span class="orig-price">${course.originalPrice}</span>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; margin: 1.25rem 0;">
            <button class="btn btn-primary btn-large" onclick="enrollCourse(${course.id})">
              ${isEnrolled ? '<i class="fas fa-play"></i> Go to Dashboard' : '<i class="fas fa-graduation-cap"></i> Enroll Now'}
            </button>
            <button class="btn btn-outline" onclick="toggleWishlist(${course.id}); viewCourseDetail(${course.id});">
              <i class="${isWish ? 'fas' : 'far'} fa-heart"></i> ${isWish ? 'Saved' : 'Wishlist'}
            </button>
            <button class="btn btn-secondary" onclick="downloadSyllabus(${course.id})">
              <i class="fas fa-download"></i> Syllabus
            </button>
          </div>
          <div style="font-size: 0.9rem; color: var(--charcoal-light); display: grid; gap: 0.35rem;">
            <div><i class="fas fa-check-circle" style="color: var(--gold-dark);"></i> 30-Day Money-Back Guarantee</div>
            <div><i class="fas fa-check-circle" style="color: var(--gold-dark);"></i> Lifetime Access &amp; Verified Certificate</div>
          </div>
        </div>
      </div>

      <div style="margin-top: var(--space-2xl);">
        <h2 style="margin-bottom: 1rem;">Course Curriculum</h2>
        <ul class="curriculum">
          ${course.curriculum.map((mod, idx) => `<li><i class="fas fa-play-circle" style="color: var(--maroon);"></i> <strong>Module ${idx + 1}:</strong> ${mod}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-top: var(--space-2xl);">
        <h2 style="margin-bottom: 1rem;">Lead Instructor</h2>
        <div class="card" style="padding: var(--space-lg); display: flex; gap: 1.25rem; align-items: center; flex-wrap: wrap;">
          <div style="width: 76px; height: 76px; border-radius: 50%; background: var(--maroon); color: var(--gold); display: flex; align-items: center; justify-content: center; font-size: 1.75rem; font-family: var(--font-serif); font-weight: 700;">
            ${course.instructor.split(' ').map(w => w[0]).slice(0, 2).join('')}
          </div>
          <div style="flex: 1; min-width: 220px;">
            <h3>${course.instructor}</h3>
            <p style="color: var(--charcoal-light); font-size: 0.95rem;">Renowned Urdu scholar and educator with 15+ years guiding international learners through classical texts, pronunciation, and literary appreciation.</p>
          </div>
        </div>
      </div>
    `;
    navigateTo('course-detail');
  }

  function enrollCourse(courseId) {
    const course = allCourses.find(c => c.id === courseId);
    if (!course) return;
    if (state.enrolled.includes(courseId)) {
      navigateTo('dashboard');
      return;
    }
    state.enrolled.push(courseId);
    store.set('enrolled', state.enrolled);
    global.RekhtaAudio.playSFX('success');
    addXP(150, `Enrolled in ${course.title}`);
    viewCourseDetail(courseId);
  }

  function toggleWishlist(courseId) {
    const idx = state.wishlist.indexOf(courseId);
    if (idx >= 0) {
      state.wishlist.splice(idx, 1);
      toast('Removed from wishlist');
    } else {
      state.wishlist.push(courseId);
      global.RekhtaAudio.playSFX('chime');
      toast('Added to wishlist', 'success');
    }
    store.set('wishlist', state.wishlist);
    renderFeaturedCourses();
    renderAllCourses();
  }

  function downloadSyllabus(courseId) {
    const course = allCourses.find(c => c.id === courseId);
    if (!course) return;
    const text = `REKHTA LEARNING — OFFICIAL SYLLABUS\nCourse: ${course.title}\nLevel: ${course.level}\nDuration: ${course.duration}\nInstructor: ${course.instructor}\n\nModules:\n${course.curriculum.map((m, i) => `${i + 1}. ${m}`).join('\n')}\n`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-syllabus.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Downloaded syllabus for ${course.title}`, 'success');
  }

  function openCoursePreview(id) {
    const course = allCourses.find(c => c.id === id);
    if (!course) return;
    document.getElementById('previewContent').innerHTML = `
      <span class="badge-pill">${course.level} • ${course.duration}</span>
      <h2 style="color: var(--maroon); margin: 0.65rem 0;">${course.title}</h2>
      <p style="color: var(--charcoal-light); margin-bottom: 1.25rem;">${course.description}</p>
      <div style="background: var(--gray-light); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1.25rem;">
        <strong>First Lesson Preview:</strong> ${course.curriculum[0]}
      </div>
      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
        <button class="btn btn-primary" onclick="closeModal('previewModal'); viewCourseDetail(${course.id})">View Full Curriculum</button>
        <button class="btn btn-outline" onclick="global.RekhtaAudio.speak('Aadaab! Welcome to ${course.title} with ${course.instructor}.')">
          <i class="fas fa-volume-up"></i> Listen to Intro
        </button>
      </div>
    `;
    openModal('previewModal');
  }

  function openScholarModal(poetId) {
    const p = poets.find(item => item.id === poetId);
    if (!p) return;
    document.getElementById('readerModalBody').innerHTML = `
      <div style="text-align: center;">
        <img src="${p.image}" alt="${p.name}" class="scholar-avatar" onerror="this.onerror=null;this.src='${p.fallback}';">
        <span class="badge-pill">${p.title}</span>
        <h2 style="color: var(--maroon); margin: 0.65rem 0;">${p.name}</h2>
        <p style="color: var(--charcoal-light); margin-bottom: 1.25rem;">${p.bio}</p>
        <div style="background: var(--cream-dark); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: 1.25rem;">
          <div class="urdu-script" style="font-size: 1.65rem; color: var(--maroon);">${p.urdu}</div>
          <div style="font-family: var(--font-serif); font-size: 1.2rem; font-style: italic; margin-top: 0.4rem;">"${p.roman}"</div>
          <div class="tamil-script" lang="ta" style="margin-top: 0.6rem; font-size: 1rem;">${p.tamil}</div>
          <div style="font-size: 0.9rem; color: var(--charcoal-light); margin-top: 0.45rem;">${p.english}</div>
          <div style="display:flex; gap:0.65rem; justify-content:center; flex-wrap:wrap; margin-top: 1rem;">
            <button class="btn btn-primary btn-small" onclick="global.RekhtaAudio.speak('${p.roman.replace(/'/g, '')}. ${p.english.replace(/'/g, '')}')">
              <i class="fas fa-volume-up"></i> Recite Urdu/Eng
            </button>
            <button class="btn btn-secondary btn-small" onclick="global.RekhtaAudio.speak('${p.tamil.replace(/'/g, '').replace(/"/g, '')}', 'ta')">
              <i class="fas fa-heart"></i> Recite Tamil
            </button>
          </div>
        </div>
      </div>
    `;
    openModal('readerModal');
  }

  function openArticleModal(postId) {
    const post = blogPosts.find(b => b.id === postId);
    if (!post) return;
    document.getElementById('readerModalBody').innerHTML = `
      <span class="badge-pill">${post.category} • ${post.readTime} read</span>
      <h2 style="color: var(--maroon); margin: 0.65rem 0;">${post.title}</h2>
      <div style="font-size: 0.86rem; color: var(--charcoal-light); margin-bottom: 1rem;">
        By <strong>${post.author}</strong> • ${post.date}
      </div>
      <img src="${post.image}" alt="${post.title}" style="width: 100%; max-height: 230px; object-fit: cover; border-radius: var(--radius-md); margin-bottom: 1.25rem;">
      <div style="white-space: pre-line; line-height: 1.85; color: var(--charcoal);">${post.fullContent}</div>
    `;
    addXP(20, 'Article Read');
    openModal('readerModal');
  }

  function previewLibraryBook(idx) {
    const b = heritageBooks[idx];
    if (!b) return;
    document.getElementById('readerModalBody').innerHTML = `
      <div style="text-align: center;">
        <img src="${b.image}" alt="${b.title}" style="width: 180px; border-radius: 10px; margin-bottom: 1rem; box-shadow: var(--shadow-lg);">
        <h2 style="color: var(--maroon);">${b.title}</h2>
        <p style="font-family: var(--font-serif); font-size: 1.35rem; font-style: italic; margin: 1rem 0;">"${b.snippet}"</p>
        <button class="btn btn-primary btn-small" onclick="global.RekhtaAudio.speak('${b.snippet.replace(/'/g, '')}')">
          <i class="fas fa-volume-up"></i> Listen to Excerpt
        </button>
      </div>
    `;
    openModal('readerModal');
  }

  function toggleBlogLike(postId) {
    const idx = state.likedPosts.indexOf(postId);
    if (idx >= 0) state.likedPosts.splice(idx, 1);
    else {
      state.likedPosts.push(postId);
      global.RekhtaAudio.playSFX('chime');
    }
    store.set('likedPosts', state.likedPosts);
    renderBlogs();
  }

  function shareArticle(postId) {
    const post = blogPosts.find(b => b.id === postId);
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    toast(`Link copied for "${post ? post.title : 'Article'}"`, 'success');
  }

  /* ------------------------------------------------------------------------
     Multi-Question Poet Quiz
     ------------------------------------------------------------------------ */
  const quizQuestions = [
    {
      q: 'When life brings profound sorrow or longing, how do you respond?',
      opts: [
        { text: 'Turn grief into ironic wisdom and quiet reflection', poet: 'Ghalib' },
        { text: 'Channel it into higher purpose and self-renewal', poet: 'Iqbal' },
        { text: 'Speak truth for those who cannot be heard', poet: 'Faiz' }
      ]
    },
    {
      q: 'Which image resonates most deeply with your spirit?',
      opts: [
        { text: 'A flickering candle at midnight over old letters', poet: 'Ghalib' },
        { text: 'A mountain falcon soaring beyond distant stars', poet: 'Iqbal' },
        { text: 'Spring breeze awakening a silent garden', poet: 'Faiz' }
      ]
    },
    {
      q: 'What do you seek most in learning Urdu?',
      opts: [
        { text: 'Depth of feeling and nuanced metaphor', poet: 'Ghalib' },
        { text: 'Philosophical clarity and inner strength', poet: 'Iqbal' },
        { text: 'Lyrical beauty shared in community', poet: 'Faiz' }
      ]
    }
  ];

  function renderQuiz() {
    const box = document.getElementById('quizBody');
    if (!box) return;
    if (state.quizStep >= quizQuestions.length) {
      const winner = Object.entries(state.quizScores).sort((a, b) => b[1] - a[1])[0][0];
      const descriptions = {
        Ghalib: 'Philosophical, witty, and deeply attuned to life’s bittersweet paradoxes.',
        Iqbal: 'Visionary, courageous, and driven by Khudi—elevating yourself and others.',
        Faiz: 'Compassionate, lyrical, and uniting tenderness with human solidarity.'
      };
      box.innerHTML = `
        <div style="text-align: center; padding: 1rem; background: var(--gold-light); border-radius: var(--radius-md);">
          <strong style="color: var(--maroon); font-size: 1.3rem;">You resonate with ${winner}!</strong>
          <p style="margin: 0.65rem 0; font-size: 0.92rem;">${descriptions[winner]}</p>
          <button class="btn btn-outline btn-small" onclick="resetQuiz()">Retake Quiz</button>
        </div>
      `;
      addXP(40, 'Completed Poet Quiz');
      return;
    }
    const cur = quizQuestions[state.quizStep];
    box.innerHTML = `
      <div style="font-size: 0.78rem; color: var(--gold-dark); font-weight: 600; margin-bottom: 0.35rem;">Question ${state.quizStep + 1} of ${quizQuestions.length}</div>
      <strong style="display: block; margin-bottom: 0.75rem;">${cur.q}</strong>
      ${cur.opts.map(o => `<button class="quiz-option" onclick="answerQuiz('${o.poet}')">${o.text}</button>`).join('')}
    `;
  }

  function answerQuiz(poet) {
    global.RekhtaAudio.playSFX('click');
    state.quizScores[poet] = (state.quizScores[poet] || 0) + 1;
    state.quizStep += 1;
    renderQuiz();
  }

  function resetQuiz() {
    state.quizStep = 0;
    state.quizScores = { Ghalib: 0, Iqbal: 0, Faiz: 0 };
    renderQuiz();
  }

  /* ------------------------------------------------------------------------
     Dashboard & Real PNG Certificate Download
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    const xpEl = document.getElementById('dashboardXP');
    if (xpEl) xpEl.innerHTML = `${state.xp.toLocaleString()} <i class="fas fa-star" style="color: var(--gold);"></i>`;

    const enrolledBox = document.getElementById('dashboardEnrolled');
    if (enrolledBox) {
      const items = allCourses.filter(c => state.enrolled.includes(c.id));
      enrolledBox.innerHTML = items.length
        ? items.map(c => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding: 0.65rem 0; border-bottom: 1px solid var(--gray-light); gap: 0.5rem;">
              <div><strong>${c.title}</strong><div style="font-size:0.8rem; color:var(--charcoal-light);">${c.level} • ${c.duration}</div></div>
              <button class="btn btn-primary btn-small" onclick="viewCourseDetail(${c.id})">Resume</button>
            </div>
          `).join('')
        : '<p style="color:var(--charcoal-light);">No active courses yet. Explore our catalog!</p>';
    }

    const wishBox = document.getElementById('dashboardWishlist');
    if (wishBox) {
      const items = allCourses.filter(c => state.wishlist.includes(c.id));
      wishBox.innerHTML = items.length
        ? items.map(c => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding: 0.55rem 0; border-bottom: 1px solid var(--gray-light);">
              <span><i class="fas fa-angle-right" style="color:var(--gold-dark);"></i> ${c.title}</span>
              <button class="btn btn-outline btn-small" onclick="viewCourseDetail(${c.id})">View</button>
            </div>
          `).join('')
        : '<p style="color:var(--charcoal-light);">Your wishlist is empty.</p>';
    }

    const nameEl = document.getElementById('certStudentName');
    const nameInput = document.getElementById('certNameInput');
    if (nameEl) nameEl.textContent = state.studentName;
    if (nameInput && !nameInput.value) nameInput.value = state.studentName;
  }

  function downloadCertificatePNG() {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 820;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FCF6E9';
    ctx.fillRect(0, 0, 1200, 820);

    ctx.strokeStyle = '#C9A465';
    ctx.lineWidth = 14;
    ctx.strokeRect(28, 28, 1144, 764);
    ctx.strokeStyle = '#8B2C2D';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, 1104, 724);

    ctx.fillStyle = '#8B2C2D';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('REKHTA LEARNING', 600, 145);

    ctx.fillStyle = '#5C5349';
    ctx.font = '26px Georgia, serif';
    ctx.fillText('CERTIFICATE OF COMPLETION', 600, 200);

    ctx.fillStyle = '#26211C';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('This proudly certifies that', 600, 295);

    ctx.fillStyle = '#8B2C2D';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText(state.studentName || 'Learner', 600, 385);

    ctx.strokeStyle = '#C9A465';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(320, 412);
    ctx.lineTo(880, 412);
    ctx.stroke();

    ctx.fillStyle = '#26211C';
    ctx.font = '26px Georgia, serif';
    ctx.fillText('has successfully completed the foundational program in', 600, 475);

    ctx.font = 'bold 38px Georgia, serif';
    ctx.fillText('Urdu Script Mastery & Poetic Appreciation', 600, 535);

    // Seal
    ctx.fillStyle = '#8B2C2D';
    ctx.beginPath();
    ctx.arc(980, 645, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#DFBA78';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#DFBA78';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('VERIFIED', 980, 652);

    ctx.fillStyle = '#5C5349';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Issued: ' + new Date().toLocaleDateString(), 110, 675);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'rekhta-learning-certificate.png';
    a.click();
    global.RekhtaAudio.playSFX('success');
    toast('Certificate PNG downloaded!', 'success');
  }

  /* ------------------------------------------------------------------------
     Smart Search, AI Recommender, Path Generator, Compare, WOTD
     ------------------------------------------------------------------------ */
  function setupSearch() {
    const input = document.getElementById('smartSearchInput');
    const dropdown = document.getElementById('searchDropdown');
    const container = document.getElementById('searchContainer');
    if (!input || !dropdown || !container) return;

    function updateResults(q) {
      const term = q.trim().toLowerCase();
      const matches = [];
      allCourses.forEach(c => {
        if (!term || c.title.toLowerCase().includes(term) || c.level.toLowerCase().includes(term)) {
          matches.push({ icon: 'fa-book', label: `${c.title} (${c.level})`, action: () => viewCourseDetail(c.id) });
        }
      });
      blogPosts.forEach(b => {
        if (!term || b.title.toLowerCase().includes(term) || b.category.toLowerCase().includes(term)) {
          matches.push({ icon: 'fa-pen-nib', label: b.title, action: () => openArticleModal(b.id) });
        }
      });
      poets.forEach(p => {
        if (!term || p.name.toLowerCase().includes(term)) {
          matches.push({ icon: 'fa-feather-alt', label: `Poet: ${p.name}`, action: () => openScholarModal(p.id) });
        }
      });

      dropdown.innerHTML = matches.slice(0, 6).map((m, i) => `
        <div class="search-item" data-idx="${i}">
          <i class="fas ${m.icon}" style="color: var(--maroon);"></i>
          <span>${m.label}</span>
        </div>
      `).join('') || '<div class="search-item">No matches found</div>';

      dropdown.querySelectorAll('.search-item[data-idx]').forEach(el => {
        el.addEventListener('mousedown', () => {
          const item = matches[Number(el.dataset.idx)];
          if (item) item.action();
          container.classList.remove('active');
        });
      });
    }

    input.addEventListener('focus', () => {
      updateResults(input.value);
      container.classList.add('active');
    });
    input.addEventListener('input', () => updateResults(input.value));
    input.addEventListener('blur', () => setTimeout(() => container.classList.remove('active'), 180));
  }

  function simulateAIRecommendation() {
    const level = document.getElementById('aiLevelSelect')?.value || 'all';
    const interest = document.getElementById('aiInterestSelect')?.value || 'all';
    let match = allCourses.find(c =>
      (level === 'all' || c.level === level) && (interest === 'all' || c.category === interest)
    ) || allCourses.find(c => level === 'all' || c.level === level) || allCourses[0];

    const out = document.getElementById('aiMatchOutput');
    if (out) {
      out.innerHTML = `
        <div style="margin-top: 0.75rem; padding: 0.75rem 1rem; background: var(--surface); border-radius: var(--radius-md); border: 1px solid var(--gold); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <span><i class="fas fa-sparkles" style="color:var(--gold-dark);"></i> Best Match: <strong>${match.title}</strong> (${match.level} • ${match.duration})</span>
          <button class="btn btn-primary btn-small" onclick="viewCourseDetail(${match.id})">Open Course</button>
        </div>
      `;
    }
    global.RekhtaAudio.playSFX('chime');
    toast(`Matched "${match.title}" to your goals!`, 'success');
  }

  function generateLearningPath() {
    const goal = document.getElementById('pathGoal')?.value;
    const level = document.getElementById('pathLevel')?.value;
    const time = document.getElementById('pathTime')?.value;
    if (!goal || !level || !time) {
      toast('Please select your goal, current level, and daily pace.', 'error');
      return;
    }
    const plans = {
      poetry: [
        ['Weeks 1–3', 'Urdu Script & Radif/Qafiya Foundations'],
        ['Weeks 4–7', 'Close Readings of Mir, Ghalib & Iqbal'],
        ['Weeks 8–10', 'Composing & Reciting Classical Ghazals']
      ],
      speaking: [
        ['Weeks 1–2', 'Aadaab, Pronouns & Crisp Pronunciation'],
        ['Weeks 3–4', 'Everyday Conversations & Idioms'],
        ['Weeks 5–6', 'Live Salon Dialogues & Storytelling']
      ],
      reading: [
        ['Weeks 1–4', 'Nastaliq Script Mastery & Diacritics'],
        ['Weeks 5–8', 'Classical Dastan & Short Fiction (Manto/Premchand)'],
        ['Weeks 9–12', 'Ghalib’s Letters & Literary Criticism']
      ]
    };
    const steps = plans[goal] || plans.poetry;
    const res = document.getElementById('pathResult');
    if (res) {
      res.style.display = 'block';
      res.innerHTML = `
        <h3 style="color: var(--gold); margin-bottom: 1rem;"><i class="fas fa-route"></i> Personalized Roadmap (${time} mins/day)</h3>
        ${steps.map((s, i) => `
          <div class="path-step">
            <div class="step-num">${i + 1}</div>
            <div><strong>${s[0]}:</strong> ${s[1]}</div>
          </div>
        `).join('')}
        <button class="btn btn-secondary btn-small" style="margin-top: 0.75rem;" onclick="navigateTo('courses')">Start Recommended Courses</button>
      `;
    }
    global.RekhtaAudio.playSFX('success');
    addXP(30, 'Generated AI Learning Path');
  }

  function simulateCompare() {
    const id1 = Number(document.getElementById('compareSelect1')?.value);
    const id2 = Number(document.getElementById('compareSelect2')?.value);
    const c1 = allCourses.find(c => c.id === id1);
    const c2 = allCourses.find(c => c.id === id2);
    const box = document.getElementById('compareResult');
    if (!c1 || !c2 || !box) return;
    box.style.display = 'block';
    box.innerHTML = `
      <div class="two-col-grid" style="gap: 1rem; margin-top: 1rem;">
        <div class="card" style="padding: 1rem;">
          <h4 style="color: var(--maroon);">${c1.title}</h4>
          <p style="font-size: 0.88rem; margin: 0.4rem 0;">Level: <strong>${c1.level}</strong> • ${c1.duration}</p>
          <p style="font-size: 0.88rem;">Price: <strong>${c1.price}</strong> • Rating: ★ ${c1.rating}</p>
          <button class="btn btn-outline btn-small" style="margin-top: 0.65rem;" onclick="viewCourseDetail(${c1.id})">Inspect Course</button>
        </div>
        <div class="card" style="padding: 1rem;">
          <h4 style="color: var(--maroon);">${c2.title}</h4>
          <p style="font-size: 0.88rem; margin: 0.4rem 0;">Level: <strong>${c2.level}</strong> • ${c2.duration}</p>
          <p style="font-size: 0.88rem;">Price: <strong>${c2.price}</strong> • Rating: ★ ${c2.rating}</p>
          <button class="btn btn-outline btn-small" style="margin-top: 0.65rem;" onclick="viewCourseDetail(${c2.id})">Inspect Course</button>
        </div>
      </div>
    `;
    global.RekhtaAudio.playSFX('click');
  }

  function changeWOTD() {
    state.wotdIndex = (state.wotdIndex + 1) % wotdList.length;
    const item = wotdList[state.wotdIndex];
    const wEl = document.getElementById('wotdWord');
    const mEl = document.getElementById('wotdMeaning');
    if (wEl) wEl.innerHTML = `${item.word} <span class="urdu-script" style="font-size: 1.5rem; margin-left: 8px; color: var(--maroon);">${item.urdu}</span>`;
    if (mEl) mEl.textContent = item.meaning;
    global.RekhtaAudio.playSFX('click');
  }

  /* ------------------------------------------------------------------------
     Forms & Countdown
     ------------------------------------------------------------------------ */
  function setupForms() {
    document.getElementById('newsletterForm')?.addEventListener('submit', async function (e) {
      e.preventDefault();
      const email = document.getElementById('newsletterEmail')?.value;
      const phone = document.getElementById('newsletterPhone')?.value || 'Not Provided';
      const btn = document.getElementById('newsletterBtn');
      const msg = document.getElementById('newsletterMessage');
      if (!email) return;
      if (btn) { btn.disabled = true; btn.innerHTML = 'Subscribing...'; }
      try {
        if (typeof emailjs !== 'undefined') {
          await emailjs.send('service_wa2ux9k', 'template_umxcjk6', {
            user_email: email,
            user_phone: phone,
            message: 'New Rekhta Learning Newsletter Subscriber'
          });
        }
        if (msg) msg.innerHTML = '<span style="color: var(--gold);">Subscribed! Weekly Urdu couplets are on their way.</span>';
        toast('Welcome to the Rekhta Newsletter!', 'success');
        this.reset();
      } catch (_) {
        if (msg) msg.innerHTML = '<span style="color: var(--gold);">Saved locally — welcome to Rekhta Weekly!</span>';
        toast('Subscription saved!', 'success');
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = 'Subscribe <i class="fas fa-paper-plane"></i>'; }
      }
    });

    document.getElementById('contactForm')?.addEventListener('submit', async function (e) {
      e.preventDefault();
      const name = document.getElementById('contactName')?.value;
      const email = document.getElementById('contactEmail')?.value;
      const message = document.getElementById('contactMessage')?.value;
      try {
        if (typeof emailjs !== 'undefined') {
          await emailjs.send('service_wa2ux9k', 'template_umxcjk6', { from_name: name, reply_to: email, message });
        }
      } catch (_) {}
      toast(`Shukriya ${name || ''}! Your message has been received.`, 'success');
      this.reset();
    });

    document.getElementById('landingForm')?.addEventListener('submit', function (e) {
      e.preventDefault();
      toast('Coupon code URDU30 unlocked — 30% discount applied!', 'success');
      this.reset();
    });

    document.getElementById('loginForm')?.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = this.querySelector('input[type="email"]')?.value;
      if (email) {
        const namePart = email.split('@')[0].replace(/[._-]+/g, ' ');
        state.studentName = namePart.replace(/\b\w/g, c => c.toUpperCase());
        store.set('studentName', state.studentName);
      }
      closeModal('loginModal');
      toast(`Khush Amdeed, ${state.studentName}!`, 'success');
      navigateTo('dashboard');
    });

    document.getElementById('signupForm')?.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = this.querySelector('input[type="text"]')?.value;
      if (name) {
        state.studentName = name;
        store.set('studentName', name);
      }
      closeModal('signupModal');
      toast('Account created! Welcome to Rekhta Learning.', 'success');
      navigateTo('dashboard');
    });

    document.getElementById('consultForm')?.addEventListener('submit', function (e) {
      e.preventDefault();
      closeModal('contactModal');
      toast('Free consultation scheduled! We will reach out within 24 hours.', 'success');
      this.reset();
    });

    document.getElementById('eventForm')?.addEventListener('submit', function (e) {
      e.preventDefault();
      closeModal('eventModal');
      addXP(50, 'Registered for Live Mehfil');
      this.reset();
    });
  }

  function startCountdown() {
    const target = Date.now() + 3 * 24 * 3600 * 1000;
    function tick() {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val).padStart(2, '0'); };
      set('days', d); set('hours', h); set('minutes', m); set('seconds', s);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     Chatbot, Sticky Notes, Scroll Progress & Initialization
     ------------------------------------------------------------------------ */
  function sendChatbotMessage(msg) {
    const chatBody = document.getElementById('chatBody');
    if (!chatBody) return;
    const opts = chatBody.querySelector('.chat-options');
    const userDiv = document.createElement('div');
    userDiv.className = 'chat-msg user';
    userDiv.textContent = msg;
    chatBody.insertBefore(userDiv, opts);

    setTimeout(() => {
      const botDiv = document.createElement('div');
      botDiv.className = 'chat-msg bot';
      if (msg.includes('courses')) {
        botDiv.innerHTML = `We offer 6 curated courses from Nastaliq Script to Classical Ghazals. <button class="btn btn-outline btn-small" style="margin-top:6px;" onclick="navigateTo('courses'); document.getElementById('chatbotWindow').classList.remove('active');">Browse Courses</button>`;
      } else if (msg.includes('best')) {
        botDiv.innerHTML = `Beginners love <strong>Urdu Script Mastery</strong> (4.9★). Would you like to preview it? <button class="btn btn-outline btn-small" style="margin-top:6px;" onclick="openCoursePreview(1)">Preview</button>`;
      } else {
        botDiv.innerHTML = `Listen to our classic greeting: <em>"Aadaab! Khush Amdeed."</em> <button class="btn btn-primary btn-small" style="margin-top:6px;" onclick="global.RekhtaAudio.speak('Aadaab! Khush amdeed. Welcome to Rekhta Learning.')"><i class="fas fa-volume-up"></i> Play</button>`;
      }
      chatBody.insertBefore(botDiv, opts);
      chatBody.scrollTop = chatBody.scrollHeight;
      global.RekhtaAudio.playSFX('chime');
    }, 380);
  }

  function setupScrollHandlers() {
    const bar = document.getElementById('scrollProgressBar');
    const navbar = document.getElementById('navbar');
    const topBtn = document.getElementById('fabTopBtn');
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const h = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (bar && h > 0) bar.style.width = `${(y / h) * 100}%`;
        if (navbar) navbar.classList.toggle('navbar-scrolled', y > 40);
        if (topBtn) topBtn.style.display = y > 350 ? 'inline-flex' : 'none';
        ticking = false;
      });
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (typeof emailjs !== 'undefined') {
      try { emailjs.init('pAsMnyiHrY-YbSdqV'); } catch (_) {}
    }

    applyTheme(state.theme);
    const ind = document.getElementById('langIndicator');
    if (ind) ind.textContent = state.scriptMode.toUpperCase().slice(0, 2);

    renderFeaturedCourses();
    renderAllCourses();
    renderBlogs();
    renderScholars();
    renderMainPoetry();
    renderHeritageLibrary();
    renderTestimonials();
    renderBookPage();
    renderLetterGrid();
    renderQuiz();
    renderDashboard();
    setupSearch();
    setupForms();
    setupScrollHandlers();
    startCountdown();

    // Initialize visual & audio engines
    global.RekhtaFX.attachParticleCanvas('heroCanvas', { count: 40, color: '201, 164, 101' });
    global.RekhtaFX.attachParticleCanvas('cineParticlesGhalib', { count: 28, color: '223, 186, 120' });
    global.RekhtaFX.attachParticleCanvas('cineParticlesIqbal', { count: 28, color: '245, 224, 170' });
    global.RekhtaFX.attachParticleCanvas('cineParticlesFaiz', { count: 28, color: '235, 198, 160' });
    global.RekhtaFX.initCursorAura();
    global.RekhtaFX.initWordReveals();
    global.RekhtaFX.renderKnowledgeGraphLines();
    window.addEventListener('resize', global.RekhtaFX.renderKnowledgeGraphLines, { passive: true });

    qalamController = global.RekhtaFX.initQalamPad();

    if (typeof AOS !== 'undefined') {
      AOS.init({ duration: 700, once: true, offset: 60 });
    }

    // Course level filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.poet !== undefined) {
          document.querySelectorAll('.poet-filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          renderMainPoetry(btn.dataset.poet);
          global.RekhtaAudio.playSFX('click');
          return;
        }
        document.querySelectorAll('.filter-btn:not(.poet-filter-btn)').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderAllCourses(btn.dataset.level);
        global.RekhtaAudio.playSFX('click');
      });
    });

    // Tag cloud filter
    document.querySelectorAll('.cloud-tag').forEach(tag => {
      tag.addEventListener('click', () => {
        document.querySelectorAll('.cloud-tag').forEach(t => t.classList.remove('active'));
        tag.classList.add('active');
        renderAllCourses('all', tag.dataset.tag || tag.textContent);
        toast(`Filtering courses for "${tag.textContent}"`);
      });
    });

    // Mobile menu toggle
    const menuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => {
        const open = navLinks.classList.toggle('active');
        menuBtn.innerHTML = open ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
        menuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    // Sticky notes persistence
    const notesArea = document.getElementById('stickyNotesArea');
    if (notesArea) {
      notesArea.value = store.get('notes', '');
      notesArea.addEventListener('input', () => store.set('notes', notesArea.value));
    }

    // Certificate name live sync
    const certInput = document.getElementById('certNameInput');
    if (certInput) {
      certInput.addEventListener('input', () => {
        state.studentName = certInput.value.trim() || 'Student';
        store.set('studentName', state.studentName);
        const nameEl = document.getElementById('certStudentName');
        if (nameEl) nameEl.textContent = state.studentName;
      });
    }

    // Sound Pill controls
    document.getElementById('soundToggleBtn')?.addEventListener('click', () => {
      const active = global.RekhtaAudio.toggleAmbient();
      toast(active ? 'Ambient Raag Soundscape playing' : 'Ambient Soundscape paused');
    });
    document.getElementById('soundMoodSelect')?.addEventListener('change', e => {
      global.RekhtaAudio.setMood(e.target.value);
      toast(`Mood switched to ${e.target.options[e.target.selectedIndex].text}`);
    });
    document.getElementById('soundVolumeSlider')?.addEventListener('input', e => {
      global.RekhtaAudio.setVolume(e.target.value / 100);
    });

    // FAB Speed-Dial
    const fabDock = document.getElementById('fabDock');
    document.getElementById('fabMainBtn')?.addEventListener('click', () => {
      fabDock?.classList.toggle('open');
      global.RekhtaAudio.playSFX('click');
    });

    // Theme toggle
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

    // Modals backdrop & ESC close
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', e => {
        if (e.target === modal) closeModal(modal.id);
      });
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(m => closeModal(m.id));
        closeMushaira();
        document.getElementById('chatbotWindow')?.classList.remove('active');
        document.getElementById('floatingNotes')?.classList.remove('active');
      }
    });

    // Button ripple micro-interaction
    document.addEventListener('click', e => {
      const btn = e.target.closest('.btn');
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const span = document.createElement('span');
      span.className = 'ripple';
      span.style.left = (e.clientX - rect.left) + 'px';
      span.style.top = (e.clientY - rect.top) + 'px';
      btn.appendChild(span);
      setTimeout(() => span.remove(), 580);
    });

    // Populate compare selects
    const cmp1 = document.getElementById('compareSelect1');
    const cmp2 = document.getElementById('compareSelect2');
    if (cmp1 && cmp2) {
      const opts = allCourses.map(c => `<option value="${c.id}">${c.title}</option>`).join('');
      cmp1.innerHTML = opts;
      cmp2.innerHTML = opts;
      cmp2.value = '2';
    }

    // Register Service Worker on HTTP/HTTPS
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });

  // Expose public handlers cleanly
  global.navigateTo = navigateTo;
  global.viewCourseDetail = viewCourseDetail;
  global.enrollCourse = enrollCourse;
  global.toggleWishlist = toggleWishlist;
  global.downloadSyllabus = downloadSyllabus;
  global.openCoursePreview = openCoursePreview;
  global.openScholarModal = openScholarModal;
  global.openArticleModal = openArticleModal;
  global.previewLibraryBook = previewLibraryBook;
  global.toggleBlogLike = toggleBlogLike;
  global.shareArticle = shareArticle;
  global.openModal = openModal;
  global.closeModal = closeModal;
  global.openBook = openBook;
  global.turnBookPage = turnBookPage;
  global.speakBookPage = speakBookPage;
  global.selectUrduLetter = selectUrduLetter;
  global.clearQalamPad = () => qalamController && qalamController.clear();
  global.setQalamInk = color => qalamController && qalamController.setInk(color);
  global.openMushaira = openMushaira;
  global.closeMushaira = closeMushaira;
  global.nextMushaira = () => {
    mushairaIdx = (mushairaIdx + 1) % mainPoetry.length;
    renderMushairaSlide();
    global.RekhtaAudio.playSFX('flip');
  };
  global.speakPoetryItem = speakPoetryItem;
  global.simulateAIRecommendation = simulateAIRecommendation;
  global.generateLearningPath = generateLearningPath;
  global.simulateCompare = simulateCompare;
  global.changeWOTD = changeWOTD;
  global.answerQuiz = answerQuiz;
  global.resetQuiz = resetQuiz;
  global.downloadCertificatePNG = downloadCertificatePNG;
  global.sendChatbotMessage = sendChatbotMessage;
  global.cycleScriptMode = () => {
    const order = ['urdu', 'dual', 'tamil'];
    state.scriptMode = order[(order.indexOf(state.scriptMode) + 1) % order.length];
    store.set('scriptMode', state.scriptMode);
    renderBookPage();
    const label = { urdu: 'Urdu + English', dual: 'Dual (Urdu + Tamil + English)', tamil: 'Tamil + Urdu' }[state.scriptMode];
    const ind = document.getElementById('langIndicator');
    if (ind) ind.textContent = state.scriptMode.toUpperCase().slice(0, 2);
    toast(`Script mode: ${label}`);
  };
  global.toggleAccFeature = (cls, label) => {
    const active = document.body.classList.toggle(cls);
    toast(`${label} ${active ? 'enabled' : 'disabled'}`);
  };
  global.toggleSFX = () => {
    global.RekhtaAudio.sfxEnabled = !global.RekhtaAudio.sfxEnabled;
    toast(`Tactile SFX ${global.RekhtaAudio.sfxEnabled ? 'enabled' : 'muted'}`);
  };
  global.toast = toast;
})(window);
