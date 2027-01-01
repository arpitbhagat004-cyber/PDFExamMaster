// Exam Tracker v3.1 — All-in-One Verified File
(function initExamTrackerV3() {
  const V3_KEY = 'exam_tracker_v3';
  const GULLU_API_URL = 'https://gullu-ai.arpitbhagat004.workers.dev';
  const APP_VERSION = '3.1';

  const DEFAULT_DATES = {
    general: { label: 'SSC / Railway Exam', date: '2027-06-15' },
    upsc: { label: 'UPSC Prelims', date: '2027-05-30' },
    neet: { label: 'NEET (UG)', date: '2027-05-02' },
    jee: { label: 'JEE Mains (Session 1)', date: '2027-01-25' },
    sainik: { label: 'Sainik School (AISSEE)', date: '2027-01-24' },
    simultala: { label: 'Simultala School (SAV)', date: '2027-10-18' },
    navodaya: { label: 'Navodaya (JNVST)', date: '2027-01-17' },
    iiser: { label: 'IISER (IAT)', date: '2027-05-23' }
  };

  function loadV3() {
    try {
      const r = localStorage.getItem(V3_KEY);
      if (r) return JSON.parse(r);
    } catch (e) {}
    return { profile: null, dates: DEFAULT_DATES, completedChapters: {}, gulluMsgs: [] };
  }

  const v3 = loadV3();

  const CHAPTERS = {
    neet: ['Biology: Cell Structure & Function', 'Biology: Human Physiology', 'Biology: Plant Physiology', 'Biology: Genetics & Evolution', 'Biology: Ecology', 'Chemistry: Chemical Bonding', 'Chemistry: Thermodynamics', 'Chemistry: Equilibrium', 'Chemistry: Organic Basics (GOC)', 'Physics: Kinematics & Laws of Motion', 'Physics: Optics', 'Physics: Electrostatics & Current'],
    jee: ['Physics: Kinematics & NLM', 'Physics: Work, Energy & Power', 'Physics: Electrostatics', 'Physics: Current Electricity', 'Physics: Ray & Wave Optics', 'Chemistry: Atomic Structure', 'Chemistry: Chemical Bonding', 'Chemistry: GOC & Hydrocarbons', 'Maths: Quadratic Equations', 'Maths: Limits & Derivatives', 'Maths: Integration', 'Maths: Matrices & Determinants'],
    upsc: ['Polity: Constitution & Articles', 'Polity: Parliament & Executive', 'History: Ancient & Medieval India', 'History: Modern History (1857-1947)', 'Geography: Indian Rivers & Climate', 'Economy: Budget & Banking', 'Environment: Biodiversity & Climate', 'Science & Tech Basics'],
    general: ['Maths: Percentage & Profit-Loss', 'Maths: Ratio & Proportion', 'Maths: Time, Speed & Distance', 'Maths: Simple & Compound Interest', 'Reasoning: Number Series & Analogy', 'Reasoning: Coding-Decoding', 'GK: Indian Polity & History', 'GK: General Science Basics'],
    sainik: ['Maths: Fractions & Decimals', 'Maths: LCM & HCF', 'Maths: Percentage & Profit-Loss', 'Maths: Area, Perimeter & Volume', 'Maths: Speed, Distance & Time', 'GK: Indian History & Culture', 'GK: Science & Human Body', 'Reasoning: Series & Patterns'],
    simultala: ['Maths: Number System & LCM/HCF', 'Maths: Profit, Loss & Percentage', 'Maths: Geometry & Mensuration', 'Science: Light, Force & Energy', 'Science: Human Body & Plants', 'Social: Bihar GK & Indian History', 'Hindi & English Grammar'],
    navodaya: ['Mental Ability: Odd Man Out', 'Mental Ability: Figure Matching', 'Mental Ability: Series & Patterns', 'Maths: Number System & Fractions', 'Maths: Percentage & Profit-Loss', 'Maths: Area & Perimeter', 'Language: Comprehension Passages'],
    iiser: ['Biology: Cell & Genetics', 'Biology: Human & Plant Physiology', 'Chemistry: Bonding & Thermodynamics', 'Chemistry: Organic Mechanisms', 'Physics: Mechanics & Gravitation', 'Physics: Electricity & Magnetism', 'Maths: Calculus & Vectors', 'Maths: Probability & Matrices']
  };

  function saveV3() { try { localStorage.setItem(V3_KEY, JSON.stringify(v3)); } catch (e) {} }
  function esc(s) { return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function openYT(query) {
    const url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query);
    if (!navigator.onLine) { if (typeof toast === 'function') toast('You are offline. Turn on internet to watch One-Shot videos.'); return; }
    if (window.AndroidBridge && window.AndroidBridge.openExternalUrl) window.AndroidBridge.openExternalUrl(url);
    else window.open(url, '_blank');
  }
  function daysLeft(dateStr) {
    const diff = new Date(dateStr + 'T00:00:00') - new Date();
    return Math.max(0, Math.ceil(diff / 86400000));
  }

  // Inject CSS
  const style = document.createElement('style');
  style.textContent = `
    #v3NetBanner { display:none; background:#78350F; color:#FDE68A; text-align:center; font-size:11.5px; font-weight:700; padding:6px 10px; }
    #gulluFab {
      position:fixed; right:14px; bottom:74px; z-index:45;
      background:linear-gradient(135deg,#D4AF37,#F5D77F); color:#0B0F1A;
      border:none; border-radius:999px; padding:11px 15px; font-weight:900; font-size:13px;
      box-shadow:0 6px 20px rgba(212,175,55,0.45); cursor:pointer;
    }
    .v3-modal { display:none; position:fixed; inset:0; z-index:80; background:rgba(0,0,0,0.75); align-items:center; justify-content:center; padding:14px; }
    .v3-modal.open { display:flex; }
    .v3-box { background:var(--surface,#131A2B); color:var(--text,#F8F5EE); border:1px solid var(--border,rgba(212,175,55,0.35)); border-radius:18px; width:100%; max-width:460px; max-height:86vh; overflow-y:auto; padding:16px; }
    .gullu-chat { max-height:260px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; margin:10px 0; }
    .g-msg { padding:9px 12px; border-radius:12px; font-size:12.5px; line-height:1.45; }
    .g-bot { background:var(--surface-2,#1B243B); border-left:3px solid #D4AF37; align-self:flex-start; }
    .g-user { background:#D4AF37; color:#0B0F1A; font-weight:700; align-self:flex-end; }
    .ch-row { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 0; border-bottom:1px solid var(--border,rgba(212,175,55,0.18)); font-size:12.5px; }
    .ad-slot { text-align:center; font-size:10px; color:var(--muted,#A3A9B8); border:1px dashed var(--border,rgba(212,175,55,0.25)); border-radius:10px; padding:8px; margin:10px 0; }
  `;
  document.head.appendChild(style);

  // Offline / Online Banner
  const netBanner = document.createElement('div');
  netBanner.id = 'v3NetBanner';
  netBanner.textContent = '📡 Offline Mode — Only downloaded tests, notes & saved routines are active';
  document.body.prepend(netBanner);
  function syncNet() { netBanner.style.display = navigator.onLine ? 'none' : 'block'; }
  window.addEventListener('online', syncNet);
  window.addEventListener('offline', syncNet);
  syncNet();

  // Sync official exam dates if online
  if (navigator.onLine) {
    fetch('exams/dates.json?t=' + Date.now()).then(r => r.ok ? r.json() : null).then(d => {
      if (d) { v3.dates = { ...DEFAULT_DATES, ...d }; saveV3(); renderV3HomeWidgets(); }
    }).catch(() => {});
  }

  // Profile button in topbar
  const topbar = document.getElementById('mainTopBar');
  if (topbar) {
    const pb = document.createElement('button');
    pb.className = 'icon-btn';
    pb.textContent = '👤';
    pb.style.marginRight = '6px';
    pb.onclick = openProfileModal;
    topbar.lastElementChild?.before(pb);
  }

  // Home Countdown + Chapter Tracker + Ad Slot
  const homeContainer = document.querySelector('#screen-home .container');
  const v3HomeWrap = document.createElement('div');
  v3HomeWrap.id = 'v3HomeWrap';
  if (homeContainer) homeContainer.prepend(v3HomeWrap);

  const adSlot = document.createElement('div');
  adSlot.id = 'et-ad-slot';
  adSlot.className = 'ad-slot';
  adSlot.textContent = 'Exam Tracker • Ad Space (Ready for Google AdSense / AdMob)';
  if (homeContainer) homeContainer.appendChild(adSlot);

  // Notes / Book Page -> Test + Camera AI card inside Import/PDF tab
  const importContainer = document.querySelector('#screen-import .container');
  if (importContainer) {
    const nCard = document.createElement('div');
    nCard.className = 'card';
    nCard.innerHTML = `
      <div class="card-title">📝 Notes / Book Page → Instant Test</div>
      <p class="muted" style="margin-top:0;">Apne notes ya book page ka text paste karo — ya neeche <b>Camera / Photo</b> se seedha page scan karke AI practice test banao!</p>
      <textarea id="notesInputV3" placeholder="Example:&#10;Insulin is secreted by Beta cells of the pancreas.&#10;The SI unit of resistance is Ohm.&#10;Article 14 guarantees Right to Equality."></textarea>
      <button class="btn btn-primary" style="margin-top:8px;" onclick="window.generateNotesTestV3()">✨ Create Question Sheet & Test</button>
      <button id="notesCamBtnV3" class="btn btn-outline" style="margin-top:8px;">📷 Camera / Notes Photo → AI Test</button>
      <input id="notesCamInputV3" type="file" accept="image/*" capture="environment" style="display:none;" />
    `;
    importContainer.appendChild(nCard);

    const camBtn = document.getElementById('notesCamBtnV3');
    const fileInp = document.getElementById('notesCamInputV3');
    camBtn.onclick = () => fileInp.click();
    fileInp.onchange = async () => {
      const f = fileInp.files?.[0];
      if (!f) return;
      if (!GULLU_API_URL || !navigator.onLine) {
        if (typeof toast === 'function') toast('Internet on karo — AI photo scan ke liye online zaroori hai.');
        return;
      }
      camBtn.disabled = true;
      camBtn.textContent = '⏳ Photo padh raha hoon...';
      try {
        const img = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = r.result; };
          r.onerror = rej;
          r.readAsDataURL(f);
        });
        const maxW = 1280, scale = Math.min(1, maxW / img.width);
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        const base64 = cv.toDataURL('image/jpeg', 0.78).split(',')[1];

        const resp = await fetch(GULLU_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'notes_mcq', imageBase64: base64, mimeType: 'image/jpeg' })
        });
        const d = await resp.json();
        if (!Array.isArray(d.questions) || !d.questions.length) {
          throw new Error(d.error || 'Saaf photo try karo.');
        }
        const qs = d.questions.map((q, i) => ({
          id: 'cam_' + Date.now() + '_' + i,
          subject: 'Notes Photo AI',
          topic: q.topic || 'Book Page',
          text: q.text,
          options: q.options,
          answer: Number(q.answer) || 0,
          explanation: q.explanation || ''
        }));
        if (typeof startTest === 'function') {
          startTest({ title: 'Camera Notes AI Test', durationSec: Math.max(120, qs.length * 45), posMark: 1, negMark: 0, questions: qs });
        }
      } catch (e) {
        if (typeof toast === 'function') toast('Scan fail: ' + (e.message || 'Saaf photo try karo.'));
      } finally {
        camBtn.disabled = false;
        camBtn.textContent = '📷 Camera / Notes Photo → AI Test';
        fileInp.value = '';
      }
    };
  }

  window.generateNotesTestV3 = function() {
    const txt = (document.getElementById('notesInputV3')?.value || '').trim();
    if (!txt) { if (typeof toast === 'function') toast('Pehle notes paste karo!'); return; }
    const sentences = txt.split(/[\n\.]+/).map(s => s.trim()).filter(s => s.length > 18);
    if (!sentences.length) { if (typeof toast === 'function') toast('Kam se kam 2-3 lines ke notes daalo.'); return; }
    const qs = sentences.slice(0, 10).map((line, i) => {
      const words = line.split(/\s+/).filter(w => w.length > 3);
      const target = words[Math.floor(words.length / 2)] || words[0] || 'concept';
      const cleanTarget = target.replace(/[^a-zA-Z0-9%\-]/g, '');
      const blanked = line.replace(target, '_______');
      const distractors = words.filter(w => w !== target).slice(0, 3).map(w => w.replace(/[^a-zA-Z0-9%\-]/g, ''));
      while (distractors.length < 3) distractors.push(['None', 'All of these', 'Cannot say'][distractors.length]);
      const opts = [cleanTarget, ...distractors].sort(() => Math.random() - 0.5);
      return {
        id: 'note_' + Date.now() + '_' + i,
        subject: 'Notes Revision',
        topic: 'Book Page Test',
        text: `Fill in the blank: "${blanked}"`,
        options: opts,
        answer: Math.max(0, opts.indexOf(cleanTarget)),
        explanation: `From your notes: ${line}`
      };
    });
    if (typeof startTest === 'function') {
      startTest({ title: 'Notes & Book Page Test', durationSec: Math.max(120, qs.length * 45), posMark: 1, negMark: 0, questions: qs });
    }
  };

  function renderV3HomeWidgets() {
    if (!v3HomeWrap) return;
    const p = v3.profile;
    if (!p) { v3HomeWrap.innerHTML = ''; return; }
    const dInfo = v3.dates[p.exam] || DEFAULT_DATES.general;
    const left = daysLeft(dInfo.date);
    const chList = CHAPTERS[p.exam] || CHAPTERS.general;
    const doneSet = new Set(v3.completedChapters[p.exam] || []);
    const pct = Math.round((doneSet.size / chList.length) * 100);

    v3HomeWrap.innerHTML = `
      <div class="card" style="background:linear-gradient(135deg,#131A2B,#1E2942);border-color:rgba(212,175,55,0.5);">
        <div class="row" style="justify-content:space-between;">
          <div>
            <div style="font-size:12px;color:var(--muted);">Welcome, <b style="color:#F5D77F;">${esc(p.name)}</b></div>
            <div style="font-size:17px;font-weight:900;color:#F5D77F;margin-top:2px;">${esc(dInfo.label)}</div>
            <div class="muted" style="font-size:11px;">Target Date: ${esc(dInfo.date)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:30px;font-weight:900;color:#D4AF37;line-height:1;">${left}</div>
            <div style="font-size:10px;color:#F8F5EE;letter-spacing:0.6px;">DAYS LEFT</div>
          </div>
        </div>
        <div class="row" style="margin-top:10px;">
          <button class="btn btn-primary btn-sm" style="flex:1;" onclick="switchTab('pyq'); setTimeout(()=>openExamCompartment('${p.exam}'),80);">Open My Exam PYQs</button>
          <button class="btn btn-outline btn-sm" onclick="window.toggleChapterPanelV3()">Chapters (${doneSet.size}/${chList.length})</button>
        </div>
        <div class="bar-bg" style="margin-top:8px;"><div class="bar-fill" style="width:${pct}%;background:linear-gradient(90deg,#D4AF37,#F5D77F);"></div></div>
      </div>
      <div id="chapterPanelV3" class="card" style="display:none;">
        <div class="card-title">📚 Chapter Tracker (${pct}% Done)</div>
        <div class="muted" style="margin-bottom:6px;">Tick completed chapters. Tap <b>One-Shot</b> on any pending chapter to learn it on YouTube!</div>
        ${chList.map(ch => {
          const isDone = doneSet.has(ch);
          return `<div class="ch-row">
            <label class="row" style="flex:1;cursor:pointer;">
              <input type="checkbox" ${isDone ? 'checked' : ''} style="width:auto;" onchange="window.toggleChapterDoneV3('${p.exam}','${esc(ch)}')" />
              <span style="${isDone ? 'text-decoration:line-through;opacity:0.65;' : ''}">${esc(ch)}</span>
            </label>
            <button class="btn btn-yt btn-sm" style="padding:4px 8px;font-size:10.5px;" onclick="window.watchChapterOneShot('${esc(ch)}','${esc(dInfo.label)}')">▶ One-Shot</button>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  window.toggleChapterPanelV3 = function() {
    const el = document.getElementById('chapterPanelV3');
    if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
  };
  window.toggleChapterDoneV3 = function(exam, ch) {
    if (!v3.completedChapters[exam]) v3.completedChapters[exam] = [];
    const arr = v3.completedChapters[exam];
    const i = arr.indexOf(ch);
    if (i >= 0) arr.splice(i, 1); else arr.push(ch);
    saveV3();
    renderV3HomeWidgets();
    const el = document.getElementById('chapterPanelV3');
    if (el) el.style.display = 'block';
  };
  window.watchChapterOneShot = function(ch, examLabel) {
    openYT(`${ch} one shot ${examLabel}`);
  };

  // Profile Onboarding Modal
  const profileModal = document.createElement('div');
  profileModal.id = 'v3ProfileModal';
  profileModal.className = 'v3-modal';
  profileModal.innerHTML = `<div class="v3-box">
    <h3 style="margin:0 0 6px;color:#F5D77F;">👑 Setup Your Exam Profile</h3>
    <p class="muted" style="margin-top:0;">Apna naam aur target exam choose karo — tumhara live countdown, PYQs aur chapter checklist automatic set ho jayega!</p>
    <label class="fld">Your Name</label>
    <input id="pfName" type="text" placeholder="e.g. Arpit" />
    <label class="fld">Target Exam</label>
    <select id="pfExam">
      <option value="general">🏦 General Competition (SSC / Railway)</option>
      <option value="upsc">🏛️ UPSC (Prelims / CDS / NDA)</option>
      <option value="neet">🩺 NEET (UG)</option>
      <option value="jee">⚛️ JEE Mains</option>
      <option value="sainik">🎖️ Sainik School (AISSEE)</option>
      <option value="simultala">🏆 Simultala School (SAV)</option>
      <option value="navodaya">📘 Navodaya (JNVST)</option>
      <option value="iiser">🔬 IISER (IAT)</option>
    </select>
    <button class="btn btn-primary" style="margin-top:14px;" onclick="window.saveProfileV3()">Save & Start Tracking</button>
  </div>`;
  document.body.appendChild(profileModal);

  function openProfileModal() {
    if (v3.profile) {
      document.getElementById('pfName').value = v3.profile.name || '';
      document.getElementById('pfExam').value = v3.profile.exam || 'neet';
    }
    profileModal.classList.add('open');
  }
  window.saveProfileV3 = function() {
    const name = document.getElementById('pfName').value.trim() || 'Champion';
    const exam = document.getElementById('pfExam').value;
    v3.profile = { name, exam };
    saveV3();
    profileModal.classList.remove('open');
    renderV3HomeWidgets();
    if (typeof toast === 'function') toast(`Welcome ${name}! Exam countdown active.`);
  };

  // Gullu AI Floating Button & 3-Section Modal
  const gulluFab = document.createElement('button');
  gulluFab.id = 'gulluFab';
  gulluFab.textContent = '🤖 Gullu';
  gulluFab.onclick = () => gulluModal.classList.add('open');
  document.body.appendChild(gulluFab);

  let gulluTab = 'academic';
  const gulluModal = document.createElement('div');
  gulluModal.id = 'gulluModal';
  gulluModal.className = 'v3-modal';
  gulluModal.onclick = e => { if (e.target === gulluModal) gulluModal.classList.remove('open'); };
  gulluModal.innerHTML = `<div class="v3-box">
    <div class="row" style="justify-content:space-between;">
      <b style="color:#F5D77F;font-size:16px;">🤖 Gullu AI Assistant</b>
      <button class="btn btn-outline btn-sm" onclick="document.getElementById('gulluModal').classList.remove('open')">Close</button>
    </div>
    <div class="row-wrap" style="margin-top:10px;" id="gulluTabs">
      <button class="chip active" onclick="window.setGulluTab('academic',this)">📚 Academic</button>
      <button class="chip" onclick="window.setGulluTab('personal',this)">💛 Personal / Stress</button>
      <button class="chip" onclick="window.setGulluTab('info',this)">ℹ️ App Info</button>
    </div>
    <div class="gullu-chat" id="gulluChat"></div>
    <div class="row">
      <input id="gulluInput" type="text" placeholder="Ask Gullu anything..." onkeydown="if(event.key==='Enter') window.askGullu()" />
      <button class="btn btn-primary btn-sm" style="width:auto;" onclick="window.askGullu()">Send</button>
    </div>
  </div>`;
  document.body.appendChild(gulluModal);

  function addGulluMsg(who, html) {
    const box = document.getElementById('gulluChat');
    const div = document.createElement('div');
    div.className = 'g-msg ' + (who === 'user' ? 'g-user' : 'g-bot');
    div.innerHTML = html;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }
  window.setGulluTab = function(tab, btn) {
    gulluTab = tab;
    document.querySelectorAll('#gulluTabs .chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('gulluChat').innerHTML = '';
    if (tab === 'academic') addGulluMsg('bot', 'Namaste! Main <b>Gullu</b> hoon. Koi bhi topic, formula ya question pucho — main quick guidance aur best <b>YouTube One-Shot</b> video nikal dunga!');
    if (tab === 'personal') addGulluMsg('bot', 'Marks kam aa rahe hain, tension ho rahi hai, ya padhai mein man nahi lag raha? Khul kar batao — main tumhara exam buddy hoon.');
    if (tab === 'info') addGulluMsg('bot', '<b>Exam Tracker Features:</b><br>• <b>PDF to Test:</b> Offline PDF se timed mock test.<br>• <b>PYQ Vault:</b> 8 exams + Year filter.<br>• <b>Chapter Tracker:</b> Tick progress + One-Shot videos.<br>• <b>Notes + Camera AI:</b> Book page photo se auto MCQ test.<br>• <b>Daily Routine:</b> Fixed alarm reminder.<br>• <b>Custom Builder:</b> Weak / Strong / Slowest questions se naya test.');
  };
  window.askGullu = async function() {
    const inp = document.getElementById('gulluInput');
    const q = inp.value.trim();
    if (!q) return;
    inp.value = '';
    addGulluMsg('user', esc(q));

    if (gulluTab === 'info') {
      addGulluMsg('bot', 'Ye app <b>100% safe</b> hai: sirf tumhare select kiye PDFs/photos padhta hai, koi personal contacts access nahi leta. Offline mein downloaded tests, notes & routines chalte hain, aur online mein Gullu AI & YouTube One-Shots.');
      return;
    }
    if (gulluTab === 'personal') {
      if (GULLU_API_URL && navigator.onLine) {
        addGulluMsg('bot', '⏳ Soch raha hoon...');
        try {
          const r = await fetch(GULLU_API_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ prompt:q, mode:'personal' }) });
          const d = await r.json();
                    if (d.reply) { document.getElementById('gulluChat').lastChild.innerHTML = esc(d.reply).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*/g, '').replace(/\n/g, '<br>'); return; }
        } catch (e) {}
      }
      const low = q.toLowerCase();
      if (/mark|score|low|fail/.test(low)) addGulluMsg('bot', 'Kam marks se daro mat! <b>3-step formula:</b> (1) Negative marking roko. (2) <b>Weak Topics</b> se sirf 1 chapter daily revise karo. (3) Roz <b>Retake Incorrect</b> chalao.');
      else if (/stress|pressure|tension|dar|scared|anxi/.test(low)) addGulluMsg('bot', 'Gehri saans lo! Exam sirf ek test hai, tumhari puri life nahi. 45 min padhai + 10 min break rule lagao aur 7 ghante neend pakki rakho.');
      else addGulluMsg('bot', 'Consistency > Perfection! Chhota daily target banao aur <b>Routine tab</b> mein fixed morning mock set kar do. Main tumhare saath hoon!');
      return;
    }
    if (GULLU_API_URL && navigator.onLine) {
      addGulluMsg('bot', '⏳ Soch raha hoon...');
      try {
        const r = await fetch(GULLU_API_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ prompt:q, mode:'academic' }) });
        const d = await r.json();
                document.getElementById('gulluChat').lastChild.innerHTML = esc(d.reply || 'Could not answer right now.').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*/g, '').replace(/\n/g, '<br>');
        return;
      } catch (e) {}
    }
    const examLbl = v3.profile ? (DEFAULT_DATES[v3.profile.exam]?.label || '') : '';
    addGulluMsg('bot', `Is topic (<b>${esc(q)}</b>) ko strongly samajhne ke liye iska <b>One-Shot video</b> dekho:<br><button class="btn btn-yt btn-sm" style="margin-top:6px;" onclick="window.watchChapterOneShot('${esc(q)}','${esc(examLbl)}')">▶ Watch Best One-Shot on YouTube</button>`);
  };

  setGulluTab('academic', document.querySelector('#gulluTabs .chip'));
  renderV3HomeWidgets();
  if (!v3.profile) openProfileModal();

  // Auto-Update Checker (APK only — compares with GitHub Pages version.json)
  if (window.AndroidBridge && navigator.onLine) {
    fetch('https://arpitbhagat004-cyber.github.io/PDFExamMaster/version.json?t=' + Date.now())
      .then(r => r.ok ? r.json() : null)
      .then(u => {
        if (!u || !u.version || String(u.version) === APP_VERSION) return;
        const m = document.createElement('div');
        m.className = 'v3-modal open';
        m.innerHTML = `<div class="v3-box" style="text-align:center;">
          <h3 style="margin:0 0 8px;color:#F5D77F;">🚀 New Update Ready (v${esc(u.version)})</h3>
          <p class="muted" style="margin:0 0 14px;">${esc(u.message || 'Naya update available hai!')}</p>
          <button class="btn btn-primary" onclick="window.AndroidBridge.openExternalUrl('${esc(u.apkUrl)}')">Download Update</button>
          <button class="btn btn-outline" style="margin-top:8px;" onclick="this.closest('.v3-modal').remove()">Later</button>
        </div>`;
        document.body.appendChild(m);
      }).catch(() => {});
  }

  // LearnWell By Arpit Bhagat — Occasional Promo Ad (10s close lock, 12h cooldown)
  (function setupLearnWellAd() {
    const AD_URL = 'https://learnwellbyarpitbhagat.netlify.app';
    const AD_KEY = 'et_learnwell_last_ad';
    const COOLDOWN_MS = 12 * 60 * 60 * 1000;
    const last = parseInt(localStorage.getItem(AD_KEY) || '0', 10);
    if (Date.now() - last < COOLDOWN_MS) return;

    setTimeout(() => {
      if (document.querySelector('.v3-modal.open')) return;
      localStorage.setItem(AD_KEY, String(Date.now()));
      const m = document.createElement('div');
      m.className = 'v3-modal open';
      m.innerHTML = `<div class="v3-box" style="text-align:center;position:relative;border:1.5px solid #D4AF37;background:linear-gradient(145deg,#0B0F1A,#1A2338);padding:20px 16px;">
        <button id="lwCloseBtn" disabled style="position:absolute;top:10px;right:10px;background:#1E293B;color:#F5D77F;border:1px solid rgba(212,175,55,0.45);border-radius:999px;padding:4px 10px;font-size:11px;font-weight:800;">10s</button>
        <div style="font-size:10px;letter-spacing:1.2px;color:#A3A9B8;margin-bottom:6px;">SPONSORED • OFFICIAL PARTNER</div>
        <div style="font-size:21px;font-weight:900;color:#F5D77F;">LearnWell by Arpit Bhagat</div>
        <p style="font-size:12.5px;color:#E2E8F0;margin:10px 0 14px;line-height:1.5;">Concept clarity, smart guidance aur top exam preparation — ab online ek jagah! Abhi website dekho.</p>
        <button id="lwVisitBtn" class="btn btn-primary" style="width:100%;font-weight:900;">🚀 Visit LearnWell Website</button>
        <div style="font-size:10px;color:#94A3B8;margin-top:8px;">learnwellbyarpitbhagat.netlify.app</div>
      </div>`;
      document.body.appendChild(m);
      document.getElementById('lwVisitBtn').onclick = () => {
        if (window.AndroidBridge && window.AndroidBridge.openExternalUrl) window.AndroidBridge.openExternalUrl(AD_URL);
        else window.open(AD_URL, '_blank');
      };
      let sec = 10;
      const btn = document.getElementById('lwCloseBtn');
      const timer = setInterval(() => {
        sec--;
        if (sec <= 0) {
          clearInterval(timer);
          btn.disabled = false; btn.textContent = '✕';
          btn.style.background = '#D4AF37'; btn.style.color = '#0B0F1A';
          btn.onclick = () => m.remove();
        } else btn.textContent = sec + 's';
      }, 1000);
    }, 6000);
  })();
  // Smart PDF & Test-Series Parser Fix (handles inline options, (1)-(4), multi-section Answer Keys)
  window.parseTextIntoTest = function(rawText) {
    if (!rawText || !rawText.trim()) { if (typeof toast === 'function') toast('Please select a PDF or paste text.'); return; }
    let text = String(rawText).replace(/\r/g, '');
    const timeInfo = (typeof detectTimeMinutes === 'function') ? detectTimeMinutes(text) : null;
    // Split inline options like "(A) x (B) y" or "A) x B) y" or "(1) x (2) y" without breaking "2. (3)"
    text = text.replace(/([^\.\)\-:\s])\s+(?=\([A-Da-d]\)\s|[A-Da-d][\.\)]\s|\([1-4]\)\s)/g, '$1\n');
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

    let curSubj = 'General', curTopic = 'Mixed Concepts';
    const qs = [], answerKey = {};
    let curQ = null, lastOptIdx = -1, inAnsSection = false;

    const flushQ = () => {
      if (curQ) {
        const filled = curQ.options.filter(o => o && o.trim());
        if (filled.length >= 2) {
          for (let i = 0; i < 4; i++) if (!curQ.options[i] || !curQ.options[i].trim()) curQ.options[i] = 'None of the above';
          curQ.options = curQ.options.slice(0, 4);
          if (typeof guessSubjectTopic === 'function') {
            const g = guessSubjectTopic(curQ.text, curQ.subject, curQ.topic);
            if (curQ.subject === 'General') curQ.subject = g.subject;
            if (curQ.topic === 'Mixed Concepts') curQ.topic = g.topic;
          }
          qs.push(curQ);
        }
      }
      curQ = null; lastOptIdx = -1;
    };

    for (const line of lines) {
      if (/^(?:answer\s*key|correct\s*answers|solutions?)\s*[:\-]?\s*$/i.test(line)) { flushQ(); inAnsSection = true; continue; }
      if (inAnsSection) {
        const mAll = [...line.matchAll(/\b(\d{1,3})\s*[\.\)\-:\s]+\s*\(?([A-Da-d1-4])\)?/g)];
        if (mAll.length) {
          for (const m of mAll) {
            const val = m[2].toUpperCase();
            answerKey[parseInt(m[1], 10)] = /[A-D]/.test(val) ? val.charCodeAt(0) - 65 : parseInt(val, 10) - 1;
          }
          continue;
        }
        if (/^(?:Q(?:uestion)?\s*\.?\s*)?\d{1,3}\s*[\.\)\-:]/i.test(line)) inAnsSection = false;
        else continue;
      }
      const sMatch = line.match(/^subject\s*[:\-]\s*(.+)/i);
      if (sMatch) { curSubj = sMatch[1].trim(); continue; }
      const tMatch = line.match(/^topic\s*[:\-]\s*(.+)/i);
      if (tMatch) { curTopic = tMatch[1].trim(); continue; }
      const ansInline = line.match(/^(?:ans|answer|correct)\s*[:\-]\s*\(?([A-Da-d1-4])\)?/i);
      if (ansInline && curQ) {
        const v = ansInline[1].toUpperCase();
        curQ.answer = /[A-D]/.test(v) ? v.charCodeAt(0) - 65 : parseInt(v, 10) - 1;
        continue;
      }
      const qStart = line.match(/^(?:Q(?:uestion)?\s*\.?\s*)?(\d{1,3})\s*[\.\)\-:]\s+(.+)/i);
      if (qStart && !/^\([A-Da-d1-4]\)/.test(line) && !/^[A-Da-d][\.\)]/.test(line)) {
        flushQ();
        curQ = { id: 'q_' + Date.now() + '_' + qs.length, num: parseInt(qStart[1], 10), text: qStart[2].trim(), options: [], answer: null, subject: curSubj, topic: curTopic, explanation: '' };
        continue;
      }
      const optAlpha = line.match(/^(?:\(([A-Da-d])\)|([A-Da-d])[\.\)\-:])\s*(.+)/);
      if (optAlpha && curQ) {
        const idx = (optAlpha[1] || optAlpha[2]).toUpperCase().charCodeAt(0) - 65;
        curQ.options[idx] = optAlpha[3].trim(); lastOptIdx = idx; continue;
      }
      const optNum = line.match(/^\(([1-4])\)\s*(.+)/);
      if (optNum && curQ) {
        const idx = parseInt(optNum[1], 10) - 1;
        curQ.options[idx] = optNum[2].trim(); lastOptIdx = idx; continue;
      }
      const expMatch = line.match(/^(?:explanation|solution|exp)\s*[:\-]\s*(.+)/i);
      if (expMatch && curQ) { curQ.explanation = expMatch[1].trim(); continue; }
      if (curQ && !/^(?:time|duration|max marks)/i.test(line)) {
        if (lastOptIdx >= 0) curQ.options[lastOptIdx] += ' ' + line;
        else curQ.text += ' ' + line;
      }
    }
    flushQ();
    for (const q of qs) {
      if (q.answer === null && answerKey[q.num] !== undefined) q.answer = answerKey[q.num];
      if (q.answer === null) q.answer = 0;
    }

    parsedQuestions = qs;
    if (!qs.length) { if (typeof toast === 'function') toast('Could not detect MCQs. Check format or try Photo AI!'); return; }
    document.getElementById('parsedPreviewCard').style.display = 'block';
    document.getElementById('parsedCountBadge').textContent = `${qs.length} Qs`;
    document.getElementById('setupTime').value = timeInfo ? timeInfo.mins : Math.max(5, Math.ceil(qs.length));
    document.getElementById('timerDetectedNote').innerHTML = timeInfo
      ? `⏱️ Detected from PDF: <b>"${esc(timeInfo.raw)}"</b> (${timeInfo.mins} min)`
      : `ℹ️ No timer found in PDF. Defaulted to ${Math.max(5, qs.length)} min (you can edit).`;
    document.getElementById('parsedQList').innerHTML = qs.map((q, i) => `
      <div style="border-bottom:1px solid var(--border);padding:8px 0;font-size:12px;">
        <b>${i+1}. ${esc(q.text)}</b>
        <div class="row" style="margin-top:4px;justify-content:space-between;">
          <span class="badge">${esc(q.subject)} • ${esc(q.topic)}</span>
          <select style="width:auto;padding:3px 6px;font-size:11px;" onchange="parsedQuestions[${i}].answer=parseInt(this.value)">
            ${['A','B','C','D'].map((l, idx) => `<option value="${idx}" ${q.answer===idx?'selected':''}>Ans: ${l}</option>`).join('')}
          </select>
        </div>
      </div>`).join('');
    if (typeof toast === 'function') toast(`Parsed ${qs.length} questions!`);
  };
})();
