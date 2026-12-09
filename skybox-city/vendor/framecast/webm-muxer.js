/* Vendored from framecast/webm-muxer.js @ bdf1eb90e03160ce7d4541f3042fa6c1d9664773; SHA-256 e1fa493b25df8b3a. */
"use strict";

/* framecast/webm-muxer.js — canonical WebM (Matroska) writer.

   Classic script. Self-registers as window.FramecastWebM so a vendored copy is
   a byte-identical copy with a stamp comment prepended; there is no build step
   and no `export` keyword to strip.

   Scope: writes a seekable WebM from already-encoded chunks. It does not
   encode, decode, or demux. Video is VP8, VP9, or AV1; audio is Opus. All
   output is buffered in memory and returned as one Blob, so peak memory is
   about the size of the finished file — fine for clip-length work, not for
   hour-long sources. Streaming to the File System Access API is future work.

   Usage:

     const mux = new FramecastWebM.Muxer({
       video: { codec: "V_VP9", width: 1920, height: 1080, frameDurationNs: 1e9 / 24 },
       audio: { codec: "A_OPUS", sampleRate: 48000, channels: 2, codecPrivate: opusHead }
     });
     mux.addVideoChunk(uint8, timestampUs, isKeyFrame);
     mux.addAudioChunk(uint8, timestampUs);
     const blob = mux.finalize();            // Blob, type video/webm

   Timestamps in are microseconds (what WebCodecs hands you). The file is
   written with a 1 ms TimestampScale.
*/

