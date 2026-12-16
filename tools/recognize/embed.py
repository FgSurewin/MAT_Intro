"""Turns a picture into a fingerprint, the same way lib/recognize.ts does on the phone."""
from pathlib import Path
import numpy as np, onnxruntime as ort
from PIL import Image
H = Path(__file__).parent
MEAN = np.array([0.485, 0.456, 0.406], np.float32); STD = np.array([0.229, 0.224, 0.225], np.float32)
SIZE = 224
def session(name="model_quantized"):
    o = ort.SessionOptions(); o.intra_op_num_threads = 6
    return ort.InferenceSession(str(H / f"cache/model/{name}.onnx"), o, providers=["CPUExecutionProvider"])
def square(im, zoom=1.0):
    """The middle square of the picture; zoom 1 = the whole short side."""
    w, h = im.size; s = min(w, h) / zoom
    return im.convert("RGB").resize((SIZE, SIZE), Image.BICUBIC, box=((w - s) / 2, (h - s) / 2, (w + s) / 2, (h + s) / 2), reducing_gap=3)
def embed(ses, ims):
    x = np.stack([(np.asarray(i, np.float32) / 255 - MEAN) / STD for i in ims]).transpose(0, 3, 1, 2)
    h = ses.run(None, {ses.get_inputs()[0].name: x})[0]
    cls, mean = h[:, 0], h[:, 1:].mean(1)
    n = lambda v: v / np.linalg.norm(v, axis=1, keepdims=True)
    return n(cls), n(np.concatenate([n(cls), n(mean)], 1))
