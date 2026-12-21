from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlparse,parse_qs
import os
url=os.getenv('STUDIO_URL','http://localhost:8814/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 errors=[]
 def tab(w,h,motion='reduce'):
  page=b.new_page(viewport=dict(width=w,height=h),is_mobile=w<720,has_touch=w<720,reduced_motion=motion)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  page.add_init_script("Object.defineProperty(navigator,'share',{value:async ({url})=>window.shared=url})")
  return page
 q=tab(390,844)
 q.goto(url)
 rows=q.locator('.design-entry')
 links=rows.evaluate_all("els=>els.map(e=>[e.dataset.direction,e.querySelector('.actions a').href,e.querySelector('.design-preview').href])")
 plans=q.locator('.tariff a[href*="plan="]').evaluate_all('els=>els.map(e=>e.href)')
 for i,(slug,href,demo) in enumerate(links):
  rows.nth(i).locator('button').click()
  assert q.evaluate('window.shared')==demo
  q.goto(href)
  expect(q.locator('#order-design')).to_have_value(slug)
  q.goto(url)
 print('7 shares and order choices OK',flush=True)
 for href in plans:
  q.goto(href)
  expect(q.locator('#order-plan')).to_have_value(parse_qs(urlparse(href).query)['plan'][0])
 assert len(plans)==3
 print('3 plans OK',flush=True)
 for path in ['wedding/','roti-sore/','layanan.html#wedding','?design=mode#pesan']:
  q.goto(url+path,wait_until='domcontentloaded')
  if path.startswith('?'):expect(q.locator('#order-design')).to_have_value('mode')
 q.close()
 for w,h in [(320,568),(390,844),(1440,900)]:
  q=tab(w,h,'no-preference')
  q.goto(url)
  q.wait_for_selector('html:not(.booting) .flying',timeout=18000)
  assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
  q.locator('.mast [href="#desain"]').click()
  q.wait_for_selector('.pinned .system.gpu',timeout=12000)
  q.wait_for_timeout(550)
  print('visual',w,q.locator('.selected .actions').bounding_box(),flush=True)
  q.locator('.selected [data-share]').click(timeout=6000)
  assert q.evaluate('window.shared')==links[0][2]
  q.locator('.selected .actions a').click()
  expect(q.locator('#order-design')).to_have_value('foreshore')
  q.close()
 q=tab(390,844,'no-preference')
 q.goto(url+'bagikan/mode/',wait_until='commit')
 q.wait_for_selector('html:not(.booting) .pinned .selected[data-direction=mode]',timeout=16000)
 expect(q.locator('.selected .actions')).to_be_in_viewport()
 print('shared permalink OK',flush=True)
 print('errors',errors)
 assert not errors
 b.close()
