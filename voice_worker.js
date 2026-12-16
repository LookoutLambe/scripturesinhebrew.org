/* voice_worker.js — the read-aloud's own voice, run off the page's thread.

   "Michael" is a Piper VITS model trained for Phonikud (Kolani et al.,
   Interspeech 2026), published at huggingface.co/Phonikud/phonikud-tts-checkpoints
   under a NON-COMMERCIAL licence. It reads phonemes, not letters: read_aloud.js
   turns the transliteration line under each word into IPA (ipaOf) and sends
   the ids here. ONNX Runtime runs it in WebAssembly, one thread — more would
   need cross-origin isolation headers, which GitHub Pages cannot send.

   THE MODEL IS FETCHED ONCE AND KEPT. It is 63.5 MB, pinned to one commit of
   the repository so it can never change under us, and stored in the Cache API
   (CACHE below), so a second visit starts at once and the reading works on a
   plane. Change MODEL or the voice and bump CACHE together.

   Messages in:  {type:'load'}  {type:'synth', id, ids, syms, scale, stretch}
   Messages out: {type:'progress', got, total}  {type:'ready'}
                 {type:'audio', id, pcm, rate}  {type:'error', id?, message}

   TWO WAYS IN. On the website this file IS the worker: new Worker(url). In
   the iPhone app the pages are file: URLs and WebKit refuses a worker from a
   file ("The operation is insecure"), so there the page loads this file as an
   ordinary <script>, which only hands over its own source
   (window.SW_VOICE_WORKER_SRC), and read_aloud.js starts the worker from
   that in memory — a Blob worker, which WebKit allows. The code is the same
   either way: it is all inside swVoiceWorker(). */
