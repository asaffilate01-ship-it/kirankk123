from playwright.sync_api import sync_playwright
from subprocess import Popen
import os,json,hashlib
users=[dict(id='student',digest=hashlib.sha256(b'testkey').hexdigest(),role='learner',region='UK')]
p=Popen(['node','aviation/service.mjs'],env={**os.environ,'ACADEMY_USERS':json.dumps(users),'ACADEMY_DB':':memory:'})
try:
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--disable-gpu'])
  page=b.new_page()
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  for width,locale in [(360,'DE'),(768,'PK'),(1440,'UK')]:
   page.set_viewport_size({'width':width,'height':860})
   page.goto('http://127.0.0.1:8787/aviation.html?country='+locale)
   for i in [0,1,2,3,4,5,6,8,7]:
    page.locator('nav a').nth(i).click()
    page.wait_for_selector('nav a[aria-current][href="#'+str(i)+'"]')
    assert page.evaluate('document.body.scrollWidth<=innerWidth'),(i,width)
    if i==0:
     assert page.locator('article').count()==29
     page.fill('#find','Amadeus')
     assert page.locator('article').count()==2
    if i in [2,3]:
     page.locator('article button').first.click()
     page.locator('input[type=radio]').first.check()
     page.click('#quiz button')
     page.wait_for_selector('button[data-retry]')
    if i==5:page.locator('article button').last.click()
    if i==6:
     page.fill('#delay','45')
     assert 'Review rebooking' in page.inner_text('#trace')
   if locale=='UK':
    page.fill('#login input','testkey')
    page.click('#login button')
    page.click('form[data-action=apply] button')
    page.click('form[data-action=practice] button')
    page.wait_for_selector('text=Unverified drill')
    page.click('#exit')
  assert not errors,errors
  print('Passed all tabs, 3 regions, 3 viewport widths and learner API')
finally:p.terminate()
