# 拍照识别

手机把照片变成一串数字(指纹),和每件作品馆方照片的指纹比对。全部在手机上完成,照片不上传,没有接口费用。

- 模型:[DINOv2-small](https://huggingface.co/onnx-community/dinov2-small)(Apache 2.0,int8,24 MB),用 onnxruntime-web 在浏览器里运行。
- `public/recognize/works.bin`:指纹;`lib/recognize-works.json`:每条指纹对应的作品 id。
- `public/ort/` 由 `npm install` 自动生成,不进仓库。

作品有增减时重新生成:

```powershell
cd tools/recognize
uv venv --python 3.12 .venv
$env:VIRTUAL_ENV = "$PWD/.venv"
uv pip install onnxruntime pillow numpy requests
curl.exe -L --create-dirs -o cache/model/model_quantized.onnx https://huggingface.co/onnx-community/dinov2-small/resolve/main/onnx/model_quantized.onnx
.venv/Scripts/python fetch.py      # 下载馆方照片
.venv/Scripts/python build.py      # 生成指纹
.venv/Scripts/python colors.py     # 给新作品建议 lib/artmeta.ts 里的颜色
.venv/Scripts/python evaluate.py   # 可选:用模拟的手机照片测准确率
```

2026-12 的测试(106 件有图的作品):正面照 99.5% 排第一;没收录过的角度 88% 排第一、93% 在前三。别的展品也常会得到不低的分数,所以界面总是先让人确认。3 件没有公开图片的作品(437133、488978、488221)认不出来。
