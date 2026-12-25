"""Puts redrawn pages into the guidelines PDF, updates the copy file and packs the kit again.
python scripts/art/brand-pdf.py <Branding folder> <folder with N.pdf files> <original guidelines PDF>"""
import re, sys, os, zipfile
brand, new, original = sys.argv[1:4]
HEAD = re.compile(rb"(?:^|\n)(\d+) 0 obj\n")
REF = re.compile(rb"(\d+) 0 R\b")

def objects(path):
    """Every object as (dictionary part, stream part). Chrome writes a plain table, so offsets are exact."""
    d = open(path, "rb").read()
    x = int(re.findall(rb"startxref\s+(\d+)", d)[-1])
    n = int(re.match(rb"xref\s+0 (\d+)", d[x:x + 40]).group(1))
    table = re.findall(rb"(\d{10}) \d{5} ([nf])", d[x:x + 40 + n * 20 + 20])
    at = sorted((int(o), i) for i, (o, k) in enumerate(table) if k == b"n")
    ends = [o for o, _ in at[1:]] + [x]
    out = {}
    for (o, i), e in zip(at, ends):
        body = d[o:e]; body = body[body.index(b"obj") + 3:body.rindex(b"endobj")].strip()
        k = body.find(b"stream\n") if b"stream" in body else -1
        k = k if k < 0 else k
        out[i] = (body, b"") if k < 0 else (body[:k], body[k:])
    trailer = d[d.rindex(b"trailer"):]
    return out, int(re.search(rb"/Root (\d+)", trailer).group(1)), int(re.search(rb"/Info (\d+)", trailer).group(1))

def pages(objs, root):
    order = []
    def walk(i):
        b = objs[i][0]
        if re.search(rb"/Type\s*/Pages", b): [walk(int(k)) for k in REF.findall(re.search(rb"/Kids\s*\[(.*?)\]", b, re.S).group(1))]
        else: order.append(i)
    walk(int(re.search(rb"/Pages (\d+)", objs[root][0]).group(1)))
    return order

objs, root, info = objects(original)
order = pages(objs, root)
top = max(objs)
for name in sorted(f for f in os.listdir(new) if f.endswith(".pdf")):
    n = int(name[:-4]); add, r2, _ = objects(os.path.join(new, name)); src = pages(add, r2)[0]
    shift = lambda b: REF.sub(lambda m: b"%d 0 R" % (int(m.group(1)) + top), b)
    for i, (a, s) in add.items(): objs[i + top] = (shift(a), s)
    page, old = objs.pop(src + top)[0], objs[order[n - 1]][0]
    page = re.sub(rb"/Parent \d+ 0 R", re.search(rb"/Parent \d+ 0 R", old).group(0), page)
    objs[order[n - 1]] = (re.sub(rb"/StructParents \d+\s*", b"", page), b"")
    top = max(objs)

keep, todo = set(), [root, info]
while todo:
    i = todo.pop()
    if i in keep or i not in objs: continue
    keep.add(i); todo += [int(k) for k in REF.findall(objs[i][0])]
out, spots, size = bytearray(b"%PDF-1.4\n%\xd3\xeb\xe9\xe1\n"), {}, max(keep) + 1
for i in sorted(keep):
    spots[i] = len(out); out += b"%d 0 obj\n" % i + objs[i][0] + objs[i][1] + b"\nendobj\n"
x = len(out); out += b"xref\n0 %d\n" % size
for i in range(size): out += b"%010d 00000 n \n" % spots[i] if i in spots else b"0000000000 65535 f \n"
out += b"trailer\n<</Size %d\n/Root %d 0 R\n/Info %d 0 R>>\nstartxref\n%d\n%%%%EOF\n" % (size, root, info, x)
open(os.path.join(brand, "LYNORM Brand Guidelines.pdf"), "wb").write(out)
print("pdf", len(order), "pages", len(out) // 1024, "KB")

p = os.path.join(brand, "08 Copy", "LYNORM brand copy.md"); t = open(p, encoding="utf8").read()
t = t.replace("Work that measures up.", "Make your business hard to ignore.").replace("Button: Start a project", "Button: Let's talk")
open(p, "w", encoding="utf8", newline="\n").write(t)

kit = os.path.join(brand, "LYNORM Brand Kit.zip")
with zipfile.ZipFile(kit) as z: names = z.namelist()
with zipfile.ZipFile(kit + ".new", "w", zipfile.ZIP_DEFLATED) as z:
    for n in names: z.write(os.path.join(brand, n), n)
os.replace(kit + ".new", kit)
with zipfile.ZipFile(kit) as z: print("zip", len(z.namelist()), "entries, damaged:", z.testzip())
