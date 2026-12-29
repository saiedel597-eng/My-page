// ÙÙØµØ© ÙÙÙØªÙ Ø§ÙØ±ÙÙÙØ© - Ø§ÙÙÙØ·Ù Ø§ÙØªÙØ§Ø¹ÙÙ
const state = {
  faceVerified: false,
  fingerVerified: false,
  cameraStream: null,
  legalRecords: [
    { entity: "Ø§ÙØ£Ø­ÙØ§Ù Ø§ÙÙØ¯ÙÙØ© (Ø§ÙØ±ÙÙ Ø§ÙÙÙÙÙ)", ref: "CIV-904821", updated: "2026/12/15", status: "Ø³Ø§Ø±ÙØ© ÙÙØ·Ø§Ø¨ÙØ©" },
    { entity: "Ø§ÙØ³Ø¬Ù Ø§ÙØ¬ÙØ§Ø¦Ù ÙØ§ÙÙÙØ´ Ø§ÙØ±ÙÙÙ", ref: "SEC-118204", updated: "2026/12/01", status: "ÙØ¸ÙÙ / ÙØ§ ØªÙØ¬Ø¯ Ø³ÙØ§Ø¨Ù" },
    { entity: "Ø§ÙØ¬ÙØ§Ø²Ø§Øª ÙØ§ÙÙØ¬Ø±Ø©", ref: "PAS-552019", updated: "2026/11/20", status: "Ø³Ø§Ø±Ù Ø§ÙÙÙØ¹ÙÙ" },
    { entity: "Ø§ÙÙÙÙÙ Ø§ÙØ¶Ø±ÙØ¨Ù ÙØ§ÙÙØ§ÙÙÙÙ", ref: "TAX-774100", updated: "2026/12/10", status: "Ø®Ø§ÙÙ ÙÙ Ø§ÙÙØ®Ø§ÙÙØ§Øª" }
  ],
  familyMembers: [
    { name: "Ø¹Ø¨Ø¯ Ø§ÙÙÙ Ø³Ø¹ÙØ¯", relation: "Ø±Ø¨ Ø§ÙØ£Ø³Ø±Ø© (Ø§ÙÙØ³Ø¤ÙÙ)", age: 31, status: "ÙÙØ«Ù" },
    { name: "Ø¹Ø¶Ù Ø¹Ø§Ø¦ÙØ© 2", relation: "Ø²ÙØ¬Ø© / Ø´Ø±ÙÙ", age: 28, status: "ÙÙØ«Ù" },
    { name: "Ø¹Ø¶Ù Ø¹Ø§Ø¦ÙØ© 3", relation: "Ø§Ø¨Ù / Ø§Ø¨ÙØ©", age: 6, status: "ÙØ³Ø¬Ù" },
    { name: "Ø¹Ø¶Ù Ø¹Ø§Ø¦ÙØ© 4", relation: "ÙØ§ÙØ¯ / ÙØ§ÙØ¯Ø©", age: 58, status: "ÙÙØ«Ù" }
  ],
  auditLog: [
    "ØªÙ ØªØ­ÙÙÙ ÙÙØ­Ø© Ø§ÙÙÙÙØ© Ø§ÙØ±ÙÙÙØ© Ø¨ÙØ¬Ø§Ø­",
    "ØªÙ Ø§ÙØªØ­ÙÙ ÙÙ ØµÙØ§Ø­ÙØ§Øª Ø­Ø³Ø§Ø¨ Ø§ÙÙØ³Ø¤ÙÙ Ø§ÙØ´Ø®ØµÙ"
  ]
};

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() =&gt; el.classList.remove("show"), 3000);
}

function addAudit(entry) {
  const time = new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  state.auditLog.unshift(`[${time}] ${entry}`);
  renderAudit();
}

function switchTab(tabId) {
  document.querySelectorAll(".nav-item").forEach((b) =&gt; {
    b.classList.toggle("active", b.dataset.tab === tabId);
  });
  document.querySelectorAll(".tab-panel").forEach((p) =&gt; {
    p.classList.toggle("active", p.id === `tab-${tabId}`);
  });
}

function renderLegal() {
  const tbody = document.getElementById("legalTableBody");
  tbody.innerHTML = state.legalRecords
    .map(
      (r) =&gt; `&lt;tr&gt;
        &lt;td&gt;${r.entity}&lt;/td&gt;
        &lt;td&gt;${r.ref}&lt;/td&gt;
        &lt;td&gt;${r.updated}&lt;/td&gt;
        &lt;td&gt;&lt;span class="badge verified"&gt;${r.status}&lt;/span&gt;&lt;/td&gt;
      &lt;/tr&gt;`
    )
    .join("");
}

