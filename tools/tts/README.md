# 讲解录音

在自己的电脑上用开源模型把每件作品的 `script` 和两条路线的导游词录成音频,随 app 一起发布。没有接口费用。需要 NVIDIA 显卡(约 8 GB 显存)和 Node 22.18 以上。

## 安装(一次)

```powershell
cd tools/tts
uv venv --python 3.12 .venv-vox
$env:VIRTUAL_ENV = "$PWD/.venv-vox"
uv pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu128
uv pip install voxcpm faster-whisper pypinyin cn2an hf_xet
```

第一次运行会从 Hugging Face 下载模型(VoxCPM2 约 5 GB,核对用的 Whisper 约 1.6 GB)。想用 Qwen3-TTS 的声音,就另建 `.venv`,把 `voxcpm` 换成 `qwen-tts`。

## 录音

```powershell
.venv-vox/Scripts/python record.py           # 只录新的和改过的
.venv-vox/Scripts/python record.py 39666     # 重录指定作品
.venv-vox/Scripts/python record.py --check   # 只列出还没录的
```

每段录完会自动听写一遍,和原文比对读音。对不上就换一次重录,最多 4 次,仍不够好会打印 `?`,请人工听一下。讲解词改动后,app 会先隐藏旧录音,重录后恢复。

换声音:改 `voice.py` 里的 `VOICE`。