function swVoiceWorker() {
'use strict';

var ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/';
var MODEL = 'https://huggingface.co/Phonikud/phonikud-tts-checkpoints/resolve/' +
            'ff64ba389a3833c49a85c58fc51a7060a6984b87/michael.onnx';
var CACHE = 'sw-voice-michael-1';
var RATE = 22050;                 /* model.config.json audio.sample_rate */
var NOISE = 0.667;               /* model.config.json inference, as trained */
/* NO RANDOM TIMING. The trained noise_w (0.8) draws every sound's length at
   random, and on a short phrase the draw goes wild: a lone שׁוּבוּ (1 Ne 1:4)
   came out anywhere from 0.6 to 2.6 s, stuttering, and 9 of 1 Nephi 1's 106
   phrases stumbled now and then. At 0 the lengths are the model's own
   expectation: none of 530 trials stumbled. Not the stress marks: with them
   removed the lone word stumbled just as often (user, 2026-10-23). */
var NOISE_W = 0;

/* THE HE IS BREATHED HERE, BY THE MODEL'S OWN CLOCK. Michael says no [h]:
   measured over every he of the Book of Mormon (2026-11-02), the model gives
   the he's frames the loudness and voicing of the vowels round it, with no
   breath noise at all, and dips the voice only where the two vowels differ
   enough on their own: e-h-u 17 dB (יְהוּדָה, which the user hears), e-h-a
   2 dB (וְהָיָה), a-h-a nothing (אַבְרָהָם), the article after a word
   nothing (כִּי הַשָּׁמַיִם); a word-initial he it fills with the vowel begun
   early (כִּי הוּא was "ki u", הוּא "u"). No symbol changes that: h, hh, hʰ,
   ɦ, hː, ħ all come out the same. So the he is made here, two ways, as the
   line writes it (read_aloud.js said):
     hh, BETWEEN VOWELS, is the voiced he [ɦ]: over its frames the voice dips
       12 dB and a breath 18 dB under the vowel is laid in, faded in and out,
       the way יְהוּדָה already sounds. Chosen by ear 2026-11-02 from breath
       alone, dip alone and dip-with-breath ("dip_breath").
     hʰ, AT THE START OF A WORD, AGAINST A CONSONANT, OR FINAL WITH MAPPIQ, is
       the voiceless he [h]: the voice over the whole run is taken out (OFF),
       since it is only the vowel started early, and a louder, brighter breath
       (BREATH, pre-emphasised by TILT so it is a breath and not a hum) fills
       the frames against the vowel and runs BLEED frames into the vowel's
       onset, as a real [h] does. Chosen by ear 2026-11-02 on כִּי הוּא, הוּא,
       הִנֵּה הוּא הָאֱלֹהִים and יִהְיוּ לָהֶם: of 12, 8 and 4 dB under the
       vowel the user took 12 ("2_hinne_hu_haelohim_A_breath12").
   The breath is that vowel whispered: white noise through its own LPC
   envelope. A word-initial he takes the space before it; a breath is at most
   CAP frames, the part against the vowel it whispers.
   To know WHERE those frames are, the model is asked for its own timing: its
   duration node (DUR below, one frame count per input token, as the graph
   computes it before the decoder) is spliced into the graph's outputs at load
   (withDurations: 24 bytes of protobuf), so the same pinned file serves and
   the cache keeps it exactly as downloaded. The page sends the symbols beside
   the ids (syms) so a he and a vowel can be told apart; without them, or if
   the splice fails, the voice plays as the model made it. */
var DUR = '/Ceil_output_0', HOP = 256, VOWELS = 'aeiouɪ';
var FLOOR = Math.pow(10, -12 / 20);   /* voiced he: what is left of the voice at the bottom of the dip */
var LEVEL = Math.pow(10, -18 / 20);   /* voiced he: the breath, against the vowel it whispers */
var OFF = Math.pow(10, -40 / 20);     /* voiceless he: what is left of the voice over the whole run */
var BREATH = Math.pow(10, -12 / 20);  /* voiceless he: the breath, against the vowel it whispers */
var TILT = 0.9;                       /* voiceless he: pre-emphasis of the breath, y[t] -= TILT * y[t-1] */
var BLEED = 2;                        /* voiceless he: frames of breath carried into the vowel's onset */
var CAP = 6;                          /* frames of breath at most (70 ms at the model's pace) */
function uvarint(b, at) { var v = 0, m = 1, c; do { c = b[at++]; v += (c & 127) * m; m *= 128; } while (c & 128); return [v, at]; }
function varintBytes(v) { var out = []; while (v >= 128) { out.push((v % 128) | 128); v = Math.floor(v / 128); } out.push(v); return out; }
/* the model's bytes with its duration node among the graph's outputs */
function withDurations(buf) {
  var b = new Uint8Array(buf), at = 0, r, field, wt, lenAt, len, dataAt, k;
  while (at < b.length) {
    r = uvarint(b, at); at = r[1]; field = Math.floor(r[0] / 8); wt = r[0] & 7;
    if (wt === 0) at = uvarint(b, at)[1];
    else if (wt === 1) at += 8;
    else if (wt === 5) at += 4;
    else if (wt === 2) {
      lenAt = at; r = uvarint(b, at); len = r[0]; dataAt = r[1];
      if (field === 7) {                                     /* ModelProto.graph */
        var name = []; for (k = 0; k < DUR.length; k++) name.push(DUR.charCodeAt(k));
        /* ValueInfoProto{ name, type{ tensor_type{ elem_type: FLOAT } } }, one more GraphProto.output (field 12) */
        var info = [10, name.length].concat(name, [18, 4, 10, 2, 8, 1]);
        var entry = [98, info.length].concat(info);
        var newLen = varintBytes(len + entry.length);
        var out = new Uint8Array(b.length - (dataAt - lenAt) + newLen.length + entry.length), o = 0;
        out.set(b.subarray(0, lenAt), o); o += lenAt;
        out.set(newLen, o); o += newLen.length;
        out.set(b.subarray(dataAt, dataAt + len), o); o += len;
        out.set(entry, o); o += entry.length;
        out.set(b.subarray(dataAt + len), o);
        return out;
      }
      at = dataAt + len;
    } else throw new Error('protobuf wire type ' + wt);
  }
  throw new Error('no graph in the model');
}
function rms(x, a, b) { var e = 0, i; for (i = a; i < b; i++) e += x[i] * x[i]; return Math.sqrt(e / Math.max(1, b - a)); }
/* Levinson-Durbin: the all-pole envelope A[0..p] of x[a..b), Hann-windowed */
function lpc(x, a, b, p) {
  var n = b - a, s = new Float64Array(n), r = new Float64Array(p + 1), A = new Float64Array(p + 1), t = new Float64Array(p + 1), i, j, k, acc, err;
  if (n < 64) return null;
  for (i = 0; i < n; i++) s[i] = x[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)));
  for (k = 0; k <= p; k++) { acc = 0; for (i = k; i < n; i++) acc += s[i] * s[i - k]; r[k] = acc; }
  if (!(r[0] > 0)) return null;
  r[0] *= 1.0001; A[0] = 1; err = r[0];
  for (i = 1; i <= p; i++) {
    acc = r[i]; for (j = 1; j < i; j++) acc += A[j] * r[i - j];
    k = -acc / err;
    for (j = 0; j <= i; j++) t[j] = A[j];
    for (j = 1; j < i; j++) A[j] = t[j] + k * t[i - j];
    A[i] = k; err *= (1 - k * k); if (!(err > 0)) return null;
  }
  return A;
}
/* white noise through 1/A(z): the vowel whispered, n samples, the same every time for one seed */
function whisper(A, n, seed) {
  var p = A.length - 1, y = new Float32Array(n), s = seed >>> 0, i, j, e, v;
  for (i = 0; i < n; i++) {
    s = (s * 1664525 + 1013904223) >>> 0; e = s / 4294967296 - 0.5;
    s = (s * 1664525 + 1013904223) >>> 0; e += s / 4294967296 - 0.5;
    v = e; for (j = 1; j <= p && j <= i; j++) v -= A[j] * y[i - j];
    y[i] = v;
  }
  return y;
}
/* every he of the phrase, in place: syms one per input token, dur its frames */
function breathe(pcm, syms, dur) {
  var sp = [], at = 0, i, j, k, m, q, f, start, end, after, before, src, voiceless, a0, a, b, bb, bl, seg, sa, sb, A, w, wr, g, L, t, env, floor, lvl;
  for (i = 0; i < syms.length; i++) { f = dur[i] || 0; sp.push({ s: syms[i], a: at * HOP, b: (at + f) * HOP }); at += f; }
  if (at * HOP !== pcm.length) return pcm;                 /* not this audio's clock */
  function he(s) { return s === 'h' || s === 'ʰ'; }
  i = 0;
  while (i < sp.length) {
    if (!he(sp[i].s)) { i++; continue; }
    j = i;
    while (j < sp.length && (he(sp[j].s) || (sp[j].s === '_' && j + 1 < sp.length && he(sp[j + 1].s)))) j++;
    end = j; if (end < sp.length && sp[end].s === '_') end++;
    start = i;
    if (i >= 2 && sp[i - 2].s === ' ' && sp[i - 1].s === '_') start = i - 2;   /* a word-initial he takes the space before it */
    voiceless = false; for (q = i; q < j; q++) if (sp[q].s === 'ʰ') voiceless = true;
    k = end; while (k < sp.length && (sp[k].s === '_' || sp[k].s === 'ˈ')) k++;
    after = k < sp.length && VOWELS.indexOf(sp[k].s) >= 0 ? sp[k] : null;
    m = i - 1; while (m >= 0 && (sp[m].s === '_' || sp[m].s === 'ˈ' || sp[m].s === ' ')) m--;
    before = m >= 0 && VOWELS.indexOf(sp[m].s) >= 0 ? sp[m] : null;
    src = after || before;
    i = j;
    if (!src) continue;
    a0 = sp[start].a; b = sp[end - 1].b;
    if (b - a0 < 64) continue;
    seg = Math.min(Math.round(RATE * 0.03), src.b - src.a); sa = after ? src.a : src.b - seg; sb = sa + seg;
    A = lpc(pcm, sa, sb, 16); if (!A) continue;
    /* the breath sits against the vowel it whispers: the run's end when the vowel follows, its start when it precedes */
    a = a0; bb = b;
    if (after) { if (b - a > CAP * HOP) a = b - CAP * HOP; } else if (b - a > CAP * HOP) bb = a + CAP * HOP;
    bl = (voiceless && after) ? Math.min(BLEED * HOP, src.b - src.a) : 0;
    w = whisper(A, bb - a + bl + 2 * HOP, a);
    if (voiceless) for (t = w.length - 1; t > 0; t--) w[t] -= TILT * w[t - 1];
    wr = rms(w, 0, w.length); if (!(wr > 0)) continue;
    floor = voiceless ? OFF : FLOOR; lvl = voiceless ? BREATH : LEVEL;
    g = rms(pcm, sa, sb) * lvl / wr;
    if (voiceless) {                                         /* the voice goes: it was only the vowel begun early */
      for (t = a0; t < b; t++) { env = Math.min(1, (t - a0) / HOP, (b - 1 - t) / HOP); pcm[t] *= 1 - (1 - floor) * env; }
    }
    L = bb - a;
    for (t = 0; t < L; t++) {
      env = Math.min(1, t / (L * 0.25), (voiceless && after) ? 1 : (L - 1 - t) / (L * 0.25));
      pcm[a + t] = pcm[a + t] * (voiceless ? 1 : 1 - (1 - floor) * env) + w[t + HOP] * g * env;
    }
    for (t = 0; t < bl; t++) { env = 1 - t / bl; pcm[bb + t] += w[L + t + HOP] * g * env * env; }
  }
  return pcm;
}

