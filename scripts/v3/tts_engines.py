"""The voice engines. Each returns (samples at 48 kHz, characters-or-None) for one chunk of text.

`characters` is a list of [char, start_s, end_s] when the engine reports timings (ElevenLabs, placeholder).
Heavy packages are imported only by the engine that needs them.
"""
import base64
import hashlib
import json
import os
import tempfile

import numpy as np

from common import ROOT, VOICE_TAG, die, norm_word, tokenize
from voice_lib import SR, decode, resample

ENGINES = ("elevenlabs", "chatterbox", "qwen", "kokoro", "voicestudio", "placeholder")
SPEED_CAPABLE = {"elevenlabs", "kokoro", "voicestudio", "placeholder"}


def env_value(name):
    """environment variable, falling back to the repo's .env file"""
    v = os.environ.get(name)
    if v:
        return v.strip()
    path = os.path.join(ROOT, ".env")
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for line in f:
                k, sep, val = line.strip().partition("=")
                if sep and k.strip() == name:
                    return val.strip().strip("\"'")
    return None


def _repo_path(p):
    return p if os.path.isabs(p) else os.path.join(ROOT, p)


def is_quote(text):
    return VOICE_TAG.sub("", text).strip()[:1] in ('"', "“")


def delivery(text):
    """'[voice:advisor style:shouting] "..."' -> ('"..."', 'advisor', 'shouting'); untagged -> (text, None, None)"""
    m = VOICE_TAG.match(text.strip())
    if not m:
        return text, None, None
    kv = dict(p.split(":", 1) for p in m.group(0).strip()[1:-1].split() if ":" in p)
    return text.strip()[m.end():], kv.get("voice"), kv.get("style")


# eleven_multilingual_v2 has no audio tags: a style becomes livelier or calmer voice settings (stability, style)
STYLE_SETTINGS = {"shouting": (0.2, 0.85), "panicked": (0.22, 0.8), "whispers": (0.55, 0.15), "sarcastic": (0.35, 0.65),
                  "trailer": (0.70, 0.10), "robot": (0.90, 0.0)}
# trailer = the narrator's slow, low film-trailer register; robot = a flat device announcement
STYLE_SPEED = {"trailer": 0.85, "robot": 1.1}


class ElevenLabs:
    def __init__(self, cfg, speed):
        import requests
        self.requests = requests
        self.key = env_value("ELEVENLABS_API_KEY")
        if not self.key:
            die("put ELEVENLABS_API_KEY=... in the .env file at the repo root")
        self.voice = cfg.get("voice_id")
        if not self.voice:
            die('set voice.elevenlabs.voice_id in faceless-video-v4/config.json (or pass --voice); list voices with --list-voices')
        self.model = cfg.get("model_id") or "eleven_multilingual_v2"
        # optional: quoted lines on eleven_v3, which acts inline audio tags ([shouting], [whispers])
        self.quote_model = cfg.get("quote_model")
        # character voices for tagged quotes: {"advisor": "<voice id>"}; an unknown name falls back to the narrator
        self.voices = cfg.get("voices") or {}
        self.speed = speed or cfg.get("speed") or 1.08
        self.name = self.voice

    def say(self, text):
        quote = is_quote(text)
        text, who, how = delivery(text)
        if who and who not in self.voices:
            print(f"  WARNING: no voice id for '{who}' in voice.elevenlabs.voices; the narrator reads it")
        voice = self.voices.get(who, self.voice)
        model = self.quote_model if quote and self.quote_model else self.model
        stability, style = (0.30, 0.55) if quote else (0.40, 0.30)  # quotes are acted, narration is steady
        if how and model != "eleven_v3":
            stability, style = STYLE_SETTINGS.get(how, (stability, style))
        # v3 acts the tag; it is not spoken, and its characters are dropped from the timings below
        prefix = f"[{how}] " if how and model == "eleven_v3" else ""
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps"
        body = {
            "text": prefix + text,
            "model_id": model,
            "voice_settings": {"stability": stability, "similarity_boost": 0.75, "style": style, "use_speaker_boost": True, "speed": round(min(1.2, max(0.7, self.speed * STYLE_SPEED.get(how, 1.0))), 3)},
        }
        # every paid answer is kept: a rerun, or a run cut off by the quota, never buys the same clip twice
        clip = os.path.join(ROOT, ".tts_cache", "elevenlabs", hashlib.sha1(json.dumps([voice, body], sort_keys=True).encode()).hexdigest() + ".json")
        if not os.path.exists(clip):
            r = self.requests.post(url, params={"output_format": "mp3_44100_128"}, json=body, headers={"xi-api-key": self.key}, timeout=300)
            if r.status_code != 200:
                die(f"ElevenLabs answered {r.status_code} (finished clips are kept): {r.text[:400]}")
            os.makedirs(os.path.dirname(clip), exist_ok=True)
            with open(clip + ".part", "wb") as f:
                f.write(r.content)
            os.replace(clip + ".part", clip)
        with open(clip, encoding="utf-8") as f:
            data = json.load(f)
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
            f.write(base64.b64decode(data["audio_base64"]))
            tmp = f.name
        x = decode(tmp)
        os.unlink(tmp)
        a = data.get("alignment") or {}
        chars = list(zip(a.get("characters", []), a.get("character_start_times_seconds", []), a.get("character_end_times_seconds", [])))
        if prefix and "".join(c[0] for c in chars[:len(prefix)]) == prefix:
            chars = chars[len(prefix):]
        return x, [list(c) for c in chars] or None


