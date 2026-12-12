import json
W=json.load(open("vo/words.json"))
out=[]
for w in W:
    t=w["w"]
    if out and (t.startswith("'") or t.startswith("-")):
        out[-1]["w"]+=t; out[-1]["e"]=w["e"]
    else: out.append(dict(w))
txt=" ".join(o["w"] for o in out)
fix={"Mais croissant,":"Mes croissants…"}
for i,o in enumerate(out):
    if o["w"]=="Mais" and i+1<len(out) and out[i+1]["w"].startswith("croissant"):
        o["w"]="Mes"; out[i+1]["w"]="croissants…"
    if o["w"]=="30": o["w"]="Trente"
json.dump(out,open("words.json","w"),ensure_ascii=False)
print(len(out)); print(" | ".join(f'{i}:{o["w"]}@{o["s"]:.2f}' for i,o in enumerate(out)))