function renderFamily() {
  const grid = document.getElementById("familyGrid");
  grid.innerHTML = state.familyMembers
    .map(
      (m) =&gt; `&lt;div class="family-card"&gt;
        &lt;strong&gt;${m.name}&lt;/strong&gt;
        &lt;span class="muted"&gt;${m.relation} â Ø§ÙØ¹ÙØ±: ${m.age}&lt;/span&gt;
        &lt;span class="badge verified"&gt;${m.status}&lt;/span&gt;
      &lt;/div&gt;`
    )
    .join("");
  document.getElementById("familyCountStat").textContent = `${state.familyMembers.length} Ø£ÙØ±Ø§Ø¯`;
}

function renderAudit() {
  const list = document.getElementById("auditList");
  list.innerHTML = state.auditLog.slice(0, 8).map((item) =&gt; `&lt;li&gt;${item}&lt;/li&gt;`).join("");
}

function updateBiometricSummary() {
  const bioStat = document.getElementById("bioStatusStat");
  const badge = document.getElementById("overallVerifyBadge");
  if (state.faceVerified &amp;&amp; state.fingerVerified) {
    bioStat.textContent = "ÙÙØªÙÙ 100%";
    badge.textContent = "ØªÙ Ø§ÙØªØ­ÙÙ Ø§ÙØ¨ÙÙÙØªØ±Ù Ø§ÙÙØ§ÙÙ";
    badge.classList.add("verified");
  } else if (state.faceVerified || state.fingerVerified) {
    bioStat.textContent = "Ø¬Ø²Ø¦Ù (1 ÙÙ 2)";
  } else {
    bioStat.textContent = "ØºÙØ± ÙÙØªÙÙ";
  }
}

// ÙØ§ÙÙØ±Ø§ Ø¨ØµÙØ© Ø§ÙÙØ¬Ù
async function startCamera() {
  const video = document.getElementById("faceVideo");
  const hint = document.getElementById("faceHint");
  try {
    state.cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = state.cameraStream;
    hint.textContent = "Ø§ÙÙØ§ÙÙØ±Ø§ Ø¬Ø§ÙØ²Ø© â Ø§Ø¶ØºØ· Ø¨Ø¯Ø¡ ÙØ³Ø­ Ø§ÙÙØ¬Ù ÙØ§ÙØ¹ÙÙ";
    addAudit("ØªÙ ØªØ´ØºÙÙ ÙØ¹Ø§ÙÙØ© Ø§ÙÙØ§ÙÙØ±Ø§ Ø§ÙÙØ­ÙÙØ© ÙØ¨ØµÙØ© Ø§ÙÙØ¬Ù");
    showToast("ØªÙ ØªØ´ØºÙÙ Ø§ÙÙØ§ÙÙØ±Ø§ Ø¨ÙØ¬Ø§Ø­ (ÙØ¹Ø§ÙÙØ© ÙØ­ÙÙØ© ÙÙØ·)");
  } catch {
    hint.textContent = "ØªØ¹Ø°Ø± Ø§ÙÙØµÙÙ ÙÙÙØ§ÙÙØ±Ø§ â ÙÙÙÙÙ ØªØ¬Ø±Ø¨Ø© Ø§ÙÙØ­Ø§ÙØ§Ø© ÙØ¨Ø§Ø´Ø±Ø©";
    showToast("Ø³ÙØªÙ Ø§Ø³ØªØ®Ø¯Ø§Ù ÙØ¶Ø¹ Ø§ÙÙØ­Ø§ÙØ§Ø© Ø¨Ø¯ÙÙ ÙØ§ÙÙØ±Ø§");
  }
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) =&gt; t.stop());
    state.cameraStream = null;
    document.getElementById("faceVideo").srcObject = null;
    document.getElementById("faceHint").textContent = "ØªÙ Ø¥ÙÙØ§Ù Ø§ÙÙØ§ÙÙØ±Ø§";
    addAudit("ØªÙ Ø¥ÙÙØ§Ù ÙØ¹Ø§ÙÙØ© Ø§ÙÙØ§ÙÙØ±Ø§");
  }
}

function scanFace() {
  const line = document.getElementById("faceScanLine");
  const bar = document.getElementById("faceProgress");
  const hint = document.getElementById("faceHint");
  const badge = document.getElementById("faceStatusBadge");

  line.classList.add("active");
  hint.textContent = "Ø¬Ø§Ø±Ù ÙØ³Ø­ ÙÙØ§ÙØ­ Ø§ÙÙØ¬Ù ÙÙØ­Ø§ÙØ§Ø© Ø§ÙØ¹ÙÙ...";
  let pct = 0;
  const timer = setInterval(() =&gt; {
    pct += 20;
    bar.style.width = `${pct}%`;
    if (pct &gt;= 100) {
      clearInterval(timer);
      line.classList.remove("active");
      state.faceVerified = true;
      hint.textContent = "ØªÙ Ø§ÙØªØ­ÙÙ Ø¨Ø¨ØµÙØ© Ø§ÙÙØ¬Ù Ø¨ÙØ¬Ø§Ø­ (ÙØ­Ø§ÙØ§Ø© Ø¢ÙÙØ©)";
      badge.textContent = "ØªÙ Ø§ÙØªØ­ÙÙ";
      badge.classList.add("verified");
      addAudit("Ø§ÙØªÙØ§Ù Ø§ÙØªØ­ÙÙ Ø§ÙØªØ¬Ø±ÙØ¨Ù Ø¨Ø¨ØµÙØ© Ø§ÙÙØ¬Ù");
      updateBiometricSummary();
      showToast("ØªÙ Ø§ÙØªØ­ÙÙ Ø¨Ø¨ØµÙØ© Ø§ÙÙØ¬Ù Ø¨ÙØ¬Ø§Ø­");
    }
  }, 300);
}

