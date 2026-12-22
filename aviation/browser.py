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
    if i:page.locator('nav a').nth(i).click()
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
   page.goto('http://127.0.0.1:8787/aviation.html?country='+locale+'#9/8')
   page.wait_for_selector('#start')
   assert page.locator('.unit').count()==21
   assert page.locator('.workshop').count()==12
   page.locator('.workshop summary').nth(10).click()
   assert '17:05' in page.locator('.workshop').nth(10).inner_text()
   assert page.evaluate('document.body.scrollWidth<=innerWidth')
   page.locator('.unit input[type=checkbox]').first.check()
   page.click('#nav a[href="#12"]')
   page.wait_for_selector('#finder')
   assert '1 of ' in page.inner_text('.feature')
   assert page.locator('.routes article').count()==18
   assert page.evaluate('document.body.scrollWidth<=innerWidth')
   page.fill('#finder input','Highfield')
   assert page.locator('.routes article').count()==1
   page.click('#nav a[href="#11"]')
   page.select_option('#track','experienced')
   page.locator('#checks input').first.check()
   assert '1 of 9' in page.inner_text('#remaining')
   assert page.evaluate('document.body.scrollWidth<=innerWidth')
   page.goto('http://127.0.0.1:8787/aviation.html?country='+locale+'#9/8')
   assert page.locator('.unit input:checked').count()==1
   page.click('#start')
   assert page.locator('#jump option').count()==100
   page.locator('input[name=answer]').first.check()
   page.click('#next')
   page.click('#flag')
   page.select_option('#jump','0')
   assert page.locator('input:checked').count()==1
   page.once('dialog',lambda d:d.accept())
   page.click('#submit')
   page.wait_for_selector('#review')
   assert page.locator('.unit').count()==100
   assert page.evaluate('document.body.scrollWidth<=innerWidth')
   page.goto('http://127.0.0.1:8787/aviation.html?country='+locale+'#10/8')
   page.fill('#calc input','20')
   page.click('#calc button')
   page.locator('#decision input').first.check()
   page.fill('#decision textarea','<b>Fictional handover</b> to the desk by noon.')
   with page.expect_download() as result:
    page.click('#decision button')
    page.click('#record')
   page.click('a[href="#10/review"] >> nth=0')
   page.set_input_files('#bench input',result.value.path())
   page.wait_for_selector('#preview blockquote')
   assert page.locator('#preview blockquote b').count()==0
   assert page.evaluate('document.body.scrollWidth<=innerWidth')
   page.click('a[href="#10/desk"]')
   for text in ['Hold seats','Attempt payment','Check settlement','Issue ticket','Check in','Read delay notice','Refer to transfers','Confirm handover']:
    page.get_by_role("button",name=text,exact=True).click()
   assert 'CLOSED' in page.inner_text('#deskStage')
   page.click('a[href="#10/plan"]')
   page.select_option('#planCourse','23')
   assert page.inner_text('#objective')
   assert page.evaluate('document.body.scrollWidth<=innerWidth')
  page.evaluate("""async ()=>{
   const {classroom}=await import('/aviation/classroom.mjs')
   const root=document.querySelector('main')
   const log=[{revision:1,time:'2026-12-22T12:00:00Z',status:'submitted',payload:{note:'<b>Test fictional note</b>',choice:'Refer',value:20}}]
   await classroom(root,'tutor',async b=>{
    if(b.op==='list')return [{id:'synthetic',course:8,learner:'LE1',tutor:'TU2',log}]
    if(b.op!=='mark'||b.revision!==1||b.marks.length!==4)throw Error()
    log.push({revision:2,status:b.decision,time:'2026-12-22T12:10:00Z',payload:b})
   })
  }""")
  assert not page.locator('main details b').count()
  for select in page.locator('main select').all():select.select_option('2')
  page.fill('main textarea','Fictional classroom feedback')
  page.click('button[value=reviewed]')
  page.wait_for_selector('text=Fictional classroom feedback')
  from pathlib import Path
  from subprocess import run
  from tempfile import TemporaryDirectory
  with TemporaryDirectory() as temp:
   html=Path(temp)/'practice.html'
   run(['node','aviation/pack-offline.mjs',str(html)],check=True)
   page.goto(html.as_uri()+'#10')
   page.wait_for_selector('#bench article')
   assert page.locator('#bench article').count()==29
   page.goto(html.as_uri()+'#10/11')
   page.click('.model summary')
   page.click('.model button[type=reset]')
   page.click('.model button:not([type])')
   assert '300' in page.locator('.model article').last.inner_text()
   page.fill('.model input:first-of-type >> nth=0','10')
   assert '600' in page.locator('.model article').first.inner_text()
   assert '300' in page.locator('.model article').last.inner_text()
   page.goto(html.as_uri()+'#9/8')
   page.click('#start')
   assert page.locator('#jump option').count()==100
  assert not errors,errors
  print('Passed all tabs, 3 regions, 3 viewport widths and learner API')
finally:p.terminate()
