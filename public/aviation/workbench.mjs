// Editable scenario models. These assumptions belong only to the classroom.
export const models=[
 {title:'Reservation and fare desk',courses:[2,10,19,25],fields:['Travellers','Fare per person','Fees per person','Party transfer','Seats left'],defaults:[2,175,25,32,3],
 run:([people,fare,fee,transfer,seats])=>[['Party quote',(fare+fee)*people+transfer],['Capacity after request',seats-people],['Action',seats<people?'Waitlist • no seats held':'Quote only • reconfirm availability']]},
 {title:'Terminal staffing',courses:[0,4,8,12],fields:['Queue','Desk count','Hourly capacity per desk','New arrivals per hour'],defaults:[16,4,12,40],
 run:([queue,count,rate,arrivals])=>[['Hourly capacity',count*rate],['Queue after one hour',Math.max(0,queue+arrivals-count*rate)],['Trend',count*rate>arrivals?'Capacity exceeds arrivals':count*rate===arrivals?'No spare capacity':'Queue growing']]},
 {title:'Turnaround dependencies',courses:[9,15,24],fields:['Reporting stream A • minutes','Reporting stream B • minutes','Shared review • minutes','Target • minutes'],defaults:[12,18,5,22],
 run:([a,b,r,t])=>[['Critical stream',a===b?'Both':a>b?'A':'B'],['Earliest report',Math.max(a,b)+r+' min'],['Slack',t-Math.max(a,b)-r+' min'],['Status',t<Math.max(a,b)+r?'Escalate delay':'Confirm actual completion']]},
 {title:'Air waybill • fictional tariff',courses:[5,6,11,18],fields:['Pieces','Mass each • kg','Length • cm','Width • cm','Height • cm','Credits per kg'],defaults:[5,12,60,40,50,3],
 run:([n,m,l,w,h,c])=>{const volume=Math.ceil(n*l*w*h/6000),weight=n*m;return [['Total mass',weight+' kg'],['Volume units • round up at 6,000 cm³/kg',volume+' kg'],['Billable weight',Math.max(weight,volume)+' kg'],['Training quote',c*Math.max(weight,volume)]]}},
 {title:'Cabin and lounge support',courses:[1,13,16,23],fields:['Travellers requesting support','Confirmed places','Written updates requested','Written updates delivered'],defaults:[12,10,9,6],
 run:([people,places,requested,done])=>[['Places pending',Math.max(0,people-places)],['Updates pending',requested>people||done>requested?'Check counts':requested-done],['Handover',requested>people||done>requested?'Reconcile before reporting':places<people||done<requested?'Assign follow-up':'Confirm receipt privately']]},
 {title:'Executive charter quote',courses:[7,17],fields:['Charter credits','Handling','Cars','Cost per car','Alternative total'],defaults:[3200,430,2,85,3900],
 run:([base,h,n,car,alt])=>[['Option A',base+h+n*car],['Option B',alt],['A minus B',base+h+n*car-alt],['Decision','Check operator, scope and availability before any commitment']]},
 {title:'Flight and rail connection',courses:[14,22],fields:['Minutes available','Journey','Transfer','New delay'],defaults:[130,75,35,35],
 run:([window,time,transfer,delay])=>[['Original margin',window-time-transfer+' min'],['Revised margin',window-time-transfer-delay+' min'],['Action',window<=time+transfer+delay?'Request a revised connection':'Monitor the next update']]},
 {title:'Performance reporting',courses:[3,20,26],fields:['Scheduled departures','Cancellations','Late departures','Missing timestamps'],defaults:[160,10,18,0],
 run:([n,c,l,m])=>{const d=n-c-m;return [['Observed departures',d<l?'Check counts':d],['Late share',d>0&&l<=d?(100*l/d).toFixed(1)+'%':'No valid denominator'],['Coverage',m?'Report missing timestamps':'Check source completeness']]}},
 {title:'Technology lab capacity',courses:[21,27,28],fields:['Allocated devices','Unavailable devices','Learners','Hours','Hourly credits per working device'],defaults:[20,2,20,3,2],
 run:([total,off,n,h,c])=>off>total?[['Exception','Reconcile availability']]:[['Working devices',total-off],['Unplaced learners',Math.max(0,n-total+off)],['Operating credits',(total-off)*h*c]]}
]
export function calculate(model,values){
 if(values.length!==model.fields.length||values.some(n=>!Number.isInteger(n)||n<0||n>9999))throw Error('Check inputs')
 return model.run(values)
}
export function notebook(parent,id){
 const model=models.find(x=>x.courses.includes(id))
 const host=document.createElement('details')
 host.className='model'
 host.innerHTML='<summary>Try different figures • '+model.title+'</summary><p>Independent extension task. Change the assumptions and compare two cases. Figures here do not change your marked exercise.</p><form><div class="grid">'+model.fields.map((label,i)=>'<label>'+label+'<input type="number" min="0" max="9999" required value="'+model.defaults[i]+'"></label>').join('')+'</div><div class="row"><button>Save comparison</button><button type="reset">Restore inputs</button></div></form><div class="grid"><article aria-live="polite"></article><article>Save a comparison to keep the previous result alongside your current figures.</article></div>'
 const form=host.querySelector('form'),[current,baseline]=host.querySelectorAll('article')
 const paint=()=>{
  try{
   const values=Array.from(form.querySelectorAll('input'),x=>x.valueAsNumber)
   const summary=calculate(model,values)
   current.replaceChildren(...summary.map(([key,val])=>Object.assign(document.createElement('p'),{textContent:key+' • '+val})))
   return true
  }catch{current.textContent='Use whole numbers from 0 to 9999.';return false}
 }
 form.oninput=paint
 form.onreset=()=>queueMicrotask(paint)
 form.onsubmit=e=>{
  e.preventDefault()
  if(paint())baseline.replaceChildren(Object.assign(document.createElement('strong'),{textContent:'Comparison'}),...Array.from(current.children,x=>x.cloneNode(true)))
 }
 paint()
 parent.append(host)
}