// Ø¨ØµÙØ© Ø§ÙØ¥ØµØ¨Ø¹
function scanFingerprint() {
  const pad = document.getElementById("fingerprintPad");
  const bar = document.getElementById("fingerProgress");
  const text = document.getElementById("fpText");
  const note = document.getElementById("fingerNote");
  const badge = document.getElementById("fingerStatusBadge");

  pad.classList.add("scanning");
  text.textContent = "Ø¬Ø§Ø±Ù Ø§ÙÙØ±Ø§Ø¡Ø©...";
  note.textContent = "ÙØ­Ø§ÙØ§Ø© ÙØ±Ø§Ø¡Ø© Ø§ÙØ¨ØµÙØ© Ø¯ÙÙ Ø­ÙØ¸ Ø£Ù ÙÙØ§ÙØ¨";
  let pct = 0;
  const timer = setInterval(() =&gt; {
    pct += 25;
    bar.style.width = `${pct}%`;
    if (pct &gt;= 100) {
      clearInterval(timer);
      pad.classList.remove("scanning");
      state.fingerVerified = true;
      text.textContent = "ØªÙ Ø§ÙØªØ­ÙÙ â";
      note.textContent = "ØªÙØª ÙØ·Ø§Ø¨ÙØ© Ø§ÙØ¨ØµÙØ© Ø¨ÙØ¬Ø§Ø­ (ØªØ¬Ø±ÙØ¨Ù)";
      badge.textContent = "ØªÙ Ø§ÙØªØ­ÙÙ";
      badge.classList.add("verified");
      addAudit("Ø§ÙØªÙØ§Ù Ø§ÙØªØ­ÙÙ Ø§ÙØªØ¬Ø±ÙØ¨Ù Ø¨Ø¨ØµÙØ© Ø§ÙØ¥ØµØ¨Ø¹");
      updateBiometricSummary();
      showToast("ØªÙ Ø§ÙØªØ­ÙÙ Ø¨Ø¨ØµÙØ© Ø§ÙØ¥ØµØ¨Ø¹ Ø¨ÙØ¬Ø§Ø­");
    }
  }, 260);
}

// Ø§ÙØªÙÙØ¦Ø© ÙØ§ÙØ£Ø­Ø¯Ø§Ø«
document.addEventListener("DOMContentLoaded", () =&gt; {
  renderLegal();
  renderFamily();
  renderAudit();
  document.getElementById("lastLoginText").textContent = new Date().toLocaleString("ar-EG");

  document.querySelectorAll(".nav-item").forEach((btn) =&gt; {
    btn.addEventListener("click", () =&gt; switchTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-go]").forEach((btn) =&gt; {
    btn.addEventListener("click", () =&gt; switchTab(btn.dataset.go));
  });

  document.getElementById("adminBadgeBtn").addEventListener("click", () =&gt; switchTab("admin"));
  document.getElementById("startCameraBtn").addEventListener("click", startCamera);
  document.getElementById("stopCameraBtn").addEventListener("click", stopCamera);
  document.getElementById("scanFaceBtn").addEventListener("click", scanFace);
  document.getElementById("fingerprintPad").addEventListener("click", scanFingerprint);

  document.getElementById("addFamilyBtn").addEventListener("click", () =&gt; {
    const idx = state.familyMembers.length + 1;
    state.familyMembers.push({
      name: `ÙØ±Ø¯ Ø¹Ø§Ø¦ÙØ© Ø¥Ø¶Ø§ÙÙ ${idx}`,
      relation: "ÙØ±ÙØ¨ ÙØ¶Ø§Ù",
      age: 20,
      status: "ÙÙØ¯ Ø§ÙÙØ±Ø§Ø¬Ø¹Ø©"
    });
    renderFamily();
    addAudit(`Ø¥Ø¶Ø§ÙØ© ÙØ±Ø¯ Ø¹Ø§Ø¦ÙØ© ØªØ¬Ø±ÙØ¨Ù Ø±ÙÙ ${idx}`);
    showToast("ØªÙØª Ø¥Ø¶Ø§ÙØ© ÙØ±Ø¯ Ø§ÙØ¹Ø§Ø¦ÙØ© Ø§ÙØªØ¬Ø±ÙØ¨Ù Ø¨ÙØ¬Ø§Ø­");
  });
});
