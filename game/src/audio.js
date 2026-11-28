// Every sound and the music are synthesized here with WebAudio: no audio files, no network.
// The context starts on the first user gesture (a browser rule), so ensure() is called from
// input handlers; until then every play call is a silent no-op.

const MUSIC = {
  // A cheerful autumn run: 16 eighth-notes a bar, two bars, then repeat.
  tempo: 132,
  lead: [
    523, 0, 659, 784, 880, 784, 659, 523,
    587, 0, 698, 880, 784, 698, 659, 0,
  ],
  bass: [131, 0, 165, 0, 196, 0, 165, 0, 131, 0, 165, 0, 196, 247, 196, 0],
};

export function createSound() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;
  let nextNoteTime = 0;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') void ctx.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return false;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  /** A short oscillator blip: the building block of every effect. */
  function blip(freq, endFreq, duration, type, volume, when = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function startMusic() {
    if (!ctx || musicTimer !== null) return;
    musicStep = 0;
    nextNoteTime = ctx.currentTime + 0.1;
    const stepSeconds = 60 / MUSIC.tempo / 2;
    musicTimer = window.setInterval(() => {
      if (muted) {
        nextNoteTime = Math.max(nextNoteTime, ctx.currentTime + 0.05);
        return;
      }
      while (nextNoteTime < ctx.currentTime + 0.25) {
        const i = musicStep % 16;
        const lead = MUSIC.lead[i];
        const bass = MUSIC.bass[i];
        if (lead) blip(lead, lead, stepSeconds * 0.9, 'triangle', 0.5, nextNoteTime - ctx.currentTime);
        if (bass) blip(bass, bass, stepSeconds * 0.95, 'sine', 0.9, nextNoteTime - ctx.currentTime);
        musicStep += 1;
        nextNoteTime += stepSeconds;
      }
    }, 90);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    ensure,
    startMusic,
    stopMusic,
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    /** The turkey's hop: a quick rising chirp. */
    jump() {
      blip(320, 640, 0.14, 'square', 0.18);
    },
    /** A corn cob picked up: two bright dings. */
    corn() {
      blip(880, 880, 0.09, 'sine', 0.3);
      blip(1318, 1318, 0.12, 'sine', 0.25, 0.07);
    },
    /** A stumble into an obstacle: a low thud. */
    thud() {
      blip(160, 60, 0.22, 'sawtooth', 0.35);
    },
    /** The farmer's grab: a descending sting. */
    caught() {
      blip(392, 392, 0.16, 'sawtooth', 0.3);
      blip(330, 330, 0.16, 'sawtooth', 0.3, 0.15);
      blip(262, 131, 0.5, 'sawtooth', 0.3, 0.3);
    },
    /** The escape: a rising fanfare. */
    fanfare() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((freq, i) => blip(freq, freq, 0.22, 'triangle', 0.35, i * 0.11));
    },
    /** A button pressed: a soft tick. */
    tick() {
      blip(700, 700, 0.05, 'sine', 0.15);
    },
    /** The turkey's gobble: two low, quick honks when the run begins. */
    gobble() {
      blip(220, 180, 0.09, 'square', 0.2);
      blip(260, 200, 0.12, 'square', 0.2, 0.1);
    },
  };
}