importScripts(ORT + 'ort.wasm.min.js');
ort.env.wasm.wasmPaths = ORT;
ort.env.wasm.numThreads = 1;

var session = null, loading = null;

/* The bytes of the model: from the cache, or from the network with progress. */
function modelBytes() {
  var cacheP = (self.caches ? caches.open(CACHE) : Promise.resolve(null)).catch(function () { return null; });
  return cacheP.then(function (cache) {
    return (cache ? cache.match(MODEL) : Promise.resolve(null)).then(function (hit) {
      if (hit) return hit.arrayBuffer();
      return fetch(MODEL, { mode: 'cors' }).then(function (res) {
        if (!res.ok) throw new Error('voice download failed: HTTP ' + res.status);
        var total = +res.headers.get('content-length') || 63516050;
        if (!res.body || !res.body.getReader) {
          return res.arrayBuffer().then(function (buf) { return keep(cache, buf); });
        }
        var reader = res.body.getReader(), parts = [], got = 0, lastSent = 0;
        return (function pump() {
          return reader.read().then(function (r) {
            if (r.done) {
              var buf = new Uint8Array(got), at = 0;
              for (var i = 0; i < parts.length; i++) { buf.set(parts[i], at); at += parts[i].length; }
              return keep(cache, buf.buffer);
            }
            parts.push(r.value); got += r.value.length;
            if (got - lastSent > 524288) { lastSent = got; postMessage({ type: 'progress', got: got, total: total }); }
            return pump();
          });
        })();
      });
    });
  });
}
function keep(cache, buf) {
  if (!cache) return buf;
  return cache.put(MODEL, new Response(buf.slice(0), { headers: { 'Content-Type': 'application/octet-stream' } }))
    .then(function () { return buf; }, function () { return buf; });   /* a full disk is not an error */
}

