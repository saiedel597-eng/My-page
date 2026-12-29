/* ==========================================================================
   منصة هويتي الرقمية — ملف البرمجة والربط التفاعلي (app.js)
   متوافق ومربوط بالكامل مع عناصر index.html و style.css
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. حالة التطبيق والبيانات الافتراضية
  const state = {
    faceVerified: false,
    fingerVerified: false,
    cameraStream: null,
    family: [
      { name: "عبد الله سعيد", relation: "رب الأسرة / مالك الهوية", id: "EG-ID-2026-009481" },
      { name: "سارة محمود", relation: "زوجة", id: "EG-ID-2026-009482" },
      { name: "عمر عبد الله", relation: "ابن", id: "EG-ID-2026-009483" },
      { name: "مريم عبد الله", relation: "ابنة", id: "EG-ID-2026-009484" }
    ],
    legalRecords: [
      { entity: "الأحوال المدنية", ref: "CIV-2026-8841", updated: "2026/12/01", status: "مطابق وسليم" },
      { entity: "المرور والتراخيص", ref: "TRF-2026-3109", updated: "2026/11/15", status: "لا توجد مخالفات" },
      { entity: "السجل المدني / القيد العائلي", ref: "FAM-2026-0094", updated: "2026/10/20", status: "نشط وموثق" },
      { entity: "التأمينات الاجتماعية", ref: "INS-2026-5520", updated: "2026/12/10", status: "ساري" }
    ],
    auditLogs: [
      "تم تسجيل دخول المسؤول الشخصي بنجاح."
    ]
  };

  // 2. التقاط عناصر الواجهة (DOM Elements)
  const navItems = document.querySelectorAll(".nav-item");
  const tabPanels = document.querySelectorAll(".tab-panel");
  const goButtons = document.querySelectorAll("[data-go]");
  const adminBadgeBtn = document.getElementById("adminBadgeBtn");

  // لوحة البيانات والإحصائيات
  const overallVerifyBadge = document.getElementById("overallVerifyBadge");
  const bioStatusStat = document.getElementById("bioStatusStat");
  const familyCountStat = document.getElementById("familyCountStat");

  // الجداول والقوائم
  const legalTableBody = document.getElementById("legalTableBody");
  const familyGrid = document.getElementById("familyGrid");
  const addFamilyBtn = document.getElementById("addFamilyBtn");
  const auditList = document.getElementById("auditList");
  const lastLoginText = document.getElementById("lastLoginText");

  // بصمة الوجه
  const faceVideo = document.getElementById("faceVideo");
  const faceHint = document.getElementById("faceHint");
  const faceScanLine = document.getElementById("faceScanLine");
  const faceProgress = document.getElementById("faceProgress");
  const faceStatusBadge = document.getElementById("faceStatusBadge");
  const startCameraBtn = document.getElementById("startCameraBtn");
  const scanFaceBtn = document.getElementById("scanFaceBtn");
  const stopCameraBtn = document.getElementById("stopCameraBtn");

  // بصمة الإصبع
  const fingerprintPad = document.getElementById("fingerprintPad");
  const fpText = document.getElementById("fpText");
  const fingerProgress = document.getElementById("fingerProgress");
  const fingerNote = document.getElementById("fingerNote");
  const fingerStatusBadge = document.getElementById("fingerStatusBadge");

  // إشعار Toast
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  // ==========================================================================
  // 3. دوال مساعدة عامة
  // ==========================================================================
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3000);
  }

  function formatTimeNow() {
    const now = new Date();
    return now.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  }

  function addAuditLog(text) {
    state.auditLogs.unshift(`[${formatTimeNow()}] ${text}`);
    renderAuditLogs();
  }

  function switchTab(tabId) {
    navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabId}`);
    });
  }

  function updateBiometricSummary() {
    if (state.faceVerified && state.fingerVerified) {
      bioStatusStat.textContent = "مكتمل 100%";
      bioStatusStat.className = "stat-value text-success";
      overallVerifyBadge.textContent = "موثق بالكامل";
      overallVerifyBadge.className = "badge verified";
    } else if (state.faceVerified || state.fingerVerified) {
      bioStatusStat.textContent = "جزئي (50%)";
      bioStatusStat.className = "stat-value text-warning";
      overallVerifyBadge.textContent = "قيد استكمال التحقق";
      overallVerifyBadge.className = "badge warning";
    } else {
      bioStatusStat.textContent = "لم يبدأ";
      bioStatusStat.className = "stat-value";
      overallVerifyBadge.textContent = "قيد التحقق البيومتري";
      overallVerifyBadge.className = "badge pending";
    }
  }

  // ==========================================================================
  // 4. دوال العرض (Render Functions)
  // ==========================================================================
  function renderLegalTable() {
    if (!legalTableBody) return;
    legalTableBody.innerHTML = state.legalRecords
      .map(
        (row) => `
        <tr>
          <td>${row.entity}</td>
          <td>${row.ref}</td>
          <td>${row.updated}</td>
          <td><span class="badge verified">${row.status}</span></td>
        </tr>
      `
      )
      .join("");
  }

  function renderFamily() {
    if (!familyGrid) return;
    familyGrid.innerHTML = state.family
      .map(
        (member) => `
        <div class="family-card">
          <h4>${member.name}</h4>
          <p>${member.relation}</p>
          <span class="stat-note">${member.id}</span>
        </div>
      `
      )
      .join("");
    if (familyCountStat) {
      familyCountStat.textContent = `${state.family.length} أفراد`;
    }
  }

  function renderAuditLogs() {
    if (!auditList) return;
    auditList.innerHTML = state.auditLogs
      .map((item) => `<li>${item}</li>`)
      .join("");
  }

  // ==========================================================================
  // 5. ربط أحداث التنقل (Navigation Events)
  // ==========================================================================
  navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchTab(btn.dataset.tab);
    });
  });

  goButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchTab(btn.dataset.go);
    });
  });

  if (adminBadgeBtn) {
    adminBadgeBtn.addEventListener("click", () => {
      switchTab("admin");
    });
  }

  // إضافة فرد عائلة تجريبي
  if (addFamilyBtn) {
    addFamilyBtn.addEventListener("click", () => {
      const nextNum = state.family.length + 1;
      const newMember = {
        name: `فرد عائلة (${nextNum})`,
        relation: "قريب مضاف (تجريبي)",
        id: `EG-ID-2026-00948${nextNum}`
      };
      state.family.push(newMember);
      renderFamily();
      addAuditLog(`تم إضافة فرد جديد إلى ملف العائلة: ${newMember.name}`);
      showToast("تم إضافة فرد عائلة تجريبي بنجاح");
    });
  }

  // ==========================================================================
  // 6. التحقق ببصمة الوجه والكاميرا المحلية
  // ==========================================================================
  async function startCamera() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        faceHint.textContent = "المتصفح لا يدعم الكاميرا؛ يمكنك استخدام محاكاة المسح مباشرة.";
        showToast("تعذر الوصول للكاميرا، استخدم محاكاة المسح");
        return;
      }
      state.cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
      faceVideo.srcObject = state.cameraStream;
      faceHint.textContent = "الكاميرا جاهزة — اضغط (بدء مسح الوجه والعين)";
      addAuditLog("تم تشغيل معاينة الكاميرا المحلية.");
      showToast("تم تشغيل الكاميرا بنجاح");
    } catch (err) {
      faceHint.textContent = "لم يتم منح إذن الكاميرا — يمكنك المتابعة بـ (بدء مسح الوجه والعين).";
      showToast("تم رفض إذن الكاميرا أو غير متاحة");
    }
  }

  function stopCamera() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((track) => track.stop());
      state.cameraStream = null;
      faceVideo.srcObject = null;
      faceHint.textContent = "تم إيقاف الكاميرا.";
      addAuditLog("تم إيقاف الكاميرا المحلية.");
      showToast("تم إيقاف الكاميرا");
    }
  }

  function runFaceScan() {
    if (scanFaceBtn.disabled) return;
    scanFaceBtn.disabled = true;
    faceProgress.style.width = "0%";
    faceHint.textContent = "جارٍ مسح ملامح الوجه والعين محلياً...";
    if (faceScanLine) faceScanLine.classList.add("active");

    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      faceProgress.style.width = `${progress}%`;
      if (progress >= 100) {
        clearInterval(interval);
        state.faceVerified = true;
        scanFaceBtn.disabled = false;
        if (faceScanLine) faceScanLine.classList.remove("active");
        faceHint.textContent = "تم التحقق من بصمة الوجه بنجاح ✓";
        faceStatusBadge.textContent = "تم التحقق";
        faceStatusBadge.className = "badge verified";
        updateBiometricSummary();
        addAuditLog("نجح التحقق البيومتري ببصمة الوجه (محلي تجريبي).");
        showToast("تم التحقق من بصمة الوجه بنجاح!");
      }
    }, 180);
  }

  if (startCameraBtn) startCameraBtn.addEventListener("click", startCamera);
  if (stopCameraBtn) stopCameraBtn.addEventListener("click", stopCamera);
  if (scanFaceBtn) scanFaceBtn.addEventListener("click", runFaceScan);

  // ==========================================================================
  // 7. التحقق ببصمة الإصبع
  // ==========================================================================
  if (fingerprintPad) {
    fingerprintPad.addEventListener("click", () => {
      if (fingerprintPad.classList.contains("scanning")) return;

      fingerprintPad.classList.remove("verified");
      fingerprintPad.classList.add("scanning");
      fpText.textContent = "جارٍ المسح...";
      fingerNote.textContent = "يرجى الانتظار لحظة...";
      fingerProgress.style.width = "0%";

      let progress = 0;
      const interval = setInterval(() => {
        progress += 12.5;
        fingerProgress.style.width = `${progress}%`;
        if (progress >= 100) {
          clearInterval(interval);
          state.fingerVerified = true;
          fingerprintPad.classList.remove("scanning");
          fingerprintPad.classList.add("verified");
          fpText.textContent = "تم التحقق ✓";
          fingerNote.textContent = "تطابق بصمة الإصبع (تجريبي محلي)";
          fingerStatusBadge.textContent = "تم التحقق";
          fingerStatusBadge.className = "badge verified";
          updateBiometricSummary();
          addAuditLog("نجح التحقق البيومتري ببصمة الإصبع (محلي تجريبي).");
          showToast("تم التحقق من بصمة الإصبع بنجاح!");
        }
      }, 160);
    });
  }

  // ==========================================================================
  // 8. التشغيل الأولي
  // ==========================================================================
  if (lastLoginText) {
    lastLoginText.textContent = `اليوم — ${formatTimeNow()}`;
  }
  renderLegalTable();
  renderFamily();
  renderAuditLogs();
  updateBiometricSummary();
});
