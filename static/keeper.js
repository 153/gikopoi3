
class SilentAudioKeeper {
  constructor() {
    this.audio = null;
    this.active = false;
    this.audioUrl = null;
    // True between start() and stop(): the OS may pause the audio in the
    // meantime (another app takes the audio focus, a phone call...), and
    // ensurePlaying() restarts it when the user comes back.
    this.wanted = false;
  }

  // Only phones and tablets suspend background pages aggressively enough to
  // drop the connection; on desktop the silent audio would only add a
  // "playing audio" icon to the tab.
  static isNeeded() {
    return !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  }

  _createSilentWavUrl() {
    const duration = 30;
    const sampleRate = 8000;
    const channels = 1;
    const bitsPerSample = 16;

    const dataSize = duration * sampleRate * channels * 2;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeString = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    // RIFF header
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, 'WAVE');

    // Format chunk
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * channels * 2, true);
    view.setUint16(32, channels * 2, true);
    view.setUint16(34, bitsPerSample, true);

    // Silent audio data
    writeString(36, 'data');
    view.setUint32(40, dataSize, true);

    this.audioUrl = URL.createObjectURL(
      new Blob([buffer], { type: 'audio/wav' })
    );

    return this.audioUrl;
  }

  _initAudio() {
    if (this.audio) return this.audio;

    this.audio = new Audio(this._createSilentWavUrl());
    this.audio.loop = true;
    this.audio.autoplay = false;
    this.audio.muted = false;
    this.audio.setAttribute('playsinline', 'true');
    this.audio.addEventListener('pause', () => { this.active = false; });

    return this.audio;
  }

  async autoStart() {
    const success = await this.start();

    if (!success) {
      console.warn(
        '[SilentAudioKeeper] Autoplay blocked by browser. Queued for first touch/click.'
      );
      this._enableOnFirstGesture();
    }
  }

  async start() {
    this.wanted = true;
    try {
      const audio = this._initAudio();
      await audio.play();

      this.active = true;
      if ('mediaSession' in navigator && window.MediaMetadata)
        navigator.mediaSession.metadata = new MediaMetadata({ title: document.title || 'Gikopoi' });

      console.log('[SilentAudioKeeper] Background audio active.');

      return true;
    } catch (err) {
      this.active = false;
      return false;
    }
  }

  _enableOnFirstGesture() {
    const handleGesture = async () => {
      const success = await this.start();

      if (success) {
        window.removeEventListener('click', handleGesture);
        window.removeEventListener('touchstart', handleGesture);
        window.removeEventListener('pointerdown', handleGesture);
      }
    };

    window.addEventListener('click', handleGesture, { once: true });
    window.addEventListener('touchstart', handleGesture, { once: true });
    window.addEventListener('pointerdown', handleGesture, { once: true });
  }

  // Call when the user comes back to the page: restarts the audio if the OS
  // paused it while the page was in the background.
  async ensurePlaying() {
    if (this.wanted && !this.active)
      return this.start();
    return this.active;
  }

  stop() {
    this.wanted = false;
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.active = false;

      console.log('[SilentAudioKeeper] Background audio stopped.');
    }
  }

  isActive() {
    return this.active;
  }
}
