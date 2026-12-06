(() => {
    'use strict';

    const LOCAL_TRACKS = [
        {
            title: 'Bhool Bhulaiyaa 2 Title Track',
            meta: 'Local audio · 128 kbps MP3',
            source: './songs/Bhool Bhulaiyaa 2 Title Track (Mr-Jat.in).mp3',
            accent: '#f43f5e',
            ambient: ['rgba(244, 63, 94, 0.24)', 'rgba(251, 146, 60, 0.17)']
        },
        {
            title: 'Kudi Nu Nachne De',
            meta: 'Angrezi Medium · Local audio',
            source: './songs/Kudi Nu Nachne De Angrezi Medium.mp3',
            accent: '#a78bfa',
            ambient: ['rgba(167, 139, 250, 0.24)', 'rgba(236, 72, 153, 0.16)']
        },
        {
            title: 'Raanjhan',
            meta: 'Do Patti · Local audio',
            source: './songs/Raanjhan Do Patti.mp3',
            accent: '#38bdf8',
            ambient: ['rgba(56, 189, 248, 0.24)', 'rgba(45, 212, 191, 0.16)']
        },
        {
            title: 'Selfie Le Le Re',
            meta: 'Bajrangi Bhaijaan · Local audio',
            source: './songs/Selfie Le Le Re Bajrangi Bhaijaan.mp3',
            accent: '#fb923c',
            ambient: ['rgba(251, 146, 60, 0.24)', 'rgba(244, 63, 94, 0.15)']
        },
        {
            title: 'Summer',
            meta: 'Marshmellow · Local audio',
            source: './songs/Summer - Marshmellow.mp3',
            accent: '#2dd4bf',
            ambient: ['rgba(45, 212, 191, 0.24)', 'rgba(59, 130, 246, 0.17)']
        }
    ];

    const FADE_MS = 420;
    const tracks = [...LOCAL_TRACKS];
    const els = {
        ambientArt: document.querySelector('#ambient-art'),
        audio: document.querySelector('#audio'),
        current_time: document.querySelector('#current-time'),
        duration_time: document.querySelector('#duration-time'),
        featured_art: document.querySelector('#featured-art'),
        featured_play: document.querySelector('#featured-play'),
        immersive_button: document.querySelector('#immersive-button'),
        mute_button: document.querySelector('#mute-button'),
        next_button: document.querySelector('#next-button'),
        playback_status: document.querySelector('#playback-status'),
        player_art: document.querySelector('#player-art'),
        player_meta: document.querySelector('#player-meta'),
        player_title: document.querySelector('#player-title'),
        play_button: document.querySelector('#play-button'),
        previous_button: document.querySelector('#previous-button'),
        search_input: document.querySelector('#search-input'),
        search_link: document.querySelector('#search-link'),
        seek_slider: document.querySelector('#seek-slider'),
        song_list: document.querySelector('#song-list'),
        stream_form: document.querySelector('#stream-form'),
        stream_url: document.querySelector('#stream-url'),
        top_bar: document.querySelector('.top-bar'),
        track_count: document.querySelector('#track-count'),
        volume_slider: document.querySelector('#volume-slider')
    };

    let currentIndex = -1;
    let selectionToken = 0;
    let baseVolume = Number(els.volume_slider.value);
    let isMuted = false;
    let isChangingTrack = false;

    const rowIcon = `
        <svg class="row-play" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 7 8 5-8 5V7Z" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"></path>
        </svg>`;

    function formatTime(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
        const wholeSeconds = Math.floor(seconds);
        const minutes = Math.floor(wholeSeconds / 60);
        const remainder = String(wholeSeconds % 60).padStart(2, '0');
        return `${minutes}:${remainder}`;
    }

    function setStatus(message) {
        els.playback_status.textContent = message;
    }

    function setRangeProgress(input) {
        const min = Number(input.min) || 0;
        const max = Number(input.max) || 100;
        const value = Number(input.value) || 0;
        input.style.setProperty('--progress', `${((value - min) / (max - min)) * 100}%`);
    }

    function applyTrackAppearance(track) {
        const root = document.documentElement;
        root.style.setProperty('--accent', track.accent);
        root.style.setProperty('--ambient-a', track.ambient[0]);
        root.style.setProperty('--ambient-b', track.ambient[1]);

        const cover = els.ambientArt.currentSrc || els.ambientArt.src;
        els.ambientArt.src = cover;
        els.player_art.src = cover;
        els.featured_art.src = cover;
    }

    function updatePlayerDetails() {
        const track = tracks[currentIndex];
        if (!track) return;

        els.player_title.textContent = track.title;
        els.player_meta.textContent = track.meta;
        document.title = `${track.title} · Commencable Music`;
        applyTrackAppearance(track);
    }

    function createTrackRow(track, index) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        const number = document.createElement('span');
        const copy = document.createElement('span');
        const title = document.createElement('span');
        const meta = document.createElement('span');

        button.type = 'button';
        button.className = 'track-row';
        button.dataset.index = String(index);
        button.setAttribute('aria-label', `Play ${track.title}`);

        number.className = 'track-index';
        number.textContent = String(index + 1).padStart(2, '0');

        copy.className = 'track-copy';
        title.className = 'track-title';
        title.textContent = track.title;
        meta.className = 'track-meta';
        meta.textContent = track.meta;
        copy.append(title, meta);

        button.append(number, copy);
        button.insertAdjacentHTML('beforeend', rowIcon);
        button.addEventListener('click', () => selectTrack(index));

        item.append(button);
        return item;
    }

    function renderLibrary() {
        const query = els.search_input.value.trim().toLocaleLowerCase();
        const fragment = document.createDocumentFragment();

        tracks.forEach((track, index) => {
            const haystack = `${track.title} ${track.meta}`.toLocaleLowerCase();
            if (query && !haystack.includes(query)) return;
            const row = createTrackRow(track, index);
            if (index === currentIndex) {
                row.firstElementChild.classList.add('is-active');
                row.firstElementChild.setAttribute('aria-current', 'true');
            }
            fragment.append(row);
        });

        els.song_list.replaceChildren(fragment);
        els.track_count.textContent = `${tracks.length} ${tracks.length === 1 ? 'track' : 'tracks'}`;
    }

    function markActiveTrack() {
        els.song_list.querySelectorAll('.track-row').forEach((button) => {
            const isActive = Number(button.dataset.index) === currentIndex;
            button.classList.toggle('is-active', isActive);
            if (isActive) {
                button.setAttribute('aria-current', 'true');
                button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            } else {
                button.removeAttribute('aria-current');
            }
        });
    }

    function cancelFade(audio) {
        if (audio._fadeFrame) {
            cancelAnimationFrame(audio._fadeFrame);
            audio._fadeFrame = 0;
        }
    }

    function fadeAudio(audio, targetVolume, duration = FADE_MS) {
        cancelFade(audio);

        return new Promise((resolve) => {
            const startVolume = audio.volume;
            const startTime = performance.now();
            const safeDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : duration;

            const step = (now) => {
                const progress = Math.min((now - startTime) / safeDuration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                audio.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * eased));

                if (progress < 1) {
                    audio._fadeFrame = requestAnimationFrame(step);
                } else {
                    audio._fadeFrame = 0;
                    resolve();
                }
            };

            audio._fadeFrame = requestAnimationFrame(step);
        });
    }

    async function selectTrack(index) {
        if (index < 0 || index >= tracks.length) return;

        const token = ++selectionToken;
        isChangingTrack = true;
        currentIndex = index;
        markActiveTrack();
        updatePlayerDetails();
        setStatus(`Loading ${tracks[index].title}`);

        if (!els.audio.paused || els.audio.volume > 0) {
            await fadeAudio(els.audio, 0, Math.min(FADE_MS, 260));
            if (token !== selectionToken) return;
        }

        els.audio.pause();
        els.audio.src = tracks[index].source;
        els.audio.load();

        try {
            await els.audio.play();
        } catch (error) {
            if (token !== selectionToken) return;
            setStatus('Playback needs another tap to start');
            return;
        } finally {
            if (token === selectionToken) isChangingTrack = false;
        }

        if (token !== selectionToken) return;
        setStatus(`Now playing · ${tracks[index].title}`);
        await fadeAudio(els.audio, isMuted ? 0 : baseVolume, FADE_MS);
    }

    async function togglePlayback() {
        if (isChangingTrack) return;
        if (currentIndex < 0) {
            await selectTrack(0);
            return;
        }

        if (!els.audio.paused) {
            selectionToken += 1;
            els.play_button.classList.remove('is-playing');
            els.play_button.setAttribute('aria-pressed', 'false');
            els.play_button.setAttribute('aria-label', 'Play');
            setStatus('Pausing');
            await fadeAudio(els.audio, 0, Math.min(FADE_MS, 260));
            if (els.audio.paused) return;
            els.audio.pause();
            return;
        }

        try {
            if (els.audio.ended || els.audio.currentTime >= els.audio.duration) {
                els.audio.currentTime = 0;
            }
            await els.audio.play();
            await fadeAudio(els.audio, isMuted ? 0 : baseVolume, FADE_MS);
            setStatus(`Now playing · ${tracks[currentIndex].title}`);
        } catch (error) {
            setStatus('Playback needs another tap to start');
        }
    }

    function moveTrack(direction) {
        if (!tracks.length || isChangingTrack) return;
        const fallback = direction > 0 ? 0 : tracks.length - 1;
        const nextIndex = currentIndex < 0 ? fallback : (currentIndex + direction + tracks.length) % tracks.length;
        selectTrack(nextIndex);
    }

    function updateTimeline() {
        const duration = els.audio.duration;
        const current = els.audio.currentTime;
        els.current_time.textContent = formatTime(current);
        els.current_time.dateTime = `PT${Math.floor(current)}S`;
        els.duration_time.textContent = formatTime(duration);
        els.duration_time.dateTime = `PT${Math.floor(Number.isFinite(duration) ? duration : 0)}S`;

        if (Number.isFinite(duration) && duration > 0) {
            els.seek_slider.disabled = false;
            els.seek_slider.value = String(Math.round((current / duration) * 1000));
            els.seek_slider.setAttribute('aria-valuetext', `${formatTime(current)} of ${formatTime(duration)}`);
        }
        setRangeProgress(els.seek_slider);
    }

    function updatePlaybackState() {
        const isPlaying = !els.audio.paused && !els.audio.ended;
        els.play_button.classList.toggle('is-playing', isPlaying);
        els.play_button.setAttribute('aria-pressed', String(isPlaying));
        els.play_button.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
    }

    function setMuted(nextMuted) {
        isMuted = nextMuted;
        els.mute_button.setAttribute('aria-pressed', String(isMuted));
        els.mute_button.setAttribute('aria-label', isMuted ? 'Unmute' : 'Mute');
        els.volume_slider.style.opacity = isMuted ? '0.45' : '1';
        if (!els.audio._fadeFrame) {
            els.audio.volume = isMuted ? 0 : baseVolume;
        }
        setStatus(isMuted ? 'Muted' : `Volume ${Math.round(baseVolume * 100)}%`);
    }

    async function toggleImmersive() {
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            } else if (document.documentElement.requestFullscreen) {
                await document.documentElement.requestFullscreen();
            } else {
                document.body.classList.toggle('is-immersive');
            }
        } catch (error) {
            setStatus('Immersive mode is unavailable in this browser');
        }
    }

    els.featured_play.addEventListener('click', () => selectTrack(0));
    els.play_button.addEventListener('click', togglePlayback);
    els.previous_button.addEventListener('click', () => moveTrack(-1));
    els.next_button.addEventListener('click', () => moveTrack(1));
    els.immersive_button.addEventListener('click', toggleImmersive);
    document.querySelectorAll('.card[data-track-index]').forEach((card) => {
        card.addEventListener('click', () => selectTrack(Number(card.dataset.trackIndex)));
    });

    els.search_input.addEventListener('input', renderLibrary);
    els.search_link.addEventListener('click', () => els.search_input.focus());

    els.seek_slider.addEventListener('input', () => {
        const duration = els.audio.duration;
        if (!Number.isFinite(duration) || duration <= 0) return;
        els.audio.currentTime = (Number(els.seek_slider.value) / 1000) * duration;
        setRangeProgress(els.seek_slider);
    });

    els.volume_slider.addEventListener('input', () => {
        baseVolume = Number(els.volume_slider.value);
        isMuted = baseVolume === 0;
        els.mute_button.setAttribute('aria-pressed', String(isMuted));
        els.mute_button.setAttribute('aria-label', isMuted ? 'Unmute' : 'Mute');
        setRangeProgress(els.volume_slider);
        if (!els.audio._fadeFrame) els.audio.volume = baseVolume;
    });

    els.mute_button.addEventListener('click', () => setMuted(!isMuted));

    els.stream_form.addEventListener('submit', (event) => {
        event.preventDefault();
        const rawValue = els.stream_url.value.trim();

        let streamUrl;
        try {
            streamUrl = new URL(rawValue, window.location.href);
        } catch (error) {
            setStatus('Enter a valid audio URL');
            return;
        }

        if (!['http:', 'https:'].includes(streamUrl.protocol)) {
            setStatus('Only HTTP and HTTPS streams are supported');
            return;
        }

        const fileName = streamUrl.pathname.split('/').filter(Boolean).pop() || 'Online stream';
        let title;
        try {
            title = decodeURIComponent(fileName).replace(/\.[a-z0-9]+$/i, '');
        } catch (error) {
            title = fileName;
        }

        tracks.push({
            title: title || 'Online stream',
            meta: `Online stream · ${streamUrl.hostname}`,
            source: streamUrl.toString(),
            accent: '#1fdf64',
            ambient: ['rgba(31, 223, 100, 0.22)', 'rgba(59, 130, 246, 0.16)']
        });
        els.stream_url.value = '';
        renderLibrary();
        selectTrack(tracks.length - 1);
    });

    els.audio.addEventListener('loadedmetadata', updateTimeline);
    els.audio.addEventListener('durationchange', updateTimeline);
    els.audio.addEventListener('timeupdate', updateTimeline);
    els.audio.addEventListener('play', updatePlaybackState);
    els.audio.addEventListener('pause', updatePlaybackState);
    els.audio.addEventListener('ended', () => {
        updatePlaybackState();
        moveTrack(1);
    });
    els.audio.addEventListener('error', () => {
        if (currentIndex >= 0) setStatus('This stream could not be loaded');
    });

    document.addEventListener('fullscreenchange', () => {
        const isImmersive = Boolean(document.fullscreenElement);
        document.body.classList.toggle('is-immersive', isImmersive);
        els.immersive_button.setAttribute('aria-pressed', String(isImmersive));
        els.immersive_button.setAttribute('aria-label', isImmersive ? 'Exit immersive mode' : 'Enter immersive mode');
        els.immersive_button.querySelector('span').textContent = isImmersive ? 'Exit' : 'Immersive';
    });

    window.addEventListener('scroll', () => {
        els.top_bar.classList.toggle('is-scrolled', window.scrollY > 12);
    }, { passive: true });

    renderLibrary();
    setRangeProgress(els.seek_slider);
    setRangeProgress(els.volume_slider);
    updateTimeline();
})();