(() => {
  const ID = {
    EBML: 0x1a45dfa3,
    EBMLVersion: 0x4286,
    EBMLReadVersion: 0x42f7,
    EBMLMaxIDLength: 0x42f2,
    EBMLMaxSizeLength: 0x42f3,
    DocType: 0x4282,
    DocTypeVersion: 0x4287,
    DocTypeReadVersion: 0x4285,

    Segment: 0x18538067,
    Info: 0x1549a966,
    TimestampScale: 0x2ad7b1,
    MuxingApp: 0x4d80,
    WritingApp: 0x5741,
    Duration: 0x4489,

    Tracks: 0x1654ae6b,
    TrackEntry: 0xae,
    TrackNumber: 0xd7,
    TrackUID: 0x73c5,
    TrackType: 0x83,
    FlagLacing: 0x9c,
    Language: 0x22b59c,
    CodecID: 0x86,
    CodecPrivate: 0x63a2,
    DefaultDuration: 0x23e383,

    Video: 0xe0,
    PixelWidth: 0xb0,
    PixelHeight: 0xba,

    Audio: 0xe1,
    SamplingFrequency: 0xb5,
    Channels: 0x9f,

    Cluster: 0x1f43b675,
    Timestamp: 0xe7,
    SimpleBlock: 0xa3,

    Cues: 0x1c53bb6b,
    CuePoint: 0xbb,
    CueTime: 0xb3,
    CueTrackPositions: 0xb7,
    CueTrack: 0xf7,
    CueClusterPosition: 0xf1
  };

  const VIDEO_TRACK = 1;
  const AUDIO_TRACK = 2;

  // A SimpleBlock carries a signed 16-bit timestamp relative to its cluster, so
  // no block may sit more than 32767 ms from its cluster start. 30000 leaves
  // room and still keeps clusters rare.
  const MAX_CLUSTER_SPAN_MS = 30000;

  function idBytes(id) {
    const out = [];
    let shift = 24;
    while (shift >= 0 && ((id >>> shift) & 0xff) === 0) shift -= 8;
    for (; shift >= 0; shift -= 8) out.push((id >>> shift) & 0xff);
    return Uint8Array.from(out);
  }

  // EBML variable-size integer. `length` forces a width, which Cues need so the
  // byte offsets they record do not move when the size field shrinks.
  function vint(value, length) {
    let width = length;
    if (!width) {
      width = 1;
      while (value >= Math.pow(2, 7 * width) - 1 && width < 8) width += 1;
    }
    const out = new Uint8Array(width);
    let remaining = value;
    for (let i = width - 1; i >= 0; i -= 1) {
      out[i] = remaining % 256;
      remaining = Math.floor(remaining / 256);
    }
    out[0] |= 1 << (8 - width);
    return out;
  }

  function uint(value) {
    if (value === 0) return new Uint8Array([0]);
    const out = [];
    let remaining = value;
    while (remaining > 0) {
      out.unshift(remaining % 256);
      remaining = Math.floor(remaining / 256);
    }
    return Uint8Array.from(out);
  }

  function float64(value) {
    const out = new Uint8Array(8);
    new DataView(out.buffer).setFloat64(0, value, false);
    return out;
  }

  function ascii(text) {
    const out = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i += 1) out[i] = text.charCodeAt(i) & 0x7f;
    return out;
  }

  function concat(parts) {
    let total = 0;
    for (const part of parts) total += part.length;
    const out = new Uint8Array(total);
    let at = 0;
    for (const part of parts) {
      out.set(part, at);
      at += part.length;
    }
    return out;
  }

  // element(id, payload) where payload is a Uint8Array or an array of elements.
  function element(id, payload, sizeWidth) {
    const body = Array.isArray(payload) ? concat(payload) : payload;
    return concat([idBytes(id), vint(body.length, sizeWidth), body]);
  }

  function unsigned(id, value) {
    return element(id, uint(value));
  }

  function header() {
    return element(ID.EBML, [
      unsigned(ID.EBMLVersion, 1),
      unsigned(ID.EBMLReadVersion, 1),
      unsigned(ID.EBMLMaxIDLength, 4),
      unsigned(ID.EBMLMaxSizeLength, 8),
      element(ID.DocType, ascii("webm")),
      unsigned(ID.DocTypeVersion, 2),
      unsigned(ID.DocTypeReadVersion, 2)
    ]);
  }

  function videoTrackEntry(config) {
    const parts = [
      unsigned(ID.TrackNumber, VIDEO_TRACK),
      unsigned(ID.TrackUID, VIDEO_TRACK),
      unsigned(ID.TrackType, 1),
      unsigned(ID.FlagLacing, 0),
      element(ID.Language, ascii("und")),
      element(ID.CodecID, ascii(config.codec))
    ];
    if (config.frameDurationNs) {
      parts.push(unsigned(ID.DefaultDuration, Math.round(config.frameDurationNs)));
    }
    if (config.codecPrivate && config.codecPrivate.length) {
      parts.push(element(ID.CodecPrivate, new Uint8Array(config.codecPrivate)));
    }
    parts.push(element(ID.Video, [
      unsigned(ID.PixelWidth, config.width),
      unsigned(ID.PixelHeight, config.height)
    ]));
    return element(ID.TrackEntry, parts);
  }

  function audioTrackEntry(config) {
    const parts = [
      unsigned(ID.TrackNumber, AUDIO_TRACK),
      unsigned(ID.TrackUID, AUDIO_TRACK),
      unsigned(ID.TrackType, 2),
      unsigned(ID.FlagLacing, 0),
      element(ID.Language, ascii("und")),
      element(ID.CodecID, ascii(config.codec))
    ];
    if (config.codecPrivate && config.codecPrivate.length) {
      parts.push(element(ID.CodecPrivate, new Uint8Array(config.codecPrivate)));
    }
    parts.push(element(ID.Audio, [
      element(ID.SamplingFrequency, float64(config.sampleRate)),
      unsigned(ID.Channels, config.channels)
    ]));
    return element(ID.TrackEntry, parts);
  }

  function simpleBlock(track, relativeMs, data, isKeyFrame) {
    const trackBytes = vint(track);
    if (trackBytes.length !== 1) throw new Error("FramecastWebM: track number must fit one vint byte");
    if (relativeMs < -32768 || relativeMs > 32767) {
      throw new Error("FramecastWebM: block timestamp out of range for its cluster");
    }
    const body = new Uint8Array(trackBytes.length + 2 + 1 + data.length);
    body.set(trackBytes, 0);
    new DataView(body.buffer).setInt16(1, relativeMs, false);
    body[3] = isKeyFrame ? 0x80 : 0x00;
    body.set(data, 4);
    return element(ID.SimpleBlock, body);
  }

  class Muxer {
    constructor(options) {
      if (!options || !options.video) throw new Error("FramecastWebM: a video config is required");
      this.videoConfig = Object.assign({ codec: "V_VP9" }, options.video);
      this.audioConfig = options.audio ? Object.assign({ codec: "A_OPUS" }, options.audio) : null;
      this.blocks = [];
      this.endUs = 0;
      this.finalized = false;
    }

    // timestampUs is microseconds, matching EncodedVideoChunk.timestamp.
    addVideoChunk(data, timestampUs, isKeyFrame) {
      const frameUs = this.videoConfig.frameDurationNs ? this.videoConfig.frameDurationNs / 1000 : 0;
      if (timestampUs + frameUs > this.endUs) this.endUs = timestampUs + frameUs;
      this.blocks.push({
        track: VIDEO_TRACK,
        ms: Math.round(timestampUs / 1000),
        data: data instanceof Uint8Array ? data : new Uint8Array(data),
        key: !!isKeyFrame
      });
    }

    addAudioChunk(data, timestampUs) {
      if (!this.audioConfig) throw new Error("FramecastWebM: no audio track was declared");
      this.blocks.push({
        track: AUDIO_TRACK,
        ms: Math.round(timestampUs / 1000),
        data: data instanceof Uint8Array ? data : new Uint8Array(data),
        key: true
      });
    }

    get frameCount() {
      let n = 0;
      for (const block of this.blocks) if (block.track === VIDEO_TRACK) n += 1;
      return n;
    }

    buildClusters() {
      // Stable sort by timestamp, video first at equal timestamps so a cluster
      // always opens on its keyframe.
      const ordered = this.blocks
        .map((block, index) => ({ block, index }))
        .sort((a, b) => (a.block.ms - b.block.ms) || (a.block.track - b.block.track) || (a.index - b.index))
        .map((entry) => entry.block);

      const clusters = [];
      let current = null;
      for (const block of ordered) {
        const startsCluster = !current
          || (block.track === VIDEO_TRACK && block.key)
          || (block.ms - current.ms) > MAX_CLUSTER_SPAN_MS;
        if (startsCluster) {
          current = { ms: block.ms, blocks: [] };
          clusters.push(current);
        }
        current.blocks.push(block);
      }

      return clusters.map((cluster) => ({
        ms: cluster.ms,
        bytes: element(ID.Cluster, [
          unsigned(ID.Timestamp, cluster.ms),
          ...cluster.blocks.map((block) => simpleBlock(block.track, block.ms - cluster.ms, block.data, block.key))
        ])
      }));
    }

    finalize() {
      if (this.finalized) throw new Error("FramecastWebM: already finalized");
      if (!this.blocks.length) throw new Error("FramecastWebM: no chunks were added");
      this.finalized = true;

      const clusters = this.buildClusters();

      // Derived from the unrounded microsecond timestamps, not from the
      // millisecond block times, so the tail frame is not truncated.
      let durationMs = this.endUs / 1000;
      for (const block of this.blocks) if (block.ms > durationMs) durationMs = block.ms;

      const info = element(ID.Info, [
        unsigned(ID.TimestampScale, 1000000),
        element(ID.MuxingApp, ascii("framecast")),
        element(ID.WritingApp, ascii("framecast")),
        element(ID.Duration, float64(durationMs))
      ]);

      const trackEntries = [videoTrackEntry(this.videoConfig)];
      if (this.audioConfig) trackEntries.push(audioTrackEntry(this.audioConfig));
      const tracks = element(ID.Tracks, trackEntries);

      // CueClusterPosition is measured from the first byte of Segment's data,
      // so Info and Tracks must be sized before the offsets can be written.
      let offset = info.length + tracks.length;
      const cuePoints = [];
      for (const cluster of clusters) {
        cuePoints.push(element(ID.CuePoint, [
          unsigned(ID.CueTime, cluster.ms),
          element(ID.CueTrackPositions, [
            unsigned(ID.CueTrack, VIDEO_TRACK),
            unsigned(ID.CueClusterPosition, offset)
          ])
        ]));
        offset += cluster.bytes.length;
      }
      const cues = element(ID.Cues, cuePoints);

      const segmentBody = concat([info, tracks, ...clusters.map((cluster) => cluster.bytes), cues]);
      const segment = element(ID.Segment, segmentBody);
      return new Blob([header(), segment], { type: "video/webm" });
    }
  }

  const api = { Muxer, VIDEO_TRACK, AUDIO_TRACK, MAX_CLUSTER_SPAN_MS };

  if (typeof window !== "undefined") window.FramecastWebM = api;
  if (typeof globalThis !== "undefined") globalThis.FramecastWebM = api;
})();
