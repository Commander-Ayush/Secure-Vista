document.addEventListener("DOMContentLoaded", function () {
    // 1. Client Data Injection (static fallback)
    const data = window.CLIENT_DATA || {};
    if (data.businessName) {
        const siteLogo = document.getElementById("site-logo");
        if (siteLogo) siteLogo.innerHTML = `${data.businessName.replace(/(Vista|Security)/, "<span>$1</span>")}`;
        const footerName = document.getElementById("footer-name");
        if (footerName) footerName.textContent = data.businessName;
    }

    if (data.phone) {
        const phoneEl = document.getElementById("contact-phone");
        if (phoneEl) phoneEl.textContent = data.phone;
    }

    if (data.email) {
        const emailEl = document.getElementById("contact-email");
        if (emailEl) emailEl.textContent = data.email;
    }

    if (data.address) {
        const addrEl = document.getElementById("contact-address");
        if (addrEl) addrEl.textContent = data.address;
    }

    const footerYear = document.getElementById("footer-year");
    if (footerYear) footerYear.textContent = new Date().getFullYear();

    function escapeHtml(str) {
        const div = document.createElement("div");
        div.textContent = str == null ? "" : String(str);
        return div.innerHTML;
    }

    function getInitials(name) {
        const parts = String(name || "A").trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) return "CL";
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }

    // 1b. Live company info from the backend.
    if (typeof Api !== "undefined" && Api.getCompany) {
        Api.getCompany()
            .then((company) => {
                if (!company) return;

                if (company.name) {
                    const siteLogo = document.getElementById("site-logo");
                    if (siteLogo) siteLogo.innerHTML = company.name.replace(/(Vista|Security)/, "<span>$1</span>");
                    const footerName = document.getElementById("footer-name");
                    if (footerName) footerName.textContent = company.name;
                }

                if (company.phone) {
                    const phoneEl = document.getElementById("contact-phone");
                    if (phoneEl) phoneEl.textContent = company.phone;
                }

                if (company.email) {
                    const emailEl = document.getElementById("contact-email");
                    if (emailEl) emailEl.textContent = company.email;
                }

                if (company.address) {
                    const addrEl = document.getElementById("contact-address");
                    if (addrEl) addrEl.textContent = company.address;
                }

                const aboutSub = document.querySelector(".about-section .section-sub");
                if (aboutSub) {
                    if (company.aboutText) {
                        aboutSub.textContent = company.aboutText;
                    } else if (company.city || company.foundedYear) {
                        const founded = company.foundedYear ? ` since ${company.foundedYear}` : "";
                        const city = company.city ? ` in ${company.city}` : "";
                        aboutSub.textContent = `Providing top-tier low-voltage integration and peace of mind${city}${founded}.`;
                    }
                }
            })
            .catch((err) => {
                console.warn("Could not load company info from backend, keeping static content:", err.message);
            });
    }

    // 1c. Live gallery photos from the backend.
    if (typeof Api !== "undefined" && Api.getGallery) {
        Api.getGallery()
            .then((photos) => {
                if (!Array.isArray(photos) || photos.length === 0) return; // keep static placeholders
                const container = document.querySelector(".gallery-container");
                if (!container) return;
                container.innerHTML = photos
                    .map((p, i) => `
                        <div class="gallery-card${i === 2 ? " center-card" : ""}">
                            <img src="${escapeHtml(p.imageUrl)}" alt="Installation photo ${i + 1}">
                        </div>`)
                    .join("");
            })
            .catch((err) => {
                console.warn("Could not load gallery from backend, keeping static content:", err.message);
            });
    }

    // 2. Navbar Scroll Polish & Mobile Nav Toggle
    const navbar = document.getElementById("navbar");
    const navToggle = document.getElementById("nav-toggle");
    const navMenu = document.getElementById("nav-menu");

    function updateNavbarScroll() {
        if (!navbar) return;
        navbar.classList.toggle("scrolled", window.scrollY > 12);
    }
    updateNavbarScroll();
    window.addEventListener("scroll", updateNavbarScroll, { passive: true });

    function closeMobileNav() {
        if (!navMenu || !navToggle) return;
        navMenu.classList.remove("active");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("active");
            navToggle.classList.toggle("is-open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navMenu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMobileNav);
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeMobileNav();
        });
    }

    // 3. Scroll Reveal & Diagonal Glare Observer
    const reveals = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
            }
        });
    }, { threshold: 0.08 });
    reveals.forEach(el => observer.observe(el));

    const glareCard = document.getElementById('glareCard');
    if (glareCard) {
        const glareObserver = new IntersectionObserver((entries, observerInstance) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    glareCard.classList.add('glare-active');
                    observerInstance.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        glareObserver.observe(glareCard);
    }

    // 4. Subtle Architectural Ambient Canvas (respects reduced motion)
    const canvas = document.getElementById("plexus-canvas");
    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext("2d");
        const LINK_DIST = 115;
        const DENSITY = 1 / 38000;
        const MAX_PARTICLES = 90;

        let width = 0, height = 0, worldHeight = 0;
        const particles = [];

        function makeParticle(yMin, yMax) {
            return {
                x: Math.random() * width,
                y: yMin + Math.random() * Math.max(1, yMax - yMin),
                vx: (Math.random() - 0.5) * 0.28,
                vy: (Math.random() - 0.5) * 0.28,
                radius: Math.random() * 1.4 + 0.8
            };
        }

        function measure() {
            width = canvas.width = canvas.offsetWidth;
            height = canvas.height = canvas.offsetHeight;

            const prevWorld = worldHeight;
            worldHeight = document.documentElement.scrollHeight;

            const target = Math.min(Math.floor(width * worldHeight * DENSITY), MAX_PARTICLES);
            while (particles.length < target) particles.push(makeParticle(prevWorld, worldHeight));
            if (particles.length > target) particles.length = target;

            particles.forEach(p => {
                p.x = Math.min(p.x, width);
                p.y = Math.min(p.y, worldHeight);
            });
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            const scrollY = window.scrollY;
            const visible = [];

            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > worldHeight) p.vy *= -1;

                const sy = p.y - scrollY;
                if (sy > -LINK_DIST && sy < height + LINK_DIST) {
                    visible.push({ x: p.x, y: sy, r: p.radius });
                }
            }

            ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.065)';
            ctx.lineWidth = 0.6;

            for (let i = 0; i < visible.length; i++) {
                const a = visible[i];
                ctx.beginPath();
                ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
                ctx.fill();

                for (let j = i + 1; j < visible.length; j++) {
                    const b = visible[j];
                    if (Math.hypot(a.x - b.x, a.y - b.y) < LINK_DIST) {
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animate);
        }

        measure();
        animate();

        window.addEventListener("resize", measure);
        if (typeof ResizeObserver !== "undefined") {
            new ResizeObserver(measure).observe(document.body);
        }
    }

    // Helper: pre-select a service in the booking form and scroll cleanly
    function selectServiceAndScroll(serviceId) {
        const select = document.getElementById('serviceOfferingId');
        if (select && serviceId) {
            const match = Array.from(select.options).find(opt => opt.value === String(serviceId));
            if (match) {
                select.value = String(serviceId);
            }
        }
        const bookingEl = document.getElementById('booking');
        if (bookingEl) {
            bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // 5. Services Carousel (Symmetrical Centering + Arrows + Dots + Clean Re-Init)
    let carouselAbortController = null;

    function initServicesCarousel() {
        const stage = document.getElementById('services-stage');
        if (!stage) return;

        if (carouselAbortController) {
            carouselAbortController.abort();
        }
        carouselAbortController = new AbortController();
        const { signal } = carouselAbortController;

        const cards = Array.from(stage.querySelectorAll('.service-card'));
        const totalCards = cards.length;
        if (totalCards === 0) return;

        const prevBtn = document.getElementById('carousel-prev');
        const nextBtn = document.getElementById('carousel-next');
        const dotsContainer = document.getElementById('carousel-dots');

        let currentIndex = Math.floor(totalCards / 2);
        let isDragging = false;
        let startX = 0;
        let dragDistance = 0;
        const CLICK_THRESHOLD = 6;

        // Build pagination dots
        let dots = [];
        if (dotsContainer) {
            dotsContainer.innerHTML = '';
            cards.forEach((_, idx) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'carousel-dot';
                dot.setAttribute('aria-label', `View service ${idx + 1}`);
                dot.addEventListener('click', () => {
                    currentIndex = idx;
                    renderServices();
                }, { signal });
                dotsContainer.appendChild(dot);
            });
            dots = Array.from(dotsContainer.querySelectorAll('.carousel-dot'));
        }

        function getCardSpacing() {
            const vw = window.innerWidth;
            if (vw < 480) return 210;
            if (vw < 900) return 260;
            return 300;
        }

        function wrapDiff(diff, total) {
            diff = ((diff % total) + total) % total;
            if (diff > total / 2) diff -= total;
            return diff;
        }

        function renderServices() {
            const spacing = getCardSpacing();
            const vw = window.innerWidth;
            const activeRounded = ((Math.round(currentIndex) % totalCards) + totalCards) % totalCards;

            cards.forEach((card, i) => {
                const diff = wrapDiff(i - currentIndex, totalCards);
                const absDiff = Math.abs(diff);

                const translateX = diff * spacing;
                const baseScale = vw < 600 ? 1.0 : 1.06;
                const scale = Math.max(0.76, baseScale - (absDiff * 0.13));
                const zIndex = Math.round(100 - (absDiff * 20));
                const opacity = absDiff > 2.2 ? 0 : Math.max(0.28, 1 - (absDiff * 0.34));

                card.style.transform = `translate3d(${translateX}px, 0, 0) scale(${scale})`;
                card.style.zIndex = zIndex;
                card.style.opacity = opacity;
                card.style.filter = 'none';

                if (absDiff < 0.4) {
                    card.classList.add('is-center');
                } else {
                    card.classList.remove('is-center');
                }
            });

            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === activeRounded);
            });
        }

        function snapToNearestCard() {
            currentIndex = Math.round(currentIndex);
            currentIndex = ((currentIndex % totalCards) + totalCards) % totalCards;
            renderServices();
        }

        function stepBy(delta) {
            currentIndex = ((Math.round(currentIndex) + delta) % totalCards + totalCards) % totalCards;
            renderServices();
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => stepBy(-1), { signal });
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => stepBy(1), { signal });
        }

        let lastClientX = 0;
        let downTarget = null;

        function onPointerDown(e) {
            isDragging = true;
            dragDistance = 0;
            downTarget = e.target;
            startX = e.clientX || (e.touches && e.touches[0].clientX);
            lastClientX = startX;
            stage.style.cursor = 'grabbing';
        }

        function onPointerMove(e) {
            if (!isDragging) return;
            const currentX = e.clientX || (e.touches && e.touches[0].clientX);
            const deltaX = currentX - startX;
            dragDistance += Math.abs(deltaX);
            const spacing = getCardSpacing();

            currentIndex -= deltaX / (spacing * 1.6);

            startX = currentX;
            lastClientX = currentX;
            renderServices();
        }

        function onPointerUp() {
            if (!isDragging) return;
            isDragging = false;
            stage.style.cursor = 'grab';

            if (dragDistance < CLICK_THRESHOLD) {
                const clickedCard = downTarget && downTarget.closest ? downTarget.closest('.service-card') : null;
                if (clickedCard && clickedCard.classList.contains('is-center') && clickedCard.dataset.id) {
                    selectServiceAndScroll(clickedCard.dataset.id);
                    snapToNearestCard();
                    return;
                }

                const stageRect = stage.getBoundingClientRect();
                const stageCenter = stageRect.left + stageRect.width / 2;
                currentIndex += lastClientX < stageCenter ? -1 : 1;
            }

            snapToNearestCard();
        }

        stage.addEventListener('mousedown', onPointerDown, { signal });
        window.addEventListener('mousemove', onPointerMove, { signal });
        window.addEventListener('mouseup', onPointerUp, { signal });

        stage.addEventListener('touchstart', onPointerDown, { passive: true, signal });
        window.addEventListener('touchmove', onPointerMove, { passive: true, signal });
        window.addEventListener('touchend', onPointerUp, { signal });

        window.addEventListener('resize', renderServices, { signal });
        renderServices();
    }

    // Global View Toggle Handler (Carousel <-> Grid)
    const toggleServicesBtn = document.getElementById('toggle-services-btn');
    const servicesGrid = document.getElementById('services-grid');
    const servicesCarouselWrapper = document.getElementById('services-carousel-wrapper');
    const servicesCarouselFooter = document.getElementById('services-carousel-footer');
    const stage = document.getElementById('services-stage');

    if (toggleServicesBtn && servicesGrid && stage) {
        toggleServicesBtn.addEventListener('click', () => {
            const isGridVisible = !servicesGrid.classList.contains('hidden');

            if (isGridVisible) {
                servicesGrid.classList.add('hidden');
                if (servicesCarouselWrapper) servicesCarouselWrapper.classList.remove('hidden');
                if (servicesCarouselFooter) servicesCarouselFooter.classList.remove('hidden');
                stage.classList.remove('hidden');
                toggleServicesBtn.textContent = 'Show All';
            } else {
                servicesGrid.classList.remove('hidden');
                if (servicesCarouselWrapper) servicesCarouselWrapper.classList.add('hidden');
                if (servicesCarouselFooter) servicesCarouselFooter.classList.add('hidden');
                stage.classList.add('hidden');
                toggleServicesBtn.textContent = 'Show Carousel';
            }
        });
    }

    // Allow clicking any service card in Grid view to select & jump to booking
    if (servicesGrid) {
        servicesGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.service-card[data-id]');
            if (card && card.dataset.id) {
                selectServiceAndScroll(card.dataset.id);
            }
        });
    }

    // 5b. Pull real service catalog from backend
    function buildServiceCardHTML(svc) {
        const iconSvg = typeof resolveIconSvg === "function"
            ? resolveIconSvg(svc.icon)
            : "";
        return `
            <div class="service-card" data-id="${escapeHtml(svc.id)}">
                <div class="service-icon">${iconSvg}</div>
                <h3>${escapeHtml(svc.name)}</h3>
                <p>${escapeHtml(svc.description || "")}</p>
                <div class="service-card-footer">
                    ${svc.price ? `<span class="service-price">${escapeHtml(svc.price)}</span>` : ""}
                    <span class="service-book-cue">Book service &rarr;</span>
                </div>
            </div>`;
    }

    function renderServiceCards(services) {
        const stageEl = document.getElementById('services-stage');
        const gridEl = document.getElementById('services-grid');
        if (!stageEl || !Array.isArray(services) || services.length === 0) return false;

        const cardsHtml = services.map(buildServiceCardHTML).join('');
        stageEl.innerHTML = cardsHtml;

        if (gridEl) {
            gridEl.innerHTML = cardsHtml;
        }

        return true;
    }

    function renderBookingServiceOptions(services) {
        const select = document.getElementById('serviceOfferingId');
        if (!select || !Array.isArray(services)) return;

        select.innerHTML = '';
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.disabled = true;
        placeholder.selected = true;
        placeholder.textContent = 'Select a Service';
        select.appendChild(placeholder);

        services.forEach(svc => {
            const opt = document.createElement('option');
            opt.value = svc.id;
            opt.textContent = svc.name;
            select.appendChild(opt);
        });
    }

    function bootServices() {
        initServicesCarousel();

        if (typeof Api !== "undefined" && Api.getServices) {
            Api.getServices()
                .then((services) => {
                    if (renderServiceCards(services)) {
                        renderBookingServiceOptions(services);
                    }
                })
                .catch((err) => {
                    console.warn("Could not load services from backend, keeping static cards:", err.message);
                })
                .finally(() => {
                    initServicesCarousel();
                });
        }
    }

    bootServices();

    // 7. Reviews — Summary (top 2 via Spring Boot pagination) & "Show All" (10 per page)
    const toggleReviewsBtn = document.getElementById('toggle-reviews-btn');
    const reviewsSummaryLayout = document.getElementById('reviews-summary-layout');
    const reviewsSummaryList = document.getElementById('reviews-summary-list');
    const reviewsGrid = document.getElementById('reviews-grid');
    const reviewsPagination = document.getElementById('reviews-pagination');
    const reviewsNextBtn = document.getElementById('reviews-next-btn');

    function createReviewCardElement(rev) {
        const card = document.createElement('div');
        card.className = 'review-card';
        const reviewerName = rev.reviewerName || 'Anonymous';
        const subtitle = rev.reviewerCity && rev.reviewerCity.trim()
            ? rev.reviewerCity.trim()
            : 'Verified Client';
        const starCount = Math.max(0, Math.min(5, Number(rev.stars) || 0));
        const stars = '★'.repeat(starCount) + '☆'.repeat(5 - starCount);
        card.innerHTML = `
            <div class="review-header">
                <div class="reviewer-identity">
                    <span class="reviewer-avatar" aria-hidden="true">${escapeHtml(getInitials(reviewerName))}</span>
                    <div>
                        <span class="reviewer-name">${escapeHtml(reviewerName)}</span>
                        <span class="reviewer-tag">${escapeHtml(subtitle)}</span>
                    </div>
                </div>
                <span class="review-stars" aria-label="${starCount} out of 5 stars">${stars}</span>
            </div>
            <p class="review-text">${escapeHtml(rev.text || '')}</p>
        `;
        return card;
    }

    function renderReviewsEmptyState(container, message) {
        container.innerHTML = `
            <div class="review-card review-empty-card">
                <p class="review-text">${escapeHtml(message)}</p>
            </div>
        `;
    }

    async function loadSummaryReviews() {
        if (!reviewsSummaryList) return;
        if (typeof Api === 'undefined' || !Api.getReviewsPage) {
            renderReviewsEmptyState(reviewsSummaryList, 'Reviews are currently unavailable.');
            if (toggleReviewsBtn) toggleReviewsBtn.classList.add('hidden');
            return;
        }
        try {
            const pageData = await Api.getReviewsPage(0, 2);
            const items = Array.isArray(pageData && pageData.content) ? pageData.content.slice(0, 2) : [];

            reviewsSummaryList.innerHTML = '';
            if (items.length === 0) {
                renderReviewsEmptyState(
                    reviewsSummaryList,
                    'No client reviews yet — be the first to share your experience.'
                );
            } else {
                items.forEach(rev => reviewsSummaryList.appendChild(createReviewCardElement(rev)));
            }

            if (toggleReviewsBtn) {
                toggleReviewsBtn.classList.toggle('hidden', !pageData || !pageData.hasNext);
            }
        } catch (err) {
            console.warn('Could not load summary reviews from backend:', err.message);
            renderReviewsEmptyState(
                reviewsSummaryList,
                'Could not load reviews right now — please try again shortly.'
            );
            if (toggleReviewsBtn) toggleReviewsBtn.classList.add('hidden');
        }
    }

    loadSummaryReviews();

    if (toggleReviewsBtn && reviewsSummaryLayout && reviewsGrid) {
        const REVIEWS_PAGE_SIZE = 10;
        let currentReviewsPage = 0;
        let reviewsLoadedOnce = false;

        function renderReviewsPage(pageData) {
            reviewsGrid.innerHTML = '';
            const items = Array.isArray(pageData && pageData.content) ? pageData.content : [];
            if (items.length === 0) {
                renderReviewsEmptyState(reviewsGrid, 'No client reviews yet.');
            } else {
                items.forEach(rev => reviewsGrid.appendChild(createReviewCardElement(rev)));
            }

            if (reviewsPagination) {
                reviewsPagination.classList.toggle('hidden', !pageData || !pageData.hasNext);
            }
        }

        async function loadReviewsPage(page) {
            if (typeof Api === 'undefined' || !Api.getReviewsPage) return;
            if (reviewsNextBtn) {
                reviewsNextBtn.disabled = true;
                reviewsNextBtn.textContent = 'Loading…';
            }
            try {
                const pageData = await Api.getReviewsPage(page, REVIEWS_PAGE_SIZE);
                currentReviewsPage = pageData.page;
                renderReviewsPage(pageData);
            } catch (err) {
                console.warn('Could not load reviews page:', err.message);
                if (reviewsGrid.innerHTML === '') {
                    renderReviewsEmptyState(
                        reviewsGrid,
                        'Could not load reviews right now — please try again shortly.'
                    );
                }
                if (reviewsPagination) reviewsPagination.classList.add('hidden');
            } finally {
                if (reviewsNextBtn) {
                    reviewsNextBtn.disabled = false;
                    reviewsNextBtn.textContent = 'Next Page';
                }
            }
        }

        toggleReviewsBtn.addEventListener('click', () => {
            const isGridVisible = !reviewsGrid.classList.contains('hidden');

            if (isGridVisible) {
                reviewsGrid.classList.add('hidden');
                if (reviewsPagination) reviewsPagination.classList.add('hidden');
                reviewsSummaryLayout.classList.remove('hidden');
                toggleReviewsBtn.textContent = 'Show All';
            } else {
                reviewsGrid.classList.remove('hidden');
                reviewsSummaryLayout.classList.add('hidden');
                toggleReviewsBtn.textContent = 'Show Summary';
                if (!reviewsLoadedOnce) {
                    reviewsLoadedOnce = true;
                    loadReviewsPage(0);
                }
            }
        });

        if (reviewsNextBtn) {
            reviewsNextBtn.addEventListener('click', () => {
                loadReviewsPage(currentReviewsPage + 1);
            });
        }
    }

    // 8. Gallery Lightbox (delegated — works for both static and live API gallery photos)
    const galleryContainer = document.querySelector('.gallery-container');
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    if (galleryContainer && lightbox && lightboxImg) {
        let lightboxIndex = 0;

        function getGalleryImages() {
            return Array.from(galleryContainer.querySelectorAll('.gallery-card img'));
        }

        function showLightboxAt(index) {
            const imgs = getGalleryImages();
            if (!imgs.length) return;
            lightboxIndex = ((index % imgs.length) + imgs.length) % imgs.length;
            const targetImg = imgs[lightboxIndex];
            lightboxImg.src = targetImg.src;
            lightboxImg.alt = targetImg.alt || 'Gallery photo';
            if (lightboxCaption) {
                lightboxCaption.textContent = targetImg.alt || `Photo ${lightboxIndex + 1} of ${imgs.length}`;
            }
            lightbox.hidden = false;
            document.body.style.overflow = 'hidden';
        }

        function closeLightbox() {
            lightbox.hidden = true;
            document.body.style.overflow = '';
        }

        galleryContainer.addEventListener('click', (e) => {
            const card = e.target.closest('.gallery-card');
            if (!card) return;
            const img = card.querySelector('img');
            const imgs = getGalleryImages();
            const idx = imgs.indexOf(img);
            if (idx >= 0) showLightboxAt(idx);
        });

        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        if (lightboxPrev) lightboxPrev.addEventListener('click', () => showLightboxAt(lightboxIndex - 1));
        if (lightboxNext) lightboxNext.addEventListener('click', () => showLightboxAt(lightboxIndex + 1));

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (lightbox.hidden) return;
            if (e.key === 'Escape') closeLightbox();
            else if (e.key === 'ArrowLeft') showLightboxAt(lightboxIndex - 1);
            else if (e.key === 'ArrowRight') showLightboxAt(lightboxIndex + 1);
        });
    }

    // 9. Booking Form Submission
    const bookingForm = document.getElementById('booking-form');
    const bookingStatus = document.getElementById('booking-status');

    function resetDatepickerVisual() {
        const triggerText = document.getElementById('triggerText');
        const hiddenDateInput = document.getElementById('preferredDate');
        if (hiddenDateInput) hiddenDateInput.value = '';
        if (triggerText) {
            triggerText.textContent = 'Select a preferred date';
            triggerText.classList.add('placeholder');
        }
        document.querySelectorAll('.cal-day.selected').forEach(el => el.classList.remove('selected'));
    }

    if (bookingForm) {
        bookingForm.addEventListener("submit", function (e) {
            e.preventDefault();

            if (!bookingForm.checkValidity()) {
                bookingForm.reportValidity();
                return;
            }

            if (bookingStatus) {
                bookingStatus.textContent = "Sending consultation request...";
                bookingStatus.style.color = "var(--primary)";
            }

            const formData = new FormData(bookingForm);
            const payload = Object.fromEntries(formData.entries());

            if (payload.serviceOfferingId) {
                payload.serviceOfferingId = Number(payload.serviceOfferingId);
            }

            ["address", "preferredDate", "notes"].forEach((key) => {
                if (payload[key] === "") payload[key] = null;
            });

            if (typeof Api !== "undefined" && Api.submitBooking) {
                Api.submitBooking(payload)
                    .then(() => {
                        if (bookingStatus) {
                            bookingStatus.textContent = "Thank you! Your request has been submitted successfully.";
                            bookingStatus.style.color = "#15803d";
                        }
                        bookingForm.reset();
                        resetDatepickerVisual();
                    })
                    .catch((err) => {
                        if (bookingStatus) {
                            bookingStatus.textContent = err && err.message
                                ? err.message
                                : "An error occurred. Please try again later.";
                            bookingStatus.style.color = "#dc2626";
                        }
                    });
            } else {
                setTimeout(() => {
                    if (bookingStatus) {
                        bookingStatus.textContent = "Thank you! Your request has been submitted.";
                        bookingStatus.style.color = "#15803d";
                    }
                    bookingForm.reset();
                    resetDatepickerVisual();
                }, 800);
            }
        });
    }

    // 9b. Review Submission & Star Hover Preview
    const starPicker = document.getElementById('starPicker');
    if (starPicker) {
        const starNodes = Array.from(starPicker.querySelectorAll('span'));
        starNodes.forEach((star, idx) => {
            star.addEventListener('mouseenter', () => {
                starNodes.forEach((s, i) => s.classList.toggle('hovered', i <= idx));
            });
            star.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setRating(idx + 1);
                }
            });
        });
        starPicker.addEventListener('mouseleave', () => {
            starNodes.forEach(s => s.classList.remove('hovered'));
        });
    }

    const reviewSubmitBtn = document.getElementById('review-submit-btn');
    const reviewNameInput = document.getElementById('review-name-input');
    const reviewTextInput = document.getElementById('review-text-input');
    const reviewStatus = document.getElementById('review-status');

    if (reviewSubmitBtn) {
        reviewSubmitBtn.addEventListener('click', function () {
            const name = reviewNameInput ? reviewNameInput.value.trim() : '';
            const text = reviewTextInput ? reviewTextInput.value.trim() : '';

            if (reviewStatus) reviewStatus.style.display = 'block';

            if (!name) {
                if (reviewStatus) {
                    reviewStatus.textContent = 'Please enter your name.';
                    reviewStatus.style.color = '#dc2626';
                }
                return;
            }
            if (!currentReviewRating) {
                if (reviewStatus) {
                    reviewStatus.textContent = 'Please select a star rating.';
                    reviewStatus.style.color = '#dc2626';
                }
                return;
            }

            const payload = { reviewerName: name, stars: currentReviewRating, text: text };

            if (reviewStatus) {
                reviewStatus.textContent = 'Submitting your review...';
                reviewStatus.style.color = 'var(--primary)';
            }

            if (typeof Api !== 'undefined' && Api.submitReview) {
                Api.submitReview(payload)
                    .then(() => {
                        if (reviewStatus) {
                            reviewStatus.textContent = 'Thank you! Your review has been submitted.';
                            reviewStatus.style.color = '#15803d';
                        }
                        if (reviewNameInput) reviewNameInput.value = '';
                        if (reviewTextInput) reviewTextInput.value = '';
                        setRating(0);
                    })
                    .catch((err) => {
                        if (reviewStatus) {
                            reviewStatus.textContent = err && err.message
                                ? err.message
                                : 'An error occurred. Please try again later.';
                            reviewStatus.style.color = '#dc2626';
                        }
                    });
            } else {
                setTimeout(() => {
                    if (reviewStatus) {
                        reviewStatus.textContent = 'Thank you! Your review has been submitted.';
                        reviewStatus.style.color = '#15803d';
                    }
                    if (reviewNameInput) reviewNameInput.value = '';
                    if (reviewTextInput) reviewTextInput.value = '';
                    setRating(0);
                }, 800);
            }
        });
    }

    // 10. Booking Calendar (date-only, availability-aware, no hardcoded data)
    (function initBookingCalendar() {
        const trigger = document.getElementById('datepickerTrigger');
        const drawer = document.getElementById('calendarDrawer');
        if (!trigger || !drawer) return;

        const triggerText = document.getElementById('triggerText');
        const monthYearEl = document.getElementById('calMonthYear');
        const gridEl = document.getElementById('calGrid');
        const hiddenDateInput = document.getElementById('preferredDate');
        const prevBtn = document.getElementById('calPrev');
        const nextBtn = document.getElementById('calNext');
        const doneBtn = document.getElementById('calDoneBtn');

        const months = ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"];
        const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const statusLabels = { avail: "Open", busy: "Busy", full: "Full" };

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let currYear = today.getFullYear();
        let currMonth = today.getMonth();
        let availabilityCache = {};

        function fetchAvailability(year, month) {
            if (typeof Api !== "undefined" && Api.getAvailability) {
                return Api.getAvailability(year, month + 1).catch(() => ({}));
            }
            return Promise.resolve({});
        }

        function formatDateKey(year, month, day) {
            return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        }

        function formatFriendlyDate(year, month, day) {
            return `${shortMonths[month]} ${day}, ${year}`;
        }

        function setDrawerOpen(open) {
            drawer.classList.toggle('open', open);
            trigger.classList.toggle('active', open);
            trigger.setAttribute('aria-expanded', String(open));
        }

        function renderCalendar() {
            monthYearEl.textContent = `${months[currMonth]} ${currYear}`;
            gridEl.innerHTML = '';

            const firstDayIndex = new Date(currYear, currMonth, 1).getDay();
            const totalDays = new Date(currYear, currMonth + 1, 0).getDate();

            for (let i = 0; i < firstDayIndex; i++) {
                const empty = document.createElement('div');
                empty.className = 'cal-day disabled';
                gridEl.appendChild(empty);
            }

            for (let d = 1; d <= totalDays; d++) {
                const dateKey = formatDateKey(currYear, currMonth, d);
                const cellDate = new Date(currYear, currMonth, d);
                const isPast = cellDate < today;
                const info = availabilityCache[dateKey] || { status: "avail" };

                const dayEl = document.createElement('div');
                dayEl.className = `cal-day ${isPast ? 'past' : info.status}`;
                if (hiddenDateInput.value === dateKey) dayEl.classList.add('selected');

                dayEl.innerHTML = `
                <span class="day-num">${d}</span>
                <span class="day-status">${isPast ? '' : (statusLabels[info.status] || 'Open')}</span>
            `;

                if (info.status !== 'full' && !isPast) {
                    dayEl.addEventListener('click', () => {
                        document.querySelectorAll('.cal-day').forEach(el => el.classList.remove('selected'));
                        dayEl.classList.add('selected');
                        hiddenDateInput.value = dateKey;
                        triggerText.classList.remove('placeholder');
                        triggerText.textContent = formatFriendlyDate(currYear, currMonth, d);
                    });
                }

                gridEl.appendChild(dayEl);
            }
        }

        function loadMonth() {
            fetchAvailability(currYear, currMonth).then((data) => {
                availabilityCache = data || {};
                renderCalendar();
            });
        }

        trigger.addEventListener('click', () => {
            setDrawerOpen(!drawer.classList.contains('open'));
        });

        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setDrawerOpen(!drawer.classList.contains('open'));
            }
        });

        prevBtn.addEventListener('click', () => {
            currMonth--;
            if (currMonth < 0) { currMonth = 11; currYear--; }
            loadMonth();
        });

        nextBtn.addEventListener('click', () => {
            currMonth++;
            if (currMonth > 11) { currMonth = 0; currYear++; }
            loadMonth();
        });

        doneBtn.addEventListener('click', () => {
            setDrawerOpen(false);
        });

        loadMonth();
    })();
});

let currentReviewRating = 0;
function setRating(rating) {
    currentReviewRating = rating;
    const stars = document.querySelectorAll('#starPicker span');
    stars.forEach((star, index) => {
        const isActive = index < rating;
        star.classList.toggle('active', isActive);
        star.setAttribute('aria-checked', String(index + 1 === rating));
    });
}
