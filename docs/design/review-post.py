from playwright.sync_api import sync_playwright
F="/tmp/fonts/fontsource-%s/files/%s-latin-%s-normal.woff2"
css=f"""@font-face{{font-family:G;src:url(file://{F%('gluten','gluten','700')})}}
@font-face{{font-family:C;src:url(file://{F%('caveat','caveat','600')})}}
*{{margin:0;box-sizing:border-box}} body{{width:1080px;height:1350px;overflow:hidden;font-family:'DM Sans'}}"""
def post(img,pos,quote,en,who):
    return f"""<style>{css}</style><div style="position:relative;width:1080px;height:1350px;background:url({img}) center {pos}/cover">
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(60,10,14,.15),rgba(0,0,0,0) 40%,rgba(0,0,0,0) 75%,rgba(60,10,14,.5))"></div>
<div style="position:absolute;left:130px;right:130px;top:110px;background:rgba(255,255,255,.55);-webkit-backdrop-filter:blur(16px) saturate(1.15);backdrop-filter:blur(16px) saturate(1.15);border:1.5px solid rgba(255,255,255,.55);border-radius:28px;padding:24px 34px 22px;box-shadow:0 10px 40px rgba(60,10,14,.12)">
<div style="color:#E4677A;font-size:24px;letter-spacing:5px">♥♥♥♥♥</div>
<div style="font-family:C;font-size:38px;line-height:1.05;color:#5A0F14;margin-top:10px">&ldquo;{quote}&rdquo;</div>
<div style="font-size:18px;color:#8a6a62;margin-top:8px;font-style:italic">{en}</div>
<div style="font-size:19px;font-weight:700;color:#5A0F14;margin-top:12px">{who}</div></div>
<div style="position:absolute;left:0;right:0;bottom:56px;text-align:center;color:#fff;font-size:30px"><span style="font-family:G">women's meetups</span> <span style="font-family:C;color:#F5CBD4;font-size:38px">in Amsterdam</span></div></div>"""
jobs={"review-caro.jpg":post("full-49.jpg","40%","Het voelde alsof we elkaar al veel langer kenden!","It felt like we'd known each other for much longer!","Caro, 24 · Meetup december"),
"review-paula.jpg":post("crop-51.jpg","center","Bizar hoeveel raakvlakken we hadden. De vragenkaartjes voegden zoveel toe!","It was crazy how much we had in common. The question cards added so much!","Paula, 27 · Meetup december"),
"review-enya.jpg":post("full-46.jpg","0%","Alle meiden waren een goede match, waardoor er een goede sfeer ontstond!","All the girls were a great match, which made for a really good vibe!","Enya, 24 · Meetup december")}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1080,"height":1350})
    for n,h in jobs.items():
        open("t.html","w").write(h); pg.goto("file:///tmp/rv/t.html"); pg.wait_for_timeout(600); pg.screenshot(path=n,type="jpeg",quality=90)
    b.close()
