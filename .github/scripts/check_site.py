#!/usr/bin/env python3
"""Fails when the website contradicts itself. Prices and plans come from the pricing page's own data."""
import glob, html, json, os, re, sys
import xml.etree.ElementTree as ET
bad = []
SKIP = {'look-test.html'}
pages = {f: open(f, encoding='utf8').read() for f in sorted(glob.glob('*.html')) if not f.startswith('google')}
def text(s):
    s = re.sub(r'<(style|script)\b.*?</\1>', ' ', s, flags=re.S)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s)))
m = re.search(r'"plans"\s*:\s*(\{[^{}]*\})', pages['pricing.html'])
if not m:
    sys.exit('FAIL pricing.html: plan data not found')
plans = {k: int(v) for k, v in json.loads(m.group(1)).items()}
low = '$%d' % min(plans.values())
cmp_page = 'laser-cutting-quoting-software-comparison.html'
row = re.search(r'<td>Monthly price</td>(.*?)</tr>', pages[cmp_page], re.S)
first = text(re.split(r'</td>', row.group(1))[0]) if row else ''
for k, v in plans.items():
    if '$%d' % v not in first:
        bad.append(f'{cmp_page}: the monthly price row does not show {k} (${v})')
# pages about a feature must close with the price of a plan that includes it
for f, k in {'automated-rfq-software.html': 'core', 'sheet-metal-nesting-software.html': 'core',
             'sheet-metal-inventory-software.html': 'manufacturing', 'laser-cutting-job-card-software.html': 'manufacturing'}.items():
    c = re.search(r'<div class="cta">.*?</p>', pages[f], re.S)
    t = text(c.group(0)) if c else ''
    if '$%d' % plans[k] not in t:
        bad.append(f'{f}: closing price must name the {k} plan (${plans[k]})')
    if f'From {low}' in t:
        bad.append(f'{f}: closing price advertises {low}, a plan without this feature')
no_nc = re.compile(r'Machine programs \(NC code\).{0,60}No\. Keep')
for f, s in pages.items():
    if f in SKIP:
        continue
    t = text(s)
    if re.search(r'\b(free trial|start your trial|2 months)\b', re.sub(r'\b12 months\b', '', t), re.I):
        bad.append(f'{f}: old offer wording')
    if re.search(r'(in development\W+Bend\b|Bend\W+in development|Bending (\(Bend\) )?is (still )?in development)', t, re.I):
        bad.append(f'{f}: says bending is still in development')
    # 31 Dec 2026: 60 days, no card, 3 users until the card offer (XN_OFFER) goes live in the app; then turn this round
    if re.search(r'[Cc]ard (is )?needed, nothing|[Aa]dd a (payment )?card|payment card is needed|for as many people as you choose|day before your plan starts', t):
        bad.append(f'{f}: says the 60 days need a card, but the sign-up page says no card')
    # 1 Jan 2027 (art-director review, Bryan): no stars or unbacked popularity claims, buttons say what happens next
    if re.search(r'&#9733;|\u2605|5 out of 5|rates it|[Mm]ost popular|[Mm]ost shops (choose|start)|Make it mine today<|>More &rarr;<', s):
        bad.append(f'{f}: star rating, unbacked claim or vague button/link (1 Jan 2027 rules)')
    # 1 Jan 2027 (Bryan, 20:12): the 60 days are given, not free. Never call the offer free.
    if re.search(r'60 days free|[Ss]tart free|free for 60|60-day free|free trial', t):
        bad.append(f'{f}: calls the 60-day offer free (we give it to you for 60 days)')
    for w in ('SigmaNEST', 'ProNest', 'Lantek', 'Hetzner', 'home team', 'shown in rand'):
        if w.lower() in t.lower():
            bad.append(f'{f}: "{w}" must not appear')
    if no_nc.search(t) or 'unfolding not listed' in t:
        bad.append(f'{f}: says Xeronest lacks a feature the nesting page lists')
    for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try:
            json.loads(b)
        except ValueError as e:
            bad.append(f'{f}: structured data does not parse ({e})')
    for u in set(re.findall(r'(?:href|src|poster)="([^"]+)"', s)):
        if re.match(r'(https?:|mailto:|tel:|data:|//|javascript:|#)', u):
            continue
        p = u.split('#')[0].split('?')[0].lstrip('/')
        if p and not os.path.exists(p):
            bad.append(f'{f}: missing file {u}')
locs = [e.text for e in ET.parse('sitemap.xml').iter() if e.tag.endswith('loc')]
for l in locs:
    p = l.replace('https://xeronest.com/', '') or 'index.html'
    if p not in pages:
        bad.append(f'sitemap.xml: {l} does not exist')
    elif 'noindex' in pages[p] or f'<link rel="canonical" href="{l}"' not in pages[p]:
        bad.append(f'{p}: in the sitemap but noindex, or its canonical is different')
for f, s in pages.items():
    if 'content="noindex' not in s and 'https://xeronest.com/' + ('' if f == 'index.html' else f) not in locs:
        bad.append(f'{f}: public page missing from the sitemap')
# This repository is public: only files the website itself serves may be in it, never scripts, patches or notes.
import os, subprocess
SERVED = {'.html', '.css', '.js', '.jpg', '.jpeg', '.png', '.svg', '.webp', '.ico', '.mp4', '.webm', '.mp3', '.woff', '.woff2', '.txt', '.xml', '.json', '.webmanifest'}
OWN = {'CNAME', 'README.md', '.github/scripts/check_site.py', '.github/workflows/check-site.yml'}
for f in subprocess.run(['git', 'ls-files', '-z'], capture_output=True, text=True, check=True).stdout.split('\0'):
    if f and f not in OWN and (os.path.splitext(f)[1].lower() not in SERVED or f.split('/')[0].endswith('-src')):
        bad.append(f'{f}: not a website file. This repository is public, so it must not be here')
print('\n'.join('FAIL ' + b for b in bad) or f'OK: {len(pages)} pages, plans {plans}')
sys.exit(bool(bad))
