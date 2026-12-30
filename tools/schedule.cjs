// Google Calendar does not allow a direct browser fetch of the public iCal feed.
const ICAL = require('./ical.cjs')
const fs = require('node:fs')
const path = require('node:path')
const dir = path.resolve(__dirname,'..')
const feed = fs.readFileSync(path.join(dir,'schedule.html'),'utf8').match(/href="(https:\/\/calendar.google.com\/calendar\/ical\/[^"]+\.ics)"/)[1]
function events(text, now = Date.now()) {
  const calendar = new ICAL.Component(ICAL.parse(text))
  if (calendar.name !== 'vcalendar') throw Error('Unexpected calendar format')
  for (const zone of calendar.getAllSubcomponents('vtimezone')) ICAL.TimezoneService.register(zone)
  const all = calendar.getAllSubcomponents('vevent').map(c=>new ICAL.Event(c))
  const list = []
  for (const event of all) {
    if (event.isRecurrenceException()) continue
    const iter = event.iterator()
    for(let i=0;i<20000;i++) {
      const date = iter.next()
      if (!date || date.toJSDate().getTime()>now+366*86400000) break
      const {item,startDate,endDate} = event.getOccurrenceDetails(date)
      if (item.component.getFirstPropertyValue('status')==='CANCELLED') continue
      const start=startDate.toJSDate().getTime(),end=endDate.toJSDate().getTime()
      if (Math.max(end,start)+(startDate.isDate?8*3600000:0)<now) continue
      list.push({start,end,day:startDate.isDate?startDate.toString():null,title:item.summary||'Team event',location:item.location||''})
    }
  }
  return {updated:now,events:list.sort((a,b)=>a.start-b.start)}
}
async function refresh() {
  const response=await fetch(feed,{signal:AbortSignal.timeout(10000)})
  if (!response.ok) throw Error('Calendar unavailable')
  const data=events(await response.text())
  const dest=path.join(dir,'events.json')
  fs.writeFileSync(dest+'.tmp',JSON.stringify(data))
  fs.renameSync(dest+'.tmp',dest)
  console.log(data.events.length+' upcoming events')
}
module.exports=events
if(require.main===module) refresh().catch(e=>{console.error(e.message,e.cause?.message);process.exitCode=1})
