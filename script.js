document.addEventListener('DOMContentLoaded', () => {
  const envelopeGate = document.getElementById('envelope-gate');
  const openEnvelopeBtn = document.getElementById('open-envelope-btn');
  const invitationMain = document.getElementById('invitation-main');
  const floatingPlayer = document.getElementById('floating-player');

  const bgMusic = document.getElementById('bg-music');
  const musicPlayBtn = document.getElementById('music-play-btn');
  const musicPlayLabel = document.getElementById('music-play-label');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const musicSeek = document.getElementById('music-seek');
  const musicVolume = document.getElementById('music-volume');
  const musicCurrentTime = document.getElementById('music-current-time');
  const musicDuration = document.getElementById('music-duration');
  const equalizer = document.getElementById('equalizer');

  const floatingToggleBtn = document.getElementById('floating-toggle-btn');
  const floatingDisc = document.getElementById('floating-disc');
  const floatingStatus = document.getElementById('floating-status');

  const rsvpForm = document.getElementById('rsvp-form');
  const shareBtn = document.getElementById('share-btn');
  const toastEl = document.getElementById('toast');

  /* =========================================================
     0. PERSONALIZACIÓN POR INVITADO (?invitado=...&pases=...)
     ========================================================= */
  const urlParams = new URLSearchParams(window.location.search);
  const rawGuestParam = (urlParams.get('invitado') || '').trim().replace(/\s+/g, ' ');
  const rawPassesParam = (urlParams.get('pases') || '').trim();

  if (rawGuestParam) {
    const envelopeEyebrow = document.getElementById('envelope-eyebrow');
    const envelopeGuestName = document.getElementById('envelope-guest-name');
    const guestBanner = document.getElementById('guest-banner');
    const guestBannerName = document.getElementById('guest-banner-name');
    const guestBannerPasses = document.getElementById('guest-banner-passes');
    const rsvpNameInput = document.getElementById('guest-name');
    const rsvpCountSelect = document.getElementById('guest-count');

    if (envelopeEyebrow) envelopeEyebrow.textContent = 'Invitación especial para:';
    if (envelopeGuestName) envelopeGuestName.textContent = rawGuestParam;

    if (guestBanner && guestBannerName) {
      guestBannerName.textContent = rawGuestParam;
      guestBanner.hidden = false;
    }

    if (rawPassesParam && guestBannerPasses) {
      const passLabel =
        rawPassesParam === '1'
          ? '1 persona'
          : rawPassesParam === '5'
            ? '5 o más personas'
            : `${rawPassesParam} personas`;
      guestBannerPasses.textContent = `Pase reservado para: ${passLabel}`;
      guestBannerPasses.hidden = false;

      if (rsvpCountSelect) {
        const matchingOption = Array.from(rsvpCountSelect.options).find(
          (opt) => opt.value === passLabel
        );
        if (matchingOption) {
          rsvpCountSelect.value = passLabel;
        }
      }
    }

    if (rsvpNameInput && !rsvpNameInput.value) {
      rsvpNameInput.value = rawGuestParam;
    }
  }

  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  /* =========================================================
     1. APERTURA DEL SOBRE DE INVITACIÓN
     ========================================================= */
  if (bgMusic) {
    bgMusic.volume = Number(musicVolume?.value ?? 0.75);
  }

  function updateMusicUI(isPlaying) {
    if (iconPlay) iconPlay.hidden = isPlaying;
    if (iconPause) iconPause.hidden = !isPlaying;
    if (musicPlayLabel) {
      musicPlayLabel.textContent = isPlaying ? 'Reproduciendo · Toca para pausar' : 'Pausado · Toca para reproducir';
    }
    if (musicPlayBtn) musicPlayBtn.classList.toggle('is-playing', isPlaying);
    if (equalizer) equalizer.classList.toggle('is-playing', isPlaying);
    if (floatingDisc) floatingDisc.classList.toggle('is-playing', isPlaying);
    if (floatingStatus) floatingStatus.textContent = isPlaying ? 'Reproduciendo' : 'Pausado';
  }

  function tryPlayMusic() {
    if (!bgMusic) return;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => updateMusicUI(true))
        .catch(() => updateMusicUI(false));
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      tryPlayMusic();
    } else {
      bgMusic.pause();
      updateMusicUI(false);
    }
  }

  openEnvelopeBtn?.addEventListener('click', () => {
    envelopeGate.classList.add('is-opening');
    document.body.classList.remove('gate-active');
    invitationMain.hidden = false;
    floatingPlayer.hidden = false;

    window.scrollTo({ top: 0, behavior: 'instant' });
    tryPlayMusic();

    setTimeout(() => {
      envelopeGate.style.display = 'none';
    }, 850);
  });

  musicPlayBtn?.addEventListener('click', toggleMusic);
  floatingToggleBtn?.addEventListener('click', toggleMusic);

  /* =========================================================
     2. CONTROLES DE PROGRESO Y VOLUMEN DE AUDIO
     ========================================================= */
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  bgMusic?.addEventListener('loadedmetadata', () => {
    if (musicDuration) musicDuration.textContent = formatTime(bgMusic.duration);
  });

  bgMusic?.addEventListener('timeupdate', () => {
    if (!bgMusic.duration) return;
    const progress = (bgMusic.currentTime / bgMusic.duration) * 100;
    if (musicSeek) musicSeek.value = String(progress);
    if (musicCurrentTime) musicCurrentTime.textContent = formatTime(bgMusic.currentTime);
    if (musicDuration) musicDuration.textContent = formatTime(bgMusic.duration);
  });

  bgMusic?.addEventListener('play', () => updateMusicUI(true));
  bgMusic?.addEventListener('pause', () => updateMusicUI(false));

  musicSeek?.addEventListener('input', () => {
    if (!bgMusic || !bgMusic.duration) return;
    bgMusic.currentTime = (Number(musicSeek.value) / 100) * bgMusic.duration;
  });

  musicVolume?.addEventListener('input', () => {
    if (!bgMusic) return;
    bgMusic.volume = Number(musicVolume.value);
  });

  /* =========================================================
     3. CUENTA REGRESIVA EN TIEMPO REAL (25 DE DICIEMBRE)
     ========================================================= */
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const statusEl = document.getElementById('countdown-status');

  function getTargetChristmasDate() {
    const now = new Date();
    const year = now.getFullYear();
    // 25 de diciembre a las 10:00 AM hora de Bolivia (UTC-4)
    const targetThisYear = new Date(`${year}-12-25T10:00:00-04:00`);
    const endOfChristmasDay = new Date(`${year}-12-25T23:59:59-04:00`);

    if (now > endOfChristmasDay) {
      return new Date(`${year + 1}-12-25T10:00:00-04:00`);
    }
    return targetThisYear;
  }

  const targetDate = getTargetChristmasDate();

  function updateCountdown() {
    const now = new Date();
    const diff = targetDate.getTime() - now.getTime();

    if (diff <= 0) {
      if (daysEl) daysEl.textContent = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minutesEl) minutesEl.textContent = '00';
      if (secondsEl) secondsEl.textContent = '00';
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = '¡Hoy celebramos con alegría la Fiesta del Niño en Zudañez!';
      }
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =========================================================
     4. CONFIRMACIÓN POR WHATSAPP (+591 73416903)
     ========================================================= */
  rsvpForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameInput = document.getElementById('guest-name');
    const countSelect = document.getElementById('guest-count');
    const noteInput = document.getElementById('guest-note');

    const guestName = nameInput?.value.trim() || 'Invitado';
    const guestCount = countSelect?.value || '1 persona';
    const guestNote = noteInput?.value.trim();

    let message =
      `🎄 *Confirmación - Misa al Niño Jesús* 🎄\n` +
      `Hola *Mirza Salinas Castillo* (La agrupación Zudañences de Corazón ❤️),\n` +
      `Confirmo con mucha alegría nuestra asistencia para este *Viernes 25 de diciembre de 2026* en Zudáñez:\n\n` +
      `👤 *Nombre:* ${guestName}\n` +
      `👥 *Asistentes:* ${guestCount}\n` +
      `⛪ *Misa:* Hrs. 10:00 am — Templo San Juan Bautista\n` +
      `📍 *Recepción:* Salón de eventos Copa, Zona 5`;

    if (guestNote) {
      message += `\n💌 *Mensaje:* ${guestNote}`;
    }

    const whatsappUrl = `https://wa.me/59173416903?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  });

  /* =========================================================
     5. COMPARTIR INVITACIÓN GENERAL (SIN MEZCLAR NOMBRES)
     ========================================================= */
  function getCleanPublicUrl() {
    try {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.search = '';
      cleanUrl.hash = '';
      return cleanUrl.toString();
    } catch {
      return window.location.href.split('?')[0].split('#')[0];
    }
  }

  shareBtn?.addEventListener('click', async () => {
    const publicUrl = getCleanPublicUrl();
    const shareData = {
      title: 'Invitación — La agrupación Zudañences de Corazón ❤️',
      text: 'Te invitamos a compartir la Misa al Niño Jesús este Viernes 25 de diciembre de 2026 a hrs. 10:00 am en el Templo San Juan Bautista, Zudáñez. Recepción en el Salón de eventos Copa (Zona 5) junto al grupo Zuyawar.',
      url: publicUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Usuario canceló o navegador no lo completó
      }
    }

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(publicUrl);
        showToast('Enlace de invitación copiado al portapapeles');
        return;
      } catch {
        // Fallback
      }
    }

    showToast('Copia la dirección de esta página para compartirla');
  });

  /* =========================================================
     6. PARTÍCULAS SUAVES DE NIEVE Y DESTELLOS DORADOS
     ========================================================= */
  const canvas = document.getElementById('snow-canvas');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const particles = [];
    const particleCount = 42;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    for (let i = 0; i < particleCount; i++) {
      const isGold = i % 3 === 0;
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.4 + 1,
        speedY: Math.random() * 0.65 + 0.25,
        speedX: (Math.random() - 0.5) * 0.4,
        alpha: Math.random() * 0.42 + 0.18,
        color: isGold ? '201, 155, 49' : '255, 253, 244'
      });
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX;
        if (p.y > canvas.height + 5) {
          p.y = -5;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 5) p.x = -5;
        if (p.x < -5) p.x = canvas.width + 5;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(animateParticles);
    }

    requestAnimationFrame(animateParticles);
  }
});
