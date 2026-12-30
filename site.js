const $ = selector => document.querySelector(selector)
const toggle = $('#toggle')
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open))
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', e => { if (!e.target.closest('header')) menu(false) })
document.addEventListener('focusin', e => { if (!e.target.closest('header')) menu(false) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    menu(false)
    toggle.focus()
  }
})

function swipe(element, change) {
  let x, y
  element.addEventListener('touchstart', e => {
    x = e.touches[0].clientX
    y = e.touches[0].clientY
  }, {passive:true})
  element.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y)) change(dx < 0 ? 1 : -1)
  })
}

if ($('iframe')) {
  const calendar = $('iframe')
  const narrow = matchMedia('(max-width:740px)')
  function layout() {
    const url = calendar.dataset.url + '&showPrint=0&showCalendars=0&showTitle=0' + (narrow.matches ? '&mode=AGENDA' : '')
    if (calendar.src !== url) calendar.src = url
  }
  narrow.onchange = layout
  layout()
}
const roster = document.getElementById('roster')
const sheet = 'https://docs.google.com/spreadsheets/d/1unwB--_hRfkZqR1xow57x04LjTMftPGtvaI2fm0jMt8/export?format=csv&gid=0'
async function loadRoster() {
  const response = await fetch(sheet)
  if (!response.ok) throw Error('Unavailable')
  const grades = new Map()
  // The published component uses the second Firstname, Lastname, Grade group.
  for (const row of (await response.text()).split(/\r?\n/).slice(1)) {
    const columns = [...(','+row).matchAll(/,("(?:[^"]|"")*"|[^,]*)/g)].map(m=>m[1].replace(/^"|"$/g,'').replace(/""/g,'"').trim())
    const [first,last,grade] = columns.slice(3)
    if (!first || !/^(9|10|11|12)$/.test(grade)) continue
    if (!grades.has(grade)) grades.set(grade,[])
    grades.get(grade).push(first+' '+last)
  }
  if (!grades.size) throw Error('Empty')
  function render() {
    const query = $('#search').value.toLowerCase().trim()
    const filter = $('#grade').value
    let total = 0
    roster.replaceChildren()
    for (const [grade,group] of [...grades].sort(([a],[b])=>a-b)) {
      if (filter && filter !== grade) continue
      const names = group.filter(name => name.toLowerCase().includes(query))
      if (!names.length) continue
      total += names.length
      const heading = document.createElement('h2')
      heading.textContent = grade+'th grade'
      const count = document.createElement('span')
      count.textContent = names.length + (names.length === 1 ? ' player' : ' players')
      heading.append(count)
      const grid = document.createElement('ul')
      for (const name of names.sort((a,b)=>a.slice(a.indexOf(' ')).localeCompare(b.slice(b.indexOf(' '))))) {
        const item = document.createElement('li')
        item.textContent = name
        grid.append(item)
      }
      roster.append(heading,grid)
    }
    const all = [...grades.values()].flat().length
    $('#reset').hidden = !query && !filter
    $('#result').textContent = total ? ((filter || query) ? total+' of '+all+' players' : all+' players') : 'No matches. Try another name or grade.'
  }
  $('#reset').onclick = () => {
    $('#search').value = $('#grade').value = ''
    render()
    $('#search').focus()
  }
  $('#search').oninput = $('#grade').onchange = render
  render()
}
if (roster) loadRoster().catch(()=>{
  const link = document.createElement('a')
  link.href = 'contact.html'
  link.textContent = 'Contact the coaches for the latest list.'
  roster.replaceChildren('Live roster unavailable. ',link)
})
if ($('#photos')) {
  const viewer = $('dialog')
  const keys = ['senior-night','nm-var-tournament','synergy-clinic','2025-banquet']
  const covers = [2,7,1,2]
  let current, index
  function move(step) {
    index = (index + step + current.images.length) % current.images.length
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('dialog img').animate([{opacity:0.3},{opacity:1}],{duration:240})
    }
    $('dialog img').src = current.images[index]
    $('dialog img').alt = current.title + ', photo ' + (index+1)
    $('dialog span').textContent = (index+1)+' / '+current.images.length
  }
  function album(selected) {
    current = ALBUMS[selected]
    document.querySelectorAll('#albums button').forEach((btn,i) => btn.setAttribute('aria-pressed',i===selected))
    $('#albumname').textContent = current.title.split(' · ')[0]
    $('#external').href = current.link
    $('#photos').replaceChildren()
    current.images.forEach((src,i) => {
      const button = document.createElement('button')
      const image = new Image()
      image.loading = 'lazy'
      image.src = src
      image.alt = current.title+', photo '+(i+1)
      button.append(image)
      button.style.animationDelay = Math.min(i,8)*35+'ms'
      button.onclick = () => { index=i; move(0); viewer.showModal() }
      $('#photos').append(button)
    })
  }
  ALBUMS.forEach((item,i) => {
    const button = document.createElement('button')
    const cover = new Image()
    cover.alt = ''
    cover.src = item.images[covers[i]]
    const title = document.createElement('strong')
    title.textContent = item.title.split(' · ')[0]
    const date = document.createElement('small')
    date.textContent = item.title.split(' · ')[1]+' · '+item.images.length+' photos'
    button.append(cover,title,date)
    button.onclick = () => {
      history.replaceState(null,'','#'+keys[i])
      album(i)
      if (innerWidth<740) $('#albumname').scrollIntoView({block:'start'})
    }
    $('#albums').append(button)
  })
  const fromHash = () => album(Math.max(0,keys.indexOf(location.hash.slice(1))))
  fromHash()
  window.addEventListener('hashchange',fromHash)
  $('dialog button').onclick = () => viewer.close()
  $('dialog button:nth-of-type(2)').onclick = () => move(-1)
  $('dialog button:last-of-type').onclick = () => move(1)
  viewer.onkeydown = e => {
    if (e.key === 'ArrowRight') move(1)
    if (e.key === 'ArrowLeft') move(-1)
  }
  swipe(viewer,move)
}
