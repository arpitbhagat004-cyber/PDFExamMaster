// Exam Tracker — Dynamic PYQ Vault Loader + Secret 5-Tap Owner Studio
(async function loadOfficialVault() {
  try {
    const res = await fetch('exams/manifest.json?t=' + Date.now());
    if (!res.ok) return;
    const papers = await res.json();
    if (!Array.isArray(papers)) return;

    const existingIds = new Set(STARTER_PYQS.map(q => q.id));
    let added = 0;

    for (const paper of papers) {
      try {
        const pr = await fetch(paper.file + '?t=' + Date.now());
        if (!pr.ok) continue;
        const qs = await pr.json();
        if (!Array.isArray(qs)) continue;
        qs.forEach(q => {
          if (q && q.id && !existingIds.has(q.id)) {
            existingIds.add(q.id);
            STARTER_PYQS.push(q);
            added++;
          }
        });
      } catch (e) {}
    }
    if (added > 0 && typeof renderPyqVault === 'function') {
      renderPyqVault();
      if (typeof toast === 'function') toast(`Loaded ${added} official PYQs!`);
    }
  } catch (e) {
    // Offline inside APK — works cleanly without internet
  }
})();

// Secret 5-Tap Owner Mode on the golden "E" logo
(function setupOwnerMode() {
  let taps = 0, lastTap = 0;
  const mark = document.querySelector('.brand-mark');
  if (!mark) return;
  mark.style.cursor = 'pointer';
  mark.addEventListener('click', () => {
    const now = Date.now();
    taps = (now - lastTap < 1500) ? taps + 1 : 1;
    lastTap = now;
    if (taps >= 5) {
      taps = 0;
      openOwnerStudio();
    }
  });
})();

function openOwnerStudio() {
  const count = (typeof parsedQuestions !== 'undefined') ? parsedQuestions.length : 0;
  if (!count) {
    alert('👑 Owner Studio Active!\n\nTo create an official PYQ paper JSON:\n1. Open PDF tab and parse any official PDF.\n2. Tap the golden "E" logo 5 times again to copy/download the JSON for GitHub exams/ folder.');
    return;
  }
  const jsonText = JSON.stringify(parsedQuestions, null, 2);
  const title = document.getElementById('setupTitle')?.value || 'official-paper';
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.json';
  const manifestEntry = JSON.stringify({
    id: slug.replace('.json', ''),
    exam: parsedQuestions[0].exam || 'general',
    title,
    year: new Date().getFullYear(),
    durationMin: parseInt(document.getElementById('setupTime')?.value || '60', 10),
    posMark: parseFloat(document.getElementById('setupPos')?.value || '1'),
    negMark: parseFloat(document.getElementById('setupNeg')?.value || '0.25'),
    file: 'exams/' + slug,
    count
  }, null, 2);

  if (navigator.clipboard) {
    navigator.clipboard.writeText(jsonText).catch(() => {});
  }
  // Download JSON on browser
  try {
    const blob = new Blob([jsonText], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = slug;
    a.click();
  } catch (e) {}

  alert(`👑 Owner Export Ready!\n\nSaved/Copied ${count} Qs as "${slug}".\n\nUpload it to GitHub exams/ folder & add this entry to exams/manifest.json:\n\n${manifestEntry}`);
}
