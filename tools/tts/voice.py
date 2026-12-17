"""The voice of the guide. Change VOICE, then run record.py with the ids to redo (or delete lib/audio.json to redo all)."""
from pathlib import Path

VOICE = "vox_female"

# vox_*:  VoxCPM2, run with .venv-vox. The voice is copied from a clip in voices/, which the same model made up itself.
# others: Qwen3-TTS preset speakers, run with .venv.
VOICES = ["vox_female", "vox_male", "Serena", "Vivian", "Uncle_Fu", "Dylan"]
STYLE = "像博物馆里经验丰富的导游，面对面给朋友讲解，语气自然亲切，娓娓道来，语速适中，有停顿。"

# Rare characters the model reads wrongly, written as common ones with the same sound. Only the voice sees these.
READ_AS = {"〇": "零", "周昉": "周访", "夹纻": "夹住", "锔钉": "居钉", "锔": "居", "米芾": "米福", "拂菻": "福林", "椽": "船", "簃": "移", "大都会": "大督会"}

_model = None


def say(text, seed):
    """Returns (mono float32 samples, sample rate)."""
    global _model
    import torch
    for a, b in READ_AS.items():
        text = text.replace(a, b)
    torch.manual_seed(seed)
    if VOICE.startswith("vox_"):
        if _model is None:
            from voxcpm import VoxCPM
            _model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False)
        ref = Path(__file__).parent / "voices" / f"ref_{VOICE[4:]}.wav"
        return _model.generate(text=text, reference_wav_path=str(ref), cfg_value=2.0, inference_timesteps=10), _model.tts_model.sample_rate
    if _model is None:
        from qwen_tts import Qwen3TTSModel
        _model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")
    wavs, sr = _model.generate_custom_voice(text=text, language="Chinese", speaker=VOICE, instruct=STYLE)
    return wavs[0], sr