def list_elevenlabs_voices():
    import requests
    key = env_value("ELEVENLABS_API_KEY")
    if not key:
        die("put ELEVENLABS_API_KEY=... in .env first")
    r = requests.get("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": key}, timeout=60)
    if r.status_code != 200:
        die(f"ElevenLabs answered {r.status_code}: {r.text[:300]}")
    for v in r.json().get("voices", []):
        labels = v.get("labels") or {}
        print(f"{v['voice_id']}  {v['name']:<28} " + ", ".join(f"{k}={val}" for k, val in labels.items()))


class Chatterbox:
    def __init__(self, cfg, speed):
        from chatterbox.tts_turbo import ChatterboxTurboTTS
        ref = cfg.get("reference")
        if not ref or not os.path.exists(_repo_path(ref)):
            die("chatterbox needs voice.chatterbox.reference: a clean recording longer than 5 seconds of a voice you own or licensed")
        self.ref = _repo_path(ref)
        self.model = ChatterboxTurboTTS.from_pretrained(device=cfg.get("device", "cpu"))
        self.name = os.path.basename(ref)

    def say(self, text):
        wav = self.model.generate(text, audio_prompt_path=self.ref)
        return resample(wav.squeeze().cpu().numpy(), self.model.sr), None


class Qwen:
    """voice designed once from a description, then cloned from that clip for every chunk"""

    DESIGN = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
    BASE = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
    SAMPLE = ("Out past the last fence, where the road gives up, there lived a man who sold nothing but patience. "
              "You would be surprised how well it paid.")

    def __init__(self, cfg, speed):
        import soundfile as sf
        import torch
        from qwen_tts import Qwen3TTSModel
        ref = _repo_path(cfg.get("reference") or ".tts_cache/qwen_voice.wav")
        description = cfg.get("description", "An energetic, warm, young adult American male storyteller. Lively pace, clear diction, a smile in the voice.")
        kw = {"device_map": cfg.get("device", "cpu"), "dtype": torch.float32}
        if not os.path.exists(ref):
            design = Qwen3TTSModel.from_pretrained(self.DESIGN, **kw)
            wavs, sr = design.generate_voice_design(self.SAMPLE, instruct=description, language="English")
            os.makedirs(os.path.dirname(ref), exist_ok=True)
            sf.write(ref, wavs[0], sr)
            del design
            print(f"designed a new voice -> {os.path.relpath(ref, ROOT)} (delete it to design another)")
        audio, sr = sf.read(ref)
        self.model = Qwen3TTSModel.from_pretrained(self.BASE, **kw)
        self.prompt = self.model.create_voice_clone_prompt(ref_audio=(audio, sr), ref_text=cfg.get("reference_text", self.SAMPLE))
        self.name = os.path.basename(ref)

    def say(self, text):
        wavs, sr = self.model.generate_voice_clone(text, language="English", voice_clone_prompt=self.prompt)
        return resample(np.asarray(wavs[0], float).reshape(-1), sr), None


class Kokoro:
    def __init__(self, cfg, speed):
        from kokoro import KPipeline
        self.voice = cfg.get("voice") or "am_michael"
        self.voices = cfg.get("voices") or {}  # character voices for tagged quotes, as for ElevenLabs
        self.speed = speed or cfg.get("speed") or 1.05
        self.pipe = KPipeline(lang_code="a")
        self.name = self.voice

    def say(self, text):
        text, who, _ = delivery(text)
        voice = self.voices.get(who, self.voice)
        parts = [np.asarray(audio, float).reshape(-1) for _, _, audio in self.pipe(text, voice=voice, speed=self.speed)]
        return resample(np.concatenate(parts), 24000), None


