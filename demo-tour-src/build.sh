#!/bin/bash
# Demo welcome + guided tour (1 Jan 2027). Builds new/ from live/ ; nothing live is touched.
set -eu; cd /root/demotour; mkdir -p live new/media/demo; BIZ=/srv/vanta-forge/staging/business
cp $BIZ/app.js live/app.js
curl -fsS "https://raw.githubusercontent.com/xeronest/xeronest-website/${SRC}/demo-tour-src/demo-tour.mjs?x=$RANDOM" -o new/demo-tour.mjs
for f in t7-inbox part-read t8-draw p7-nesting t8-nest t7-send t7-portal q8-locked dl8-station t7-bend t8-approve; do curl -fsS "https://xeronest.com/shop/img/$f.jpg" -o new/media/demo/$f.jpg; done
python3 - <<'E'
t=open('live/app.js',encoding='utf8').read()
def r(a,b):
    global t
    assert t.count(a)==1,(a[:80],t.count(a)); t=t.replace(a,b)
a=t.index("    const book = mk(innerWidth <= 640 ? 'Book a demo'"); b=t.index("    // 2026-12-08: one demo shop per currency; switching opens")
t=t[:a]+"""    // 2027-01-01 (Bryan): the demo sells by itself. Welcome, guided tour of one job and a steady "Make it mine" (demo-tour.mjs, demo visitors only).
    const signOutTo = async url => { try { await fetch(API + '/auth/logout', { method: 'POST', credentials: 'include', headers: { 'x-forge-request': '1' } }); } catch {} location.href = url; };
    const narrow = innerWidth <= 640;
    const tour = mk(narrow ? 'Tour' : 'Take the tour', '#', false); tour.setAttribute('role', 'button'); tour.hidden = true;
    const mine = mk(narrow ? 'Make it mine' : 'Make it mine for 60 days', 'https://app.xeronest.com/start-trial.html', true);
    mine.addEventListener('click', e => { e.preventDefault(); signOutTo(mine.href); });
    const leave = mk(narrow ? 'Leave' : 'Leave demo', 'https://xeronest.com/', false);
    leave.addEventListener('click', e => { e.preventDefault(); signOutTo('https://xeronest.com/'); });
    import('./demo-tour.mjs?v=20270101dt1').then(m => { const T = m.mountDemo({ leaveTo: signOutTo }); if (!T) return; tour.hidden = false;
      tour.addEventListener('click', e => { e.preventDefault(); T.start(); });
      let seen = '1'; try { seen = sessionStorage.getItem('xn_demo_welcome'); sessionStorage.setItem('xn_demo_welcome', '1'); } catch {}
      if (!seen) T.welcome(); }).catch(() => {});   // without the tour the demo works as before
"""+t[b:]
r("    b.append(t, pick, book, leave);","    b.append(t, pick, tour, mine, leave);")
r("#xn-demo-bar select{padding:5px 6px!important;max-width:120px}}'","#xn-demo-bar select{padding:5px 6px!important;max-width:84px}#xn-demo-bar b{display:none}}#xn-demo-bar a[hidden]{display:none}'")
# live fault found 1 Jan: on a wide screen this line also removed the bar's own left and bottom, which pushed it off the screen
r("['left', 'width', 'top', 'right', 'bottom'].forEach(k => p.removeProperty(k)); return; }","['top', 'right'].forEach(k => p.removeProperty(k)); p.setProperty('width', 'max-content'); p.setProperty('left', '50%'); p.setProperty('bottom', '16px'); return; }")
open('new/app.js','w',encoding='utf8').write(t)
E
md5sum live/app.js new/app.js new/demo-tour.mjs new/media/demo/* ; diff live/app.js new/app.js | grep -c '^[<>]'
