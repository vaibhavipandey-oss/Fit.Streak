(() => {
  const $ = id => document.getElementById(id);
  const STORAGE_KEY = 'fitstreak.entries.v1';
  const GOAL_KEY = 'fitstreak.goal.v1';
  let entries = loadEntries();
  let goal = Number(localStorage.getItem(GOAL_KEY)) || 300;
  let toastTimer;

  function loadEntries() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(data) ? data.filter(validStoredEntry) : [];
    } catch { return []; }
  }
  function validStoredEntry(e) {
    return e && typeof e.id === 'string' && isValidDate(e.date) &&
      typeof e.activity === 'string' && Number.isInteger(e.minutes) && e.minutes > 0 &&
      Number.isInteger(e.energy) && e.energy >= 1 && e.energy <= 5;
  }
  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    localStorage.setItem(GOAL_KEY, String(goal));
  }
  function localDate(d = new Date()) {
    const y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), day = String(d.getDate()).padStart(2,'0');
    return `${y}-${m}-${day}`;
  }
  function isValidDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
    const [y,m,d] = s.split('-').map(Number);
    const dt = new Date(y,m-1,d);
    return dt.getFullYear() === y && dt.getMonth() === m-1 && dt.getDate() === d;
  }
  function dateOffset(days) { const d = new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+days); return localDate(d); }
  function last7() { const start = dateOffset(-6), end = localDate(); return entries.filter(e => e.date >= start && e.date <= end); }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function fmtDate(s) { return new Date(`${s}T12:00:00`).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}); }
  function iconFor(a) { return ({Walking:'↗',Cycling:'⌁',Running:'➜',Sports:'◈',Dancing:'♪','Yoga / Stretching':'✧',Other:'＋'})[a] || '•'; }
  function showToast(msg) { const t=$('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove('show'),2200); }

  function render() {
    const week = last7(), total = week.reduce((s,e)=>s+e.minutes,0);
    const days = new Set(week.map(e=>e.date)).size;
    $('totalMinutes').textContent = total;
    $('heroMinutes').textContent = total;
    $('activeDays').innerHTML = `${days}<span class="stat-unit">/ 7</span>`;
    $('goalDisplay').textContent = goal;
    const pct = Math.round(total / goal * 100);
    $('progressPercent').textContent = `${pct}%`;
    $('progressCaption').textContent = `${total} of ${goal} min`;
    $('progressFill').style.width = `${Math.min(100,pct)}%`;
    $('progressBar').setAttribute('aria-valuenow',String(Math.min(100,pct)));
    $('goalFoot').textContent = `${goal} min goal`;
    $('goalInput').value = goal;
    renderChart(week);
    renderAlerts(total);
    renderHistory();
  }
  function renderChart(week) {
    const totals = {};
    week.forEach(e => totals[e.activity]=(totals[e.activity]||0)+e.minutes);
    const sorted = Object.entries(totals).sort((a,b)=>b[1]-a[1]);
    if (!sorted.length) { $('activityChart').innerHTML='<p class="empty-chart">Log an activity to see your chart.</p>'; return; }
    const max = Math.max(...sorted.map(x=>x[1]));
    $('activityChart').innerHTML = sorted.map(([name,value]) => `
      <div class="bar-item" title="${esc(name)}: ${value} minutes">
        <span class="bar-value">${value}</span>
        <div class="bar" style="height:${Math.max(4,value/max*100)}%"></div>
        <span class="bar-label">${esc(name)}</span>
      </div>`).join('');
  }
  function renderAlerts(total) {
    const remaining = Math.max(0,goal-total);
    const recent = new Set(entries.map(e=>e.date));
    let inactive = true;
    for (let i=0;i<3;i++) if (recent.has(dateOffset(-i))) inactive=false;
    const messages = [];
    if (inactive) messages.push({text:'No activity logged for 3 days. Time to move!',kind:'nudge'});
    else messages.push({text:'You have logged movement recently. Keep building a routine that works for you.',kind:'nudge'});
    if (remaining>0) messages.push({text:`You’re ${remaining} minutes short of this week’s goal.`,kind:'info'});
    else messages.push({text:'Weekly goal reached! Take a moment to appreciate your consistency.',kind:'info'});
    $('alerts').innerHTML = messages.map(m=>`<div class="alert ${m.kind==='info'?'info':''}"><span class="alert-dot"></span><span>${esc(m.text)}</span></div>`).join('');
  }
  function renderHistory() {
    const search = $('searchInput').value.trim().toLowerCase();
    const from = $('fromDate').value, to = $('toDate').value;
    let filtered = [...entries].sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);
    if (search) filtered=filtered.filter(e=>e.activity.toLowerCase().includes(search));
    if (from) filtered=filtered.filter(e=>e.date>=from);
    if (to) filtered=filtered.filter(e=>e.date<=to);
    $('historyCount').textContent = `${filtered.length} ${filtered.length===1?'entry':'entries'}`;
    if (!filtered.length) {
      $('historyList').innerHTML='<div class="empty-state"><span>◌</span><strong>No matching entries</strong><p>Try another search or date range, or add an activity.</p></div>';
      return;
    }
    $('historyList').innerHTML=filtered.map(e=>`
      <div class="history-item">
        <div class="activity-bubble">${iconFor(e.activity)}</div>
        <div class="history-main"><strong>${esc(e.activity)}</strong><small>${fmtDate(e.date)} · Energy ${e.energy}/5</small></div>
        <div class="history-minutes">${e.minutes} <small>min</small></div>
        <div class="item-actions"><button class="icon-button" data-edit="${e.id}" aria-label="Edit ${esc(e.activity)}">✎</button><button class="icon-button" data-delete="${e.id}" aria-label="Delete ${esc(e.activity)}">×</button></div>
      </div>`).join('');
  }
  function resetForm() {
    $('activityForm').reset(); $('editId').value=''; $('activityDate').value=localDate();
    $('formTitle').textContent='Add an entry'; $('submitButton').innerHTML='Save activity <span>↗</span>';
    $('cancelEdit').classList.add('hidden'); $('formError').textContent='';
  }
  function startEdit(id) {
    const e=entries.find(x=>x.id===id); if(!e) return;
    $('editId').value=e.id; $('activityDate').value=e.date; $('activityType').value=e.activity;
    $('minutes').value=e.minutes; $('energy').value=String(e.energy);
    $('formTitle').textContent='Edit entry'; $('submitButton').innerHTML='Save changes <span>↗</span>';
    $('cancelEdit').classList.remove('hidden'); $('formError').textContent='';
    $('entryPanel').scrollIntoView({behavior:'smooth',block:'start'});
  }

  $('activityDate').value=localDate();
  $('activityForm').addEventListener('submit',ev=>{
    ev.preventDefault();
    const date=$('activityDate').value, activity=$('activityType').value;
    const minutes=Number($('minutes').value), energy=Number($('energy').value), editId=$('editId').value;
    let error='';
    if(!date||!activity||!$('minutes').value||!$('energy').value) error='Please complete every field.';
    else if(!isValidDate(date)) error='Enter a valid calendar date.';
    else if(date>localDate()) error='Activity date cannot be in the future.';
    else if(!Number.isInteger(minutes)||minutes<1||minutes>1440) error='Minutes must be a whole number from 1 to 1,440.';
    else if(!Number.isInteger(energy)||energy<1||energy>5) error='Energy rating must be between 1 and 5.';
    if(error){$('formError').textContent=error;return;}
    const record={id:editId||`${Date.now()}-${Math.random().toString(16).slice(2)}`,date,activity,minutes,energy,createdAt:Date.now()};
    if(editId){const idx=entries.findIndex(e=>e.id===editId);if(idx>=0)entries[idx]=record;showToast('Activity updated.');}
    else {entries.push(record);showToast('Activity saved.');}
    persist(); resetForm(); render();
  });
  $('cancelEdit').addEventListener('click',resetForm);
  $('saveGoal').addEventListener('click',()=>{
    const value=Number($('goalInput').value);
    if(!Number.isInteger(value)||value<1||value>10080){showToast('Enter a whole-number goal from 1 to 10,080.');return;}
    goal=value;persist();render();showToast('Weekly goal updated.');
  });
  $('historyList').addEventListener('click',ev=>{
    const edit=ev.target.closest('[data-edit]'), del=ev.target.closest('[data-delete]');
    if(edit) startEdit(edit.dataset.edit);
    if(del){const e=entries.find(x=>x.id===del.dataset.delete);if(e&&confirm(`Delete ${e.activity} on ${fmtDate(e.date)}?`)){entries=entries.filter(x=>x.id!==e.id);persist();render();showToast('Entry deleted.');}}
  });
  ['searchInput','fromDate','toDate'].forEach(id=>$(id).addEventListener(id==='searchInput'?'input':'change',renderHistory));
  $('clearFilters').addEventListener('click',()=>{$('searchInput').value='';$('fromDate').value='';$('toDate').value='';renderHistory();});
  $('sampleData').addEventListener('click',()=>{
    if(entries.length&&!confirm('Add fictional sample entries to your existing history?'))return;
    const samples=[[-1,'Walking',25,4],[-2,'Cycling',35,4],[-3,'Sports',45,5],[-5,'Yoga / Stretching',20,3],[-6,'Walking',30,4]];
    samples.forEach(([offset,activity,minutes,energy],i)=>entries.push({id:`sample-${Date.now()}-${i}`,date:dateOffset(offset),activity,minutes,energy,createdAt:Date.now()+i}));
    persist();render();showToast('Fictional sample data added.');
  });
  $('clearData').addEventListener('click',()=>{
    if(confirm('Clear every saved activity and reset the weekly goal to 300 minutes?')){entries=[];goal=300;persist();resetForm();render();showToast('All local data cleared.');}
  });
  render();
})();