class VoiceStudio:
    """the user's local VoiceStudio server (KittenTTS stock voices); start it first, key in VOICESTUDIO_API_KEY"""

    # what KittenTTS is sent instead: it garbles these names, and it spells out "can't" unless the apostrophe is curly
    SAY = {"OpenAI's": "Open A-I’s", "OpenAI": "Open AI", "ChatGPT": "Chat Gee Pee Tee", "wasn't": "was not", "'": "’"}

    def __init__(self, cfg, speed):
        import requests
        self.requests = requests
        self.url = cfg.get("url") or "http://host.docker.internal:3900"
        self.key = env_value("VOICESTUDIO_API_KEY")
        self.model = cfg.get("model") or "kittentts"
        self.voice = cfg.get("voice") or "expr-voice-3-m"
        self.voices = cfg.get("voices") or {}
        self.speed = speed or cfg.get("speed") or 1.0
        self.name = self.voice
        r = requests.get(f"{self.url}/v1/audio/voices", headers=self._auth(), timeout=30)
        if r.status_code != 200:
            die(f"VoiceStudio answered {r.status_code}: {r.text[:300]}")
        # an unknown voice would silently become the default female one
        missing = {self.voice, *self.voices.values()} - {v for e in r.json()["engines"] for v in e.get("preset_voices") or []}
        if missing:
            die(f"VoiceStudio has no voice {', '.join(sorted(missing))}")

    def _auth(self):
        return {"Authorization": f"Bearer {self.key}"} if self.key else {}

    def say(self, text):
        text, who, _ = delivery(text)
        for written, spoken in self.SAY.items():
            text = text.replace(written, spoken)
        body = {"model": self.model, "voice": self.voices.get(who, self.voice), "input": text, "response_format": "wav", "speed": round(self.speed, 3)}
        # finished clips are kept: the server can crash mid-script, and the next run then goes on from here
        clip = os.path.join(ROOT, ".tts_cache", "voicestudio", hashlib.sha1(json.dumps(body, sort_keys=True).encode()).hexdigest() + ".wav")
        if not os.path.exists(clip):
            try:
                r = self.requests.post(f"{self.url}/v1/audio/speech", json=body, headers=self._auth(), timeout=600)
            except self.requests.ConnectionError:
                die("VoiceStudio stopped answering: start it again and rerun, finished clips are kept")
            if r.status_code != 200 or r.content[:4] != b"RIFF":
                die(f"VoiceStudio answered {r.status_code}: {r.text[:300]}")
            os.makedirs(os.path.dirname(clip), exist_ok=True)
            with open(clip + ".part", "wb") as f:
                f.write(r.content)
            os.replace(clip + ".part", clip)
        return decode(clip), None


class Placeholder:
    """Dry-run stand-in: a wordless buzzing "voice" with exact word timings. For pipeline checks only."""

    def __init__(self, cfg, speed):
        self.speed = speed or 1.0
        self.name = "placeholder"

    def say(self, text):
        t = 0.05
        pieces, chars = [], []
        for i, token in enumerate(tokenize(text)):
            word = norm_word(token) or "a"
            dur = (0.11 + 0.036 * len(word)) / self.speed
            n = int(dur * SR)
            u = np.arange(n) / SR
            f0 = 140 + 35 * np.sin(i * 2.3) + (40 if token.endswith("?") else 0)
            syl = max(1, len(word) // 3)
            tone = sum(np.sin(2 * np.pi * f0 * k * u) / k for k in range(1, 9))
            env = np.sin(np.pi * np.clip(u / dur, 0, 1)) ** 0.4 * (0.65 + 0.35 * np.abs(np.sin(np.pi * syl * u / dur)))
            pieces.append((t, tone * env * 0.16))
            step = dur / max(1, len(token))
            chars += [[c, t + k * step, t + (k + 1) * step] for k, c in enumerate(token)]
            chars.append([" ", t + dur, t + dur])
            t += dur + 0.03 / self.speed
            if token[-1] in ".!?\"”":
                t += 0.2
            elif token[-1] in ",:;—":
                t += 0.1
        out = np.zeros(int((t + 0.05) * SR))
        for start, piece in pieces:
            a = int(start * SR)
            out[a:a + len(piece)] += piece
        return out, chars


def make_engine(name, config, speed=None, voice=None):
    cfg = dict((config.get("voice") or {}).get(name) or {})
    if voice:
        cfg["voice_id" if name == "elevenlabs" else "reference" if name in ("chatterbox", "qwen") else "voice"] = voice
    cls = {"elevenlabs": ElevenLabs, "chatterbox": Chatterbox, "qwen": Qwen, "kokoro": Kokoro, "voicestudio": VoiceStudio, "placeholder": Placeholder}.get(name)
    if not cls:
        die(f"unknown engine {name!r}; choose one of {', '.join(ENGINES)}")
    try:
        return cls(cfg, speed)
    except ImportError as e:
        die(f"the {name} engine is not installed ({e}). Build it with: docker compose build --build-arg TTS_ENGINE={name} tts")
