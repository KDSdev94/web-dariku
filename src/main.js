import { config } from './config.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Inisialisasi DOM
    const preloadLayer = document.querySelector('.preload');
    const openCardLayer = document.querySelector('.open');
    const containerLayer = document.querySelector('.container');
    const section1 = document.getElementById('section1');
    const sectionMid = document.getElementById('section-mid');
    const sectionMemory = document.getElementById('section-memory');
    const section2 = document.getElementById('section2');
    const cardClick = document.getElementById('card-click');
    const klikAkuBtn = document.getElementById('klikaku');
    const waBtn = document.getElementById('wa');
    const fotoFrame = document.querySelector('.foto');
    const paperTextarea = document.getElementById('typepaper');
    const sendDialog = document.getElementById('send-dialog');
    const sendCloseBtn = document.getElementById('send-close');
    const sendInput = document.getElementById('send-input');
    const sendSubmitBtn = document.getElementById('send-submit');
    const toPaperBtn = document.getElementById('to-paper');
    const memoryTrack = document.getElementById('memory-track');
    const countDays = document.getElementById('count-days');
    const paperPrevBtn = document.getElementById('paper-prev');
    const paperNextBtn = document.getElementById('paper-next');
    const paperPageIndicator = document.getElementById('paper-page-indicator');
    const miniSticker = document.getElementById('mini-sticker');
    const miniText = document.getElementById('mini-text');
    const miniOk = document.getElementById('mini-ok');
    const miniClose = document.querySelector('.mini-close');
    let typingTimer = null;
    let midStepIndex = 0;
    let typedBuffer = '';
    let paperPages = [''];
    let currentPaperPage = 0;
    let autoFollowLatestPage = true;
    let touchStartX = null;
    let touchStartY = null;
    let heroPhotoTimer = null;
    let heroPhotoIndex = 0;
    let countdownTimer = null;

    const heroPhotos = normalizeHeroPhotos();
    preloadHeroPhotos(heroPhotos);

    const midSteps = [
        {
            gif: '/stkr/Stiker 16.gif',
            text: 'Hallo Sayang 👋🏻'
        },
        {
            gif: '/stkr/Stiker 2.gif',
            text: 'Coba tebak deh siapa yang hari ini ulang tahun?'
        },
        {
            gif: '/stkr/Stiker 18.gif',
            text: 'Yeahh betul kamu'
        }
    ];

    section1.style.display = 'none';
    sectionMid.style.display = 'none';
    sectionMemory.style.display = 'none';
    section2.style.display = 'none';
    sectionMid.classList.remove('show');
    sectionMemory.classList.remove('show');
    section2.classList.remove('show');
    updatePaperNav();
    renderMemoryTimeline();

    // 2. State Management (Sangat Hati-Hati agar tidak skip)
    // Tampilkan amplop lebih cepat agar tidak terasa blank
    setTimeout(() => {
        preloadLayer.classList.remove('is-visible');
        setTimeout(() => {
            preloadLayer.style.display = 'none';
            openCardLayer.classList.add('is-visible');
        }, 1100);
    }, 450);

    // 3. Klik Amplop -> Muncul Happy Birthday
    cardClick.addEventListener('click', () => {
        openCardLayer.classList.remove('is-visible');
        setTimeout(() => {
            openCardLayer.style.display = 'none';
            containerLayer.classList.add('is-visible');
            section1.style.display = 'flex';
            section1.style.opacity = '1';
            section1.style.transform = 'none';
            section1.classList.remove('show');
            sectionMid.style.display = 'none';
            sectionMid.classList.remove('show');
            sectionMemory.style.display = 'none';
            sectionMemory.classList.remove('show');
            section2.style.display = 'none';
            section2.classList.remove('show');

            // Trigger animasi bertahap secepat mungkin (tanpa jeda kosong panjang)
            requestAnimationFrame(() => {
                section1.classList.add('show');
            });

            // Set Data
            document.querySelector('.name h3').textContent = config.nama;
            renderHeroPhoto(0);
            startHeroPhotoRotation();
        }, 1100);
    });

    const musicPlayer = new Audio(config.musik);
    musicPlayer.loop = true;
    musicPlayer.preload = 'auto';
    musicPlayer.volume = 0.85;

    const tryAutoPlayBgm = async () => {
        try {
            await musicPlayer.play();
        } catch (_err) {
            // Browser autoplay policy may block until first gesture.
        }
    };

    const unlockBgmOnFirstGesture = () => {
        tryAutoPlayBgm();
    };

    document.addEventListener('pointerdown', unlockBgmOnFirstGesture, { once: true });
    document.addEventListener('touchstart', unlockBgmOnFirstGesture, { once: true });
    document.addEventListener('keydown', unlockBgmOnFirstGesture, { once: true });

    setTimeout(() => {
        tryAutoPlayBgm();
    }, 250);

    // 4. Klik Tombol "Klik Aku" -> Transisi ke Notebook (Animasi Ngetik)
    klikAkuBtn.onclick = async () => {
        try {
            await musicPlayer.play();
        } catch (e) {
            console.warn('Audio play failed:', e);
        }

        // --- TRANSISI HALUS KE POPUP STEP ---
        stopHeroPhotoRotation();
        section1.style.transition = 'opacity 1.5s ease-in-out, transform 1.5s ease';
        section1.style.opacity = '0';
        section1.style.transform = 'scale(0.9)';

        setTimeout(() => {
            section1.style.display = 'none';
            sectionMid.style.display = 'flex';
            sectionMid.classList.remove('show');
            midStepIndex = 0;
            renderMidStep();

            setTimeout(() => {
                sectionMid.classList.add('show');
            }, 80);
        }, 1600);
    };

    miniOk.onclick = () => {
        if (midStepIndex < midSteps.length - 1) {
            midStepIndex += 1;
            renderMidStep();
            return;
        }

        sectionMid.classList.remove('show');
        setTimeout(() => {
            sectionMid.style.display = 'none';
            sectionMemory.style.display = 'flex';
            sectionMemory.classList.remove('show');
            section2.style.display = 'none';
            section2.classList.remove('show');

            setTimeout(() => {
                sectionMemory.style.transition = 'opacity 1.1s ease-in-out';
                sectionMemory.classList.add('show');
                startCountdown();
            }, 100);
        }, 260);
    };

    miniClose.onclick = () => {
        miniOk.click();
    };

    toPaperBtn.addEventListener('click', () => {
        sectionMemory.classList.remove('show');
        stopCountdown();
        setTimeout(() => {
            sectionMemory.style.display = 'none';
            section2.style.display = 'flex';
            section2.classList.remove('show');

            setTimeout(() => {
                section2.style.transition = 'opacity 1.5s ease-in-out';
                section2.classList.add('show');

                setTimeout(() => {
                    const fullMessage = `Dear Kamu,\n\n${config.ucapan}`;
                    startTypedPaper(fullMessage);
                }, 1000);
            }, 100);
        }, 260);
    });

    // 5. Tombol WhatsApp + Dialog Pesan
    waBtn.onclick = () => {
        sendInput.value = config.pesanWA || '';
        sendDialog.classList.add('show');
        sendDialog.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => sendInput.focus());
    };

    sendCloseBtn.addEventListener('click', closeSendDialog);

    sendDialog.addEventListener('click', (event) => {
        if (event.target === sendDialog) {
            closeSendDialog();
        }
    });

    sendSubmitBtn.addEventListener('click', () => {
        const customText = sendInput.value.trim();
        const text = customText.length > 0 ? customText : config.pesanWA;
        const url = `https://wa.me/${config.noWhatsapp}?text=${encodeURIComponent(text)}`;
        window.location.assign(url);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && sendDialog.classList.contains('show')) {
            closeSendDialog();
        }
    });

    // 6. Animasi Mengetik
    function startTypedPaper(text) {
        let index = 0;
        typedBuffer = '';
        paperPages = [''];
        currentPaperPage = 0;
        autoFollowLatestPage = true;
        renderPaperPage();

        if (typingTimer) {
            clearInterval(typingTimer);
            typingTimer = null;
        }

        typingTimer = setInterval(() => {
            if (index < text.length) {
                typedBuffer += text.charAt(index);
                index++;
                repaginatePaper();

                if (autoFollowLatestPage) {
                    currentPaperPage = paperPages.length - 1;
                }

                renderPaperPage();
            } else {
                clearInterval(typingTimer);
                typingTimer = null;
            }
        }, 48);
    }

    function repaginatePaper() {
        const pages = paginateTextByPaper(typedBuffer, paperTextarea);
        paperPages = pages.length ? pages : [''];

        if (currentPaperPage > paperPages.length - 1) {
            currentPaperPage = paperPages.length - 1;
        }
    }

    function renderPaperPage() {
        paperTextarea.value = paperPages[currentPaperPage] ?? '';
        updatePaperNav();
    }

    function updatePaperNav() {
        if (!paperPrevBtn || !paperNextBtn || !paperPageIndicator) return;
        const totalPages = paperPages.length;
        const pageNumber = Math.min(currentPaperPage + 1, totalPages);

        paperPrevBtn.disabled = currentPaperPage <= 0;
        paperNextBtn.disabled = currentPaperPage >= totalPages - 1;
        paperPageIndicator.textContent = `${pageNumber} / ${totalPages}`;
    }

    function goToPage(nextPage) {
        const clamped = Math.max(0, Math.min(nextPage, paperPages.length - 1));
        if (clamped === currentPaperPage) return;
        currentPaperPage = clamped;
        autoFollowLatestPage = currentPaperPage === paperPages.length - 1;
        renderPaperPage();
    }

    paperPrevBtn.addEventListener('click', () => {
        autoFollowLatestPage = false;
        goToPage(currentPaperPage - 1);
    });

    paperNextBtn.addEventListener('click', () => {
        goToPage(currentPaperPage + 1);
    });

    paperTextarea.addEventListener('touchstart', (event) => {
        const touch = event.changedTouches?.[0];
        if (!touch) return;
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
    }, { passive: true });

    paperTextarea.addEventListener('touchend', (event) => {
        const touch = event.changedTouches?.[0];
        if (!touch || touchStartX === null || touchStartY === null) return;

        const dx = touch.clientX - touchStartX;
        const dy = touch.clientY - touchStartY;
        const horizontalSwipe = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy);

        if (horizontalSwipe) {
            if (dx < 0) {
                goToPage(currentPaperPage + 1);
            } else {
                autoFollowLatestPage = false;
                goToPage(currentPaperPage - 1);
            }
        }

        touchStartX = null;
        touchStartY = null;
    }, { passive: true });

    window.addEventListener('resize', () => {
        if (!typedBuffer) return;
        repaginatePaper();
        if (autoFollowLatestPage) {
            currentPaperPage = paperPages.length - 1;
        }
        renderPaperPage();
    });

    function paginateTextByPaper(text, textareaElement) {
        const style = window.getComputedStyle(textareaElement);
        const fontSize = parseFloat(style.fontSize) || 18;
        const lineHeight = parseFloat(style.lineHeight) || Math.round(fontSize * 1.4);
        const font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;

        const maxWidth = Math.max(40, textareaElement.clientWidth - 20);
        const maxLines = Math.max(3, Math.floor(textareaElement.clientHeight / lineHeight));

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return [text];
        ctx.font = font;

        const lines = wrapTextToLines(text, maxWidth, ctx);
        const pages = [];

        for (let i = 0; i < lines.length; i += maxLines) {
            const chunk = lines.slice(i, i + maxLines).join('\n').trimEnd();
            pages.push(chunk);
        }

        return pages.length ? pages : [''];
    }

    function wrapTextToLines(text, maxWidth, ctx) {
        const paragraphs = text.replace(/\r/g, '').split('\n');
        const result = [];

        paragraphs.forEach((paragraph, idx) => {
            if (paragraph.length === 0) {
                result.push('');
            } else {
                let line = '';
                const tokens = paragraph.split(/(\s+)/).filter((token) => token.length > 0);

                tokens.forEach((token) => {
                    const candidate = `${line}${token}`;
                    if (ctx.measureText(candidate).width <= maxWidth) {
                        line = candidate;
                        return;
                    }

                    if (line.trim().length > 0) {
                        result.push(line.trimEnd());
                        line = '';
                    }

                    if (ctx.measureText(token).width <= maxWidth) {
                        line = token;
                        return;
                    }

                    let piece = '';
                    for (const char of token) {
                        const charCandidate = `${piece}${char}`;
                        if (ctx.measureText(charCandidate).width > maxWidth && piece) {
                            result.push(piece);
                            piece = char;
                        } else {
                            piece = charCandidate;
                        }
                    }
                    line = piece;
                });

                result.push(line.trimEnd());
            }

            if (idx < paragraphs.length - 1 && paragraph.length === 0) {
                return;
            }
        });

        return result;
    }

    function renderMidStep() {
        const step = midSteps[midStepIndex];
        if (!step) return;
        miniSticker.src = encodeURI(step.gif);
        miniText.textContent = step.text;
    }

    function normalizeHeroPhotos() {
        const photosFromList = Array.isArray(config.fotos)
            ? config.fotos.filter((url) => typeof url === 'string' && url.trim().length > 0)
            : [];

        const normalized = photosFromList.slice(0, 3);
        if (normalized.length > 0) {
            return normalized;
        }

        if (typeof config.foto === 'string' && config.foto.trim().length > 0) {
            return [config.foto.trim()];
        }

        return [];
    }

    function preloadHeroPhotos(photoUrls) {
        photoUrls.forEach((url) => {
            const img = new Image();
            img.src = url;
        });
    }

    function renderHeroPhoto(index) {
        if (!fotoFrame || !heroPhotos.length) return;
        const safeIndex = Math.max(0, Math.min(index, heroPhotos.length - 1));
        heroPhotoIndex = safeIndex;
        fotoFrame.style.backgroundImage = `url("${heroPhotos[safeIndex]}")`;
    }

    function startHeroPhotoRotation() {
        if (heroPhotoTimer) {
            clearInterval(heroPhotoTimer);
            heroPhotoTimer = null;
        }

        if (heroPhotos.length <= 1) {
            return;
        }

        heroPhotoTimer = setInterval(() => {
            const nextIndex = (heroPhotoIndex + 1) % heroPhotos.length;
            renderHeroPhoto(nextIndex);
        }, 3200);
    }

    function stopHeroPhotoRotation() {
        if (!heroPhotoTimer) return;
        clearInterval(heroPhotoTimer);
        heroPhotoTimer = null;
    }

    function renderMemoryTimeline() {
        if (!memoryTrack) return;

        const fallbackTimeline = [
            {
                tahun: 'Awal Cerita',
                foto: heroPhotos[0] || config.foto,
                cerita: 'Semua dimulai dari satu momen sederhana yang jadi berarti.'
            }
        ];

        const source = Array.isArray(config.timelineMemori) && config.timelineMemori.length
            ? config.timelineMemori
            : fallbackTimeline;

        const safeItems = source
            .filter((item) => item && typeof item === 'object')
            .map((item) => ({
                tahun: String(item.tahun || '').trim() || 'Momen',
                foto: String(item.foto || '').trim() || (heroPhotos[0] || config.foto || ''),
                cerita: String(item.cerita || '').trim() || 'Kenangan indah yang tidak terlupakan.'
            }));

        memoryTrack.innerHTML = '';
        safeItems.forEach((item) => {
            const card = document.createElement('article');
            card.className = 'memory-item';
            card.innerHTML = `
                <img src="${item.foto}" alt="Memori ${item.tahun}">
                <div class="memory-item-content">
                    <p class="memory-item-year">${item.tahun}</p>
                    <p class="memory-item-text">${item.cerita}</p>
                </div>
            `;
            memoryTrack.appendChild(card);
        });
    }

    function startCountdown() {
        stopCountdown();
        const knownDate = parseKnownDate(config.kenalSejak);

        const update = () => {
            const now = Date.now();
            const delta = Math.max(0, now - knownDate.getTime());
            const days = Math.floor(delta / (1000 * 60 * 60 * 24));

            countDays.textContent = String(days);
        };

        update();
        countdownTimer = setInterval(update, 30000);
    }

    function stopCountdown() {
        if (!countdownTimer) return;
        clearInterval(countdownTimer);
        countdownTimer = null;
    }

    function parseKnownDate(value) {
        const raw = String(value || '').trim();
        const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
        const parsedValue = isDateOnly ? `${raw}T00:00:00+07:00` : raw;
        const date = new Date(parsedValue);
        if (Number.isNaN(date.getTime())) {
            return new Date('2020-01-01T00:00:00+07:00');
        }
        return date;
    }

    function closeSendDialog() {
        sendDialog.classList.remove('show');
        sendDialog.setAttribute('aria-hidden', 'true');
    }

    injectStars();
});

function injectStars() {
    const starContainers = document.querySelectorAll('.star');
    if (!starContainers.length) return;
    const starTypes = ['/assets/star-blue.svg', '/assets/star-white.svg'];
    starContainers.forEach((starContainer) => {
        if (starContainer.children.length > 0) return;
        for (let i = 0; i < 15; i++) {
            const img = document.createElement('img');
            img.src = starTypes[i % 2];
            img.style.setProperty('--s', `${(Math.random() * 3 + 1).toFixed(1)}s`);
            starContainer.appendChild(img);
        }
    });
}
