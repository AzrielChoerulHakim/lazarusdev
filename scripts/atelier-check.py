"""Serve dist on localhost:8820. No messages are sent."""
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect
import os

url = 'http://localhost:8820/layanan.html'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv('CHROMIUM'),
        args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    errors = []
    for w,h in [(390,844),(1440,900)]:
        q = b.new_page(viewport=dict(width=w,height=h), is_mobile=w<720,has_touch=w<720)
        q.on('pageerror',lambda e:errors.append(str(e)))
        q.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        q.goto(url+'?design=mode#pesan')
        expect(q.locator('#config-design')).to_have_text('MØDE')
        expect(q.locator('#order-plan')).to_have_value('Standard')
        for i,slug in enumerate(['foreshore','halfmile','ninth-meridian','cullet','mode','pencil-sketch','orbit-timeline']):
            q.locator('#thumbnails button').nth(i).click()
            expect(q.locator('#order-design')).to_have_value(slug)
            expect(q.locator('#configuration-stage img')).to_be_visible()
            assert q.locator('#demo').get_attribute('href')==q.locator('#configuration-stage a').evaluate('e=>e.href')
            assert slug in q.locator('#orbit-link').get_attribute('href')
        q.select_option('#order-plan','Premium')
        expect(q.locator('#order-amount')).to_have_text('Rp 249.000')
        q.fill('#order-note','Galeri foto & résumé')
        q.select_option('#order-plan','Business / UMKM')
        q.click('#edit-addons')
        q.fill('#addon-0','2')
        q.check('#addon-2')
        expect(q.locator('#total')).to_have_text('Rp 1.074.000')
        expect(q.locator('#dp')).to_have_text('Rp 537.000')
        q.locator('.running-total a' if w<720 else '.estimate a').click()
        q.locator('.receipt summary').click()
        msg=q.locator('#order-output').input_value()
        assert all(x in msg for x in ['Orbit Timeline','Rp 1.074.000','Galeri foto & résumé','Rp 537.000'])
        target=urlparse(q.locator('#whatsapp-order').get_attribute('href'))
        assert target.netloc=='wa.me' and msg in parse_qs(target.query)['text'][0]
        with q.expect_download() as download:
            q.click('#save-order')
        assert download.value.path().read_text()==msg
        q.reload()
        expect(q.locator('#order-output')).to_have_value(msg)
        q.goto(url+'?design=cullet#pesan')
        expect(q.locator('#order-design')).to_have_value('cullet')
        expect(q.locator('#order-note')).to_have_value('Galeri foto & résumé')
        q.locator('[data-plan=Standard]').click()
        assert 'Rp 179.000' in q.locator('#order-output').input_value() and 'DP 50%' not in q.locator('#order-output').input_value()
        q.goto(url+'#design-finder')
        q.locator('[data-choose-design]').first.click()
        expect(q.locator('#design-finder')).not_to_have_attribute('open','')
        q.goto(url+'#wedding')
        for key,value in [('couple','Nara dan Bima'),('day','2027-07-17'),('place','Jakarta')]:
            q.fill('[name='+key+']',value)
        requests=[]
        def intercept(route):
            requests.append(route.request.url)
            route.abort()
        q.route('https://wa.me/**',intercept)
        expect(q.locator("#couple-preview")).to_have_text("Nara dan Bima")
        expect(q.locator("#day-preview")).to_contain_text("17 Juli 2027")
        q.locator('#wedding-request button').click(no_wait_after=True)
        q.wait_for_timeout(350)
        assert requests and 'Nara dan Bima' in parse_qs(urlparse(requests[0]).query)['text'][0]
        q.close()
        print(w, 'order, price, draft, design finder and wedding OK',flush=True)
    assert not errors,errors
    b.close()
