"use strict";
const sound = {
  muted: false,
  start() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    if (!window.AudioContext) return;
    const a = (this.ctx = new AudioContext());
    this.master = a.createGain();
    this.master.gain.value = this.muted ? 0 : 0.42;
    this.master.connect(a.destination);
    for (const key of ["fx", "air", "ui"]) {
      this[key] = a.createGain();
      this[key].connect(this.master);
    }
    const b = (this.buffer = a.createBuffer(1, a.sampleRate * 4, a.sampleRate));
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.wind = a.createBiquadFilter();
    this.wind.frequency.value = 530;
    const n = a.createBufferSource();
    n.buffer = b;
    n.loop = true;
    n.connect(this.wind);
    this.wind.connect(this.air);
    this.air.gain.value = 0.14;
    n.start();
  },
  toggle() {
    this.muted = !this.muted;
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.02);
  },
  play(event) {
    const a = this.ctx;
    if (!a || this.muted) return;
    const t = a.currentTime;
    if (event === "fold") {
      const n = a.createBufferSource(),
        filter = a.createBiquadFilter(),
        g = a.createGain();
      n.buffer = this.buffer;
      n.connect(filter);
      filter.connect(g);
      g.connect(this.fx);
      filter.frequency.setValueAtTime(120, t);
      filter.frequency.exponentialRampToValueAtTime(3800, t + 0.45);
      g.gain.setValueAtTime(0.01, t);
      g.gain.linearRampToValueAtTime(0.58, t + 0.32);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.93);
      n.start();
      n.stop(t + 1);
      this.air.gain.setValueAtTime(0.03, t);
      this.air.gain.linearRampToValueAtTime(0.14, t + 1);
    }
    const step = event === "step";
    const notes = {
      fold: [147, 220, 440, 659],
      reward: [523, 659, 784, 1046],
      ride: [330, 494],
      step: [95 + Math.random() * 40],
    }[event] || [580];
    notes.forEach((hz, i) => {
      const o = a.createOscillator(),
        g = a.createGain(),
        start = t + i * 0.104;
      o.type = "triangle";
      o.frequency.value = hz;
      o.connect(g);
      g.connect(step ? this.fx : this.ui);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(step ? 0.053 : 0.16, start + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, start + (step ? 0.09 : 0.62));
      o.start(start);
      o.stop(start + 0.66);
    });
  },
};
