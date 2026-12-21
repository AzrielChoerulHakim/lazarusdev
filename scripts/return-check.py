"""Run against dist on localhost:8814 with CHROMIUM set to the browser path."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.getenv("STUDIO_URL", "http://localhost:8814/")
with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--disable-webgl"])
    for width, height in [(320,568), (390,844), (844,390), (1024,768)]:
        page = browser.new_page(viewport=dict(width=width,height=height),
                                is_mobile=width<950, has_touch=True, reduced_motion="reduce")
        page.goto(base+"layanan.html?design=cullet#pesan")
        if width < 950:
            for section in ["business","wedding","personal","pesan"]:
                page.tap("#menu-toggle")
                expect(page.locator("#site-nav")).to_be_visible()
                page.wait_for_timeout(100)
                page.tap(f'#site-nav [href="#{section}"]')
                expect(page.locator("#site-nav")).to_be_hidden()
                page.wait_for_function("""id=>{
                    const top=document.getElementById(id).getBoundingClientRect().top;
                    return top>=-1 && top<=document.querySelector('.mast').offsetHeight+18;
                }""",arg=section,timeout=3000)
        page.click("#orbit-link")
        expect(page.locator('[data-direction="cullet"] .actions')).to_be_in_viewport(ratio=.99)
        cards = page.locator(".design-entry")
        slugs = cards.evaluate_all("cards=>cards.map(c=>c.dataset.direction)")
        assert len(slugs)==7
        for slug in slugs:
            page.goto(base+"?preview="+slug+"#desain")
            card = page.locator(f'[data-direction="{slug}"]')
            expect(card.locator(".actions")).to_be_in_viewport(ratio=.99)
            image = card.locator(".catalogue-poster").bounding_box()
            assert abs(image["height"]-image["width"]*10/16)<1
            assert page.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1")
        print(width, "navigation, 7 preview links and poster sizes OK",flush=True)
        page.close()
    page = browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    pending=[]
    page.route("**/scene.js*",lambda r:pending.append(r))
    page.goto(base+"?preview=mode#desain",wait_until="domcontentloaded")
    page.tap("#boot button")
    for request in pending:
        request.abort()
    page.wait_for_timeout(200)
    expect(page.locator('[data-direction="mode"] .actions')).to_be_in_viewport(ratio=.99)
    print("Light view during startup OK")
    browser.close()
