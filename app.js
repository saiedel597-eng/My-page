// منصة هويتي الرقمية - المنطق البرمجي (app.js)
document.addEventListener("DOMContentLoaded", () => {
  // الحالة العامة للتطبيق
  const state = {
    faceVerified: false,
    fingerVerified: false,
    isScanningFace: false,
    isScanningFinger: false,
    cameraStream: null,
    familyMembers: [
      { id: 1, name: "عبد الله سعيد", relation: "رب الأسرة", age: 31, status: "موثق" },
      { id: 2, name: "سارة محمود", relation: "الزوجة", age: 28, status: "موثق" },
      { id: 3, name: "عمر عبد الله", relation: "ابن", age: 6, status: "موثق" },
      { id: 4, name: "ليلى عبد الله", relation: "ابنة", age: 3, status: "موثق" }
    ],
    legalRecords: [
      { entity: "الأحوال المدنية (بطاقة الرقم القومي)", ref: "CIV-2026-88412", updated: "2026/11/15", status: "سارية" },
      { entity: "إدارة المرور (رخصة القيادة)", ref: "TRF-2026-30921", updated: "2026/09/02", status: "سليمة" },
      { entity: "الضرائب والتأمينات الاجتماعية", ref: "INS-2026-55104", updated: "2026/12/01", status: "مطابق" },
      { entity: "الجوازات والهجرة", ref: "PAS-2026-11749", updated: "2026/06/20", status: "ساري" }
    ],
    auditLogs: [
      { time: getCurrentTime(), text: "تسجيل الدخول إلى منصة هويتي الرقمية" },
      { time: "10:15 ص", text: "تحديث حالة السجلات القانونية الرسمية" }
    ]
  };

  // عناصر الواجهة الرئيسية
  const navItems = document.querySelectorAll(".nav-item[data-tab]");
  const tabPanels = document.querySelectorAll(".tab-panel");
  const goButtons = document.querySelectorAll("[data-go]");
  const adminBadgeBtn = document.getElementById("adminBadgeBtn");

  // عناصر لوحة البيانات
  const overallVerifyBadge = document.getElementById("overallVerifyBadge");
  const familyCountStat = document.getElementById("familyCountStat");
  const bioStatusStat = document.getElementById("bioStatusStat");

  // عناصر الحالة القانونية والعائلة
  const legalTableBody = document.getElementById("legalTableBody");
  const familyGrid = document.getElementById("familyGrid");
  const addFamilyBtn = document.getElementById("addFamilyBtn");

  // عناصر بصمة الوجه
  const faceStatusBadge = document.getElementById("faceStatusBadge");
  const faceVideo = document.getElementById("faceVideo");
  const faceOverlay = document.getElementById("faceOverlay");
  const faceScanLine = document.getElementById("faceScanLine");
  const faceHint = document.getElementById("faceHint");
  const faceProgress = document.getElementById("faceProgress");
  const startCameraBtn = document.getElementById("startCameraBtn");
  const scanFaceBtn = document.getElementById("scanFaceBtn");
  const stopCameraBtn = document.getElementById("stopCameraBtn");

  // عناصر بصمة الإصبع
  const fingerStatusBadge = document.getElementById("fingerStatusBadge");
  const fingerprintPad = document.getElementById("fingerprintPad");
  const fpText = document.getElementById("fpText");
  const fingerProgress = document.getElementById("fingerProgress");
  const fingerNote = document.getElementById("fingerNote");

  // عناصر المسؤول والإشعارات
  const lastLoginText = document.getElementById("lastLoginText");
  const auditList = document.getElementById("auditList");
  const toast = document.getElementById("toast");

  let toastTimer = null;

  // دوال مساعدة
  function getCurrentTime() {
    return new Date().toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3200);
  }

  function addAuditLog(text) {
    state.auditLogs.unshift({
      time: getCurrentTime(),
      text
    });
    if (state.auditLogs.length > 10) {
      state.auditLogs.pop();
    }
    renderAuditLogs();
  }

  // التنقل بين التبويبات
  function switchTab(tabId) {
    if (!tabId) return;

    navItems.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });

    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabId}`);
    });

    if (tabId !== "face-auth" && state.cameraStream) {
      stopCamera(false);
    }
  }

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  goButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.go));
  });

  if (adminBadgeBtn) {
    adminBadgeBtn.addEventListener("click", () => switchTab("admin"));
  }

  // تحديث ملخص التحقق البيومتري
  function updateVerificationSummary() {
    if (state.faceVerified && state.fingerVerified) {
      if (overallVerifyBadge) {
        overallVerifyBadge.textContent = "موثق بالكامل";
        overallVerifyBadge.className = "badge verified";
      }
      if (bioStatusStat) bioStatusStat.textContent = "مكتمل (وجه + إصبع)";
    } else if (state.faceVerified || state.fingerVerified) {
      if (overallVerifyBadge) {
        overallVerifyBadge.textContent = "تحقق بيومتري جزئي";
        overallVerifyBadge.className = "badge";
      }
      if (bioStatusStat) bioStatusStat.textContent = "جزئي";
    } else {
      if (overallVerifyBadge) {
        overallVerifyBadge.textContent = "قيد التحقق البيومتري";
        overallVerifyBadge.className = "badge";
      }
      if (bioStatusStat) bioStatusStat.textContent = "غير مكتمل";
    }
  }

  // عرض جدول الحالة القانونية
  function renderLegalTable() {
    if (!legalTableBody) return;
    legalTableBody.innerHTML = "";
    state.legalRecords.forEach((record) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${record.entity}</td>
        <td>${record.ref}</td>
        <td>${record.updated}</td>
        <td><span class="badge verified">${record.status}</span></td>
      `;
      legalTableBody.appendChild(tr);
    });
  }

  // عرض أفراد العائلة
  function renderFamily() {
    if (!familyGrid) return;
    familyGrid.innerHTML = "";
    state.familyMembers.forEach((member) => {
      const card = document.createElement("div");
      card.className = "family-card";
      card.innerHTML = `
        <h4>${member.name}</h4>
        <p class="muted">صلة القرابة: ${member.relation}</p>
        <p class="muted">العمر: ${member.age} سنة</p>
        <span class="badge verified">${member.status}</span>
      `;
      familyGrid.appendChild(card);
    });

    if (familyCountStat) {
      familyCountStat.textContent = `${state.familyMembers.length} أفراد`;
    }
  }

  // إضافة فرد عائلة تجريبي
  if (addFamilyBtn) {
    addFamilyBtn.addEventListener("click", () => {
      const index = state.familyMembers.length + 1;
      const newMember = {
        id: Date.now(),
        name: `فرد عائلة تجريبي ${index}`,
        relation: "تابع",
        age: 1,
        status: "قيد المراجعة"
      };
      state.familyMembers.push(newMember);
      renderFamily();
      addAuditLog(`إضافة فرد جديد (تجريبي): ${newMember.name}`);
      showToast("تمت إضافة فرد تجريبي إلى ملف العائلة");
    });
  }

  // عرض سجل النشاط
  function renderAuditLogs() {
    if (!auditList) return;
    auditList.innerHTML = "";
    state.auditLogs.forEach((entry) => {
      const li = document.createElement("li");
      li.textContent = `[${entry.time}] — ${entry.text}`;
      auditList.appendChild(li);
    });
  }

  // تشغيل الكاميرا للتحقق ببصمة الوجه
  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("المتصفح لا يدعم تشغيل الكاميرا، يمكنك استخدام محاكاة المسح");
      if (faceHint) faceHint.textContent = "الكاميرا غير مدعومة — استخدم محاكاة المسح";
      return;
    }

    try {
      if (state.cameraStream) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });
      state.cameraStream = stream;
      if (faceVideo) {
        faceVideo.srcObject = stream;
      }
      if (faceHint) faceHint.textContent = "الكاميرا جاهزة — اضغط بدء مسح الوجه والعين";
      addAuditLog("تشغيل معاينة الكاميرا المحلية لبصمة الوجه");
      showToast("تم تشغيل الكاميرا محلياً بنجاح");
    } catch (error) {
      if (faceHint) faceHint.textContent = "تعذر الوصول إلى الكاميرا — يمكنك بدء المحاكاة مباشرة";
      showToast("لم يتم منح إذن الكاميرا. يمكنك تجربة المسح المحاكي.");
    }
  }

  // إيقاف الكاميرا
  function stopCamera(showNotice = true) {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((track) => track.stop());
      state.cameraStream = null;
    }
    if (faceVideo) {
      faceVideo.srcObject = null;
    }
    if (faceOverlay) {
      faceOverlay.classList.remove("scanning");
    }
    if (faceScanLine) {
      faceScanLine.style.display = "none";
    }
    if (showNotice) {
      if (faceHint) faceHint.textContent = "تم إيقاف الكاميرا";
      addAuditLog("إيقاف الكاميرا المحلية");
      showToast("تم إيقاف الكاميرا");
    }
  }

  // محاكاة مسح الوجه والعين
  function runFaceScan() {
    if (state.isScanningFace) return;
    state.isScanningFace = true;

    let progress = 0;
    if (faceProgress) faceProgress.style.width = "0%";
    if (faceOverlay) faceOverlay.classList.add("scanning");
    if (faceScanLine) faceScanLine.style.display = "block";
    if (faceHint) faceHint.textContent = "جاري مسح ملامح الوجه والعين محلياً...";
    if (scanFaceBtn) scanFaceBtn.disabled = true;

    const interval = setInterval(() => {
      progress += 10;
      if (faceProgress) faceProgress.style.width = `${progress}%`;

      if (progress >= 100) {
        clearInterval(interval);
        state.isScanningFace = false;
        state.faceVerified = true;

        if (faceOverlay) faceOverlay.classList.remove("scanning");
        if (faceScanLine) faceScanLine.style.display = "none";
        if (faceHint) faceHint.textContent = "تم التحقق من بصمة الوجه بنجاح (محلياً)";
        if (faceStatusBadge) {
          faceStatusBadge.textContent = "تم التحقق";
          faceStatusBadge.className = "badge verified";
        }
        if (scanFaceBtn) scanFaceBtn.disabled = false;

        updateVerificationSummary();
        addAuditLog("نجاح التحقق التجريبي ببصمة الوجه");
        showToast("تم التحقق من بصمة الوجه بنجاح");
      }
    }, 220);
  }

  if (startCameraBtn) startCameraBtn.addEventListener("click", startCamera);
  if (stopCameraBtn) stopCameraBtn.addEventListener("click", () => stopCamera(true));
  if (scanFaceBtn) scanFaceBtn.addEventListener("click", runFaceScan);

  // محاكاة التحقق ببصمة الإصبع
  function runFingerprintScan() {
    if (state.isScanningFinger) return;
    state.isScanningFinger = true;

    let progress = 0;
    if (fingerProgress) fingerProgress.style.width = "0%";
    if (fingerprintPad) fingerprintPad.classList.add("scanning");
    if (fpText) fpText.textContent = "جاري قراءة البصمة...";
    if (fingerNote) fingerNote.textContent = "يرجى الانتظار حتى اكتمال المسح التجريبي";

    const interval = setInterval(() => {
      progress += 12.5;
      if (fingerProgress) fingerProgress.style.width = `${Math.min(progress, 100)}%`;

      if (progress >= 100) {
        clearInterval(interval);
        state.isScanningFinger = false;
        state.fingerVerified = true;

        if (fingerprintPad) {
          fingerprintPad.classList.remove("scanning");
          fingerprintPad.classList.add("verified");
        }
        if (fpText) fpText.textContent = "تم التحقق بالبصمة";
        if (fingerNote) fingerNote.textContent = "مطابقة ناجحة (تجريبي محلي بدون حفظ بيانات)";
        if (fingerStatusBadge) {
          fingerStatusBadge.textContent = "تم التحقق";
          fingerStatusBadge.className = "badge verified";
        }

        updateVerificationSummary();
        addAuditLog("نجاح التحقق التجريبي ببصمة الإصبع");
        showToast("تم التحقق من بصمة الإصبع بنجاح");
      }
    }, 180);
  }

  if (fingerprintPad) {
    fingerprintPad.addEventListener("click", runFingerprintScan);
  }

  // التهيئة الأولية
  if (lastLoginText) {
    lastLoginText.textContent = `اليوم — ${getCurrentTime()}`;
  }
  renderLegalTable();
  renderFamily();
  renderAuditLogs();
  updateVerificationSummary();
});
