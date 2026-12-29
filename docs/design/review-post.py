from playwright.sync_api import sync_playwright
F="/tmp/fonts/fontsource-%s/files/%s-latin-%s-normal.woff2"
css=f"""@font-face{{font-family:G;src:url(file://{F%('gluten','gluten','700')})}}
@font-face{{font-family:C;src:url(file://{F%('caveat','caveat','600')})}}
*{{margin:0;box-sizing:border-box}} body{{width:1080px;height:1350px;overflow:hidden;font-family:'DM Sans'}}"""
def post(img,pos,quote,en,who,tint="rgba(60,10,14,.45)"):
    return f"""<style>{css}</style><div style="position:relative;width:1080px;height:1350px;background:url({img}) center {pos}/cover">
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(60,10,14,.28),rgba(0,0,0,0) 18%,rgba(0,0,0,0) 55%,{tint})"></div>
<div style="position:absolute;left:70px;right:70px;bottom:80px;background:#FBF7F1;border-radius:36px;padding:36px 46px 32px;box-shadow:0 18px 50px rgba(0,0,0,.25)">
<div style="color:#E4677A;font-size:26px;letter-spacing:5px">♥♥♥♥♥</div>
<div style="font-family:C;font-size:54px;line-height:1.05;color:#5A0F14;margin-top:6px">&ldquo;{quote}&rdquo;</div>
<div style="font-size:22px;color:#8a6a62;margin-top:10px;font-style:italic">{en}</div>
<div style="font-size:23px;font-weight:700;color:#5A0F14;margin-top:14px">{who}</div></div>
<div style="position:absolute;left:0;right:0;top:54px;text-align:center;text-shadow:0 2px 10px rgba(0,0,0,.35);color:#fff;font-size:30px"><span style="font-family:G">women's meetups</span> <span style="font-family:C;color:#F5CBD4;font-size:38px">in Amsterdam</span></div></div>"""
jobs={"review-caro.jpg":post("full-49.jpg","48%","Het voelde alsof we elkaar al veel langer kenden!","It felt like we'd known each other for much longer!","Caro, 24 · Meetup december","rgba(196,112,130,.42)"),
"review-enya.jpg":post("full-46.jpg","62%","Alle meiden waren een goede match, waardoor er een goede sfeer ontstond!","All the girls were a great match, which made for a really good vibe!","Enya, 24 · Meetup december","rgba(150,62,82,.52)")}
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1080,"height":1350})
    for n,h in jobs.items():
        open("t.html","w").write(h); pg.goto("file:///tmp/rv/t.html"); pg.wait_for_timeout(600); pg.screenshot(path=n,type="jpeg",quality=90)
    b.close()