function load() {
  if (loading) return loading;
  loading = modelBytes().then(function (buf) {
    var opts = { executionProviders: ['wasm'] };
    return new Promise(function (res) { res(withDurations(buf)); })
      .then(function (bytes) { return ort.InferenceSession.create(bytes, opts); })
      .catch(function () { return ort.InferenceSession.create(new Uint8Array(buf), opts); });   /* then without its clock: no breath */
  }).then(function (s) { session = s; postMessage({ type: 'ready' }); return s; });
  loading.catch(function (e) { loading = null; postMessage({ type: 'error', message: String(e && e.message || e) }); });
  return loading;
}

/* SLOWER WITHOUT SMEARING. The model speaks near its own pace (read_aloud.js
   MODEL_LENGTH) and the audio is slowed here by `rate` with its pitch kept:
   WSOLA, 30 ms Hann windows overlapped by half, each taken from wherever in
   an 8 ms neighbourhood it best continues the one before, so a voiced sound
   repeats whole periods instead of tearing. */
function slow(x, rate) {
  var W = Math.round(RATE * 0.030) & ~1, H = W >> 1, tol = Math.round(RATE * 0.008);
  var win = new Float32Array(W), i, j;
  for (i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (W - 1));
  var outLen = Math.floor(x.length * rate);
  var y = new Float32Array(outLen + W), norm = new Float32Array(outLen + W);
  var xp = new Float32Array(x.length + 2 * W + 2 * tol);
  xp.set(x, tol);
  for (var k = 0, prev = -1; ; k++) {
    var outAt = k * H, ideal = Math.floor(outAt / rate) + tol;
    if (ideal >= x.length + tol || outAt + W > y.length) break;   /* the input is used up */
    var best = ideal;
    if (prev >= 0) {
      var bestV = -Infinity, from = prev + H;
      for (var c = ideal - tol; c <= ideal + tol; c += 2) {
        var v = 0;
        for (j = 0; j < W; j++) v += xp[c + j] * xp[from + j];
        if (v > bestV) { bestV = v; best = c; }
      }
    }
    for (j = 0; j < W; j++) { y[outAt + j] += xp[best + j] * win[j]; norm[outAt + j] += win[j]; }
    prev = best;
  }
  var out = new Float32Array(outLen);
  for (i = 0; i < outLen; i++) out[i] = norm[i] > 1e-3 ? y[i] / norm[i] : 0;
  return out;
}

function synth(id, ids, syms, scale, stretch) {
  return load().then(function (s) {
    var input = new ort.Tensor('int64', BigInt64Array.from(ids.map(function (n) { return BigInt(n); })), [1, ids.length]);
    var lengths = new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]);
    var scales = new ort.Tensor('float32', Float32Array.from([NOISE, scale, NOISE_W]), [3]);
    return s.run({ input: input, input_lengths: lengths, scales: scales });
  }).then(function (out) {
    var pcm = new Float32Array(out.output.data);        /* a copy we may transfer */
    if (out[DUR] && syms && syms.length === ids.length) pcm = breathe(pcm, syms, out[DUR].data);
    if (stretch > 1.01) pcm = slow(pcm, stretch);
    postMessage({ type: 'audio', id: id, pcm: pcm, rate: RATE }, [pcm.buffer]);
  }).catch(function (e) {
    postMessage({ type: 'error', id: id, message: String(e && e.message || e) });
  });
}

self.onmessage = function (e) {
  var m = e.data || {};
  if (m.type === 'load') load();
  else if (m.type === 'synth') synth(m.id, m.ids, m.syms || null, m.scale || 1, m.stretch || 1);
};
}

if (typeof importScripts === 'function') swVoiceWorker();            /* a worker: run */
else window.SW_VOICE_WORKER_SRC = '(' + swVoiceWorker + ')();';      /* a page: hand over */
