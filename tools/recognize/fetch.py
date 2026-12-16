"""Downloads the Met's own photos: every view of the guided works, and other objects to test for false matches."""
import json, random, subprocess, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import requests
H = Path(__file__).parent; C = H / "cache"; (C / "img").mkdir(parents=True, exist_ok=True)
API = "https://collectionapi.metmuseum.org/public/collection/v1"
API2 = API + ".1"
S = requests.Session()
def get(url, **k):
    for i in range(4):
        r = S.get(url, timeout=30, **k)
        if r.status_code == 200: return r
        if r.status_code == 404: return None
        time.sleep(2 * (i + 1))
    return None
def obj(i):
    p = C / f"{i}.json"
    if not p.exists():
        r = get(f"{API}/objects/{i}"); p.write_text(r.text if r else "{}", "utf8"); time.sleep(0.1)
    return json.loads(p.read_text("utf8"))
def image(a):
    url, p = a
    if not p.exists():
        r = get(url)
        if r: p.write_bytes(r.content)
def small(u): return u.replace("/original/", "/web-large/")
works = json.loads(subprocess.run(["node", "--no-warnings", str(H / "works.mjs")], capture_output=True, check=True).stdout.decode("utf8"))
(C / "works.json").write_text(json.dumps(works, ensure_ascii=False), "utf8")
jobs, n = [], 0
for w in works:
    o = obj(w["id"]); urls = [w["img"] or o.get("primaryImageSmall")] + [small(u) for u in o.get("additionalImages", [])][:14]
    for k, u in enumerate(u for u in urls if u): jobs.append((u, C / "img" / f"{w['id']}_{k}.jpg"))
    if not any(urls): print("no picture:", w["id"], w["title"])
mine = {w["id"] for w in works}; random.seed(1); other = []
for dep, n in [(11, 120), (6, 120), (10, 50), (13, 50), (12, 30), (17, 20)]:
    ids = get(f"{API2}/search?departmentId={dep}&hasImages=true&isOnView=true&limit=500&q=a").json().get("objectIDs") or []
    random.shuffle(ids); k = 0
    for i in ids:
        if k >= n: break
        if i in mine: continue
        o = obj(i)
        if o.get("primaryImageSmall"): jobs.append((o["primaryImageSmall"], C / "img" / f"x{i}_0.jpg")); k += 1
with ThreadPoolExecutor(4) as ex: list(ex.map(image, jobs))
f = list((C / "img").glob("*.jpg")); print(len(works), "works,", sum(not p.name.startswith("x") for p in f), "views,", sum(p.name.startswith("x") for p in f), "other objects")
