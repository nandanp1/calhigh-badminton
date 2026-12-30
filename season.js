const motionOK = !matchMedia('(prefers-reduced-motion: reduce)').matches
if (motionOK && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.remove('pending')
      reveal.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.reveal').forEach(el => {
    el.classList.add('pending')
    reveal.observe(el)
  })
}
document.querySelectorAll('.tasks input').forEach((input,i) => {
  const key = 'cal-badminton:2026:step-'+i
  try { input.checked = localStorage.getItem(key) === 'done' } catch {}
  input.onchange = () => {
    try {
      if (input.checked) localStorage.setItem(key,'done')
      else localStorage.removeItem(key)
    } catch { document.querySelector('.hint').textContent = 'Progress lasts for this page visit. Use the forms to submit your information.' }
  }
})
if (motionOK) document.querySelectorAll('details').forEach(detail => {
  detail.addEventListener('toggle',()=>{
    if (detail.open) detail.lastElementChild.animate([{opacity:0,translate:'0 -5px'},{opacity:1,translate:'0 0'}],{duration:220})
  })
})
const eventsBox=document.getElementById('events')
async function loadEvents() {
  const home=document.body.classList.contains('home')
  const zone='America/Los_Angeles'
  const format=(n,options,timeZone=zone)=>new Intl.DateTimeFormat('en-US',{timeZone,...options}).format(n)
  const response=await fetch('./events.json',{cache:'no-cache'})
  if (!response.ok) throw Error()
  const {updated,events}=await response.json()
  const now=Date.now()
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(now)
  const upcoming=events.filter(e=>e.day ? e.day>=today : Math.max(e.end,e.start)>now)
  if (now-updated>86400000) throw Error()
  if (!upcoming.length) {
    eventsBox.textContent=home ? 'No upcoming events posted. Interested in playing?' : 'No upcoming events are posted. Check back for practice and match dates, or contact the coaches about tryouts.'
    const a=document.createElement('a')
    a.href='contact.html#join'
    a.textContent=home?'How to join':'Tryout information'
    eventsBox.append(' ',a)
    return
  }
  eventsBox.replaceChildren()
  for (const event of upcoming.slice(0,home?1:8)) {
    const row=document.createElement('div')
    row.className='event'
    const when=document.createElement('time')
    when.dateTime=event.day||new Date(event.start).toISOString()
    when.textContent=format(event.start,{weekday:'short',month:'short',day:'numeric'},event.day?'UTC':zone)
    const name=document.createElement('strong')
    name.textContent=event.title
    const location=document.createElement('span')
    const time=event.day?'All day':format(event.start,{hour:'numeric',minute:'2-digit'})
    location.textContent=[time,event.location].filter(Boolean).join(' · ')
    row.append(when,name,location)
    eventsBox.append(row)
  }
}
if(eventsBox) loadEvents().catch(()=>{
  eventsBox.textContent='Check the team calendar for the latest dates and locations.'
})
