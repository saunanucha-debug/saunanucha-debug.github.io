// ไฟล์ควบคุมการทำงานหลัก (SPA Controller & Gamification Tracker)

// โครงสร้างสถานะผู้เรียนเริ่มต้น
let userState = {
  xp: 0,
  level: 1,
  gamesCompleted: [], // รายการยูนิตที่เล่นเกมจบแล้ว
  unitsPassed: [],    // รายการยูนิตที่สอบผ่านเกณฑ์โพสต์เทสต์ (>= 80%)
  pretestScores: {},  // คะแนนพรีเทสต์แต่ละยูนิต
  posttestScores: {}  // คะแนนโพสต์เทสต์แต่ละยูนิต
};

// ข้อมูลระดับเลเวลและ XP ที่จำเป็น
const XP_PER_LEVEL = 500;

// โหลดข้อมูลผู้เรียนเมื่อเข้าสู่ระบบ
function initUserState() {
  const savedState = localStorage.getItem("pe_grade6_user_state");
  if (savedState) {
    try {
      userState = JSON.parse(savedState);
    } catch (e) {
      console.error("Error parsing user state, resetting state", e);
    }
  }
  updateUserStatsUI();
}

// บันทึกสถานะลง localStorage
function saveUserState() {
  localStorage.setItem("pe_grade6_user_state", JSON.stringify(userState));
  updateUserStatsUI();
}

// เพิ่ม XP และตรวจสอบเลเวลอัป
function awardXP(amount) {
  userState.xp += amount;
  
  // คำนวณเลเวลใหม่
  const newLevel = Math.floor(userState.xp / XP_PER_LEVEL) + 1;
  if (newLevel > userState.level) {
    userState.level = newLevel;
    showLevelUpAnimation(newLevel);
  }
  
  saveUserState();
}

// อัปเดตข้อมูลส่วนผู้ใช้ใน UI (XP, Level, Badges)
function updateUserStatsUI() {
  const lvlElements = document.querySelectorAll(".user-level-badge");
  const xpElements = document.querySelectorAll(".user-xp-text");
  const barElements = document.querySelectorAll(".user-xp-bar");

  const currentLevelXP = userState.xp % XP_PER_LEVEL;
  const progressPercent = (currentLevelXP / XP_PER_LEVEL) * 100;

  lvlElements.forEach(el => el.innerText = `เลเวล ${userState.level}`);
  xpElements.forEach(el => el.innerText = `${currentLevelXP} / ${XP_PER_LEVEL} XP (รวมทั้งหมด ${userState.xp} XP)`);
  barElements.forEach(el => el.style.width = `${progressPercent}%`);

  // อัปเดตเหรียญรางวัลในแดชบอร์ด
  const badgeContainer = document.getElementById("dashboard-badges-row");
  if (badgeContainer) {
    badgeContainer.innerHTML = "";
    for (let i = 1; i <= 5; i++) {
      const isPassed = userState.unitsPassed.includes(i);
      const col = document.createElement("div");
      col.className = `col-4 col-md-2 text-center my-2 transition-all opacity-${isPassed ? '100' : '30'}`;
      col.innerHTML = `
        <div class="badge-icon-wrapper p-2 bg-dark rounded-circle border border-${isPassed ? 'neon-cyan' : 'secondary'} d-inline-block">
          ${getBadgeSVG(i, isPassed ? "#00f0ff" : "#4a5568")}
        </div>
        <div class="small fw-bold mt-2 text-${isPassed ? 'neon-cyan' : 'muted'}">เหรียญหน่วยที่ ${i}</div>
      `;
      badgeContainer.appendChild(col);
    }
    
    // เหรียญมาสเตอร์
    const allCompleted = userState.unitsPassed.length === 5;
    const colMaster = document.createElement("div");
    colMaster.className = `col-4 col-md-2 text-center my-2 transition-all opacity-${allCompleted ? '100' : '30'}`;
    colMaster.innerHTML = `
      <div class="badge-icon-wrapper p-2 bg-dark rounded-circle border border-${allCompleted ? 'neon-yellow animate__pulse' : 'secondary'} d-inline-block">
        ${getBadgeSVG(6, allCompleted ? "#e2ff3b" : "#4a5568")}
      </div>
      <div class="small fw-bold mt-2 text-${allCompleted ? 'neon-yellow' : 'muted'}">เหรียญแกรนด์มาสเตอร์</div>
    `;
    badgeContainer.appendChild(colMaster);
  }
}

// แสดงแจ้งเตือนเลเวลอัปแบบสวยงาม
function showLevelUpAnimation(level) {
  const overlay = document.createElement("div");
  overlay.className = "position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center z-3 animate__animated animate__fadeIn";
  overlay.style.backgroundColor = "rgba(11, 15, 25, 0.95)";
  overlay.innerHTML = `
    <div class="text-center py-5 px-4 rounded-4 bg-dark-card border border-neon-yellow shadow-lg animate__animated animate__zoomInDown">
      <i class="bi bi-stars text-neon-yellow" style="font-size: 5rem;"></i>
      <h1 class="text-neon-yellow fw-bold mt-3 animate__animated animate__bounce animate__infinite">LEVEL UP!</h1>
      <p class="text-light fs-4 mt-2">ยินดีด้วย! คุณเลื่อนระดับสู่</p>
      <div class="badge bg-neon-cyan text-dark fs-2 px-4 py-2 my-3 fw-bold">ระดับที่ ${level}</div>
      <p class="text-secondary small">พยายามต่อไปเพื่อศึกษาให้ครบทุกลำดับวิชาการ!</p>
      <button class="btn btn-neon-cyan mt-4 px-5 py-2 fw-bold" id="btn-close-lvlup">ลุยต่อเลย!</button>
    </div>
  `;
  document.body.appendChild(overlay);
  document.getElementById("btn-close-lvlup").addEventListener("click", () => {
    overlay.classList.add("animate__fadeOut");
    setTimeout(() => overlay.remove(), 500);
  });
}

// บันทึกความสำเร็จในการเล่นเกมของยูนิต
function saveGameComplete(unitId) {
  if (!userState.gamesCompleted.includes(unitId)) {
    userState.gamesCompleted.push(unitId);
    awardXP(100); // ได้ 100 XP จากการชนะเกม
    saveUserState();
  }
}

// ----------------------------------------------------
// ระบบเราเตอร์หน้าเพจ (SPA Router)
// ----------------------------------------------------
function switchPage(pageId, unitId = null) {
  // ซ่อนหน้าเว็บเดิม
  const pages = ["dashboard", "unit-view", "game-view", "cert-view", "about-view"];
  pages.forEach(p => {
    const el = document.getElementById(p);
    if (el) el.classList.add("d-none");
  });

  // ลิงก์ปุ่มเมนูนำทางให้แสดง active
  document.querySelectorAll(".nav-link-custom").forEach(link => {
    link.classList.remove("active");
    if (link.dataset.page === pageId) {
      link.classList.add("active");
    }
  });

  // แสดงหน้าเว็บที่ระบุ
  if (pageId === "dashboard") {
    document.getElementById("dashboard").classList.remove("d-none");
    renderDashboardPath();
  } else if (pageId === "unit-view" && unitId) {
    document.getElementById("unit-view").classList.remove("d-none");
    loadUnitContent(unitId);
  } else if (pageId === "game-view") {
    document.getElementById("game-view").classList.remove("d-none");
    if (unitId) {
      renderGame(unitId, "active-game-container");
    } else {
      // แสดงรายการเกมถ้าไม่ได้ระบุยูนิตเจาะจง
      renderGameList();
    }
  } else if (pageId === "cert-view") {
    document.getElementById("cert-view").classList.remove("d-none");
    renderCertificateUI("active-cert-container");
  } else if (pageId === "about-view") {
    document.getElementById("about-view").classList.remove("d-none");
  }
  
  // เลื่อนกลับไปด้านบนสุด
  window.scrollTo(0, 0);
}

// โหลดรายการแผนที่การเจริญเติบโต (Learning Path Map) ในหน้าหลัก แดชบอร์ด
function renderDashboardPath() {
  const pathContainer = document.getElementById("learning-map-container");
  if (!pathContainer) return;
  pathContainer.innerHTML = "";

  courseData.units.forEach((unit, idx) => {
    const isPassed = userState.unitsPassed.includes(unit.id);
    const isUnlocked = unit.id === 1 || userState.unitsPassed.includes(unit.id - 1);
    
    const step = document.createElement("div");
    step.className = `path-step row align-items-center ${isPassed ? 'completed' : isUnlocked ? 'active' : 'locked'}`;
    
    // โทนสีและไอคอนล็อก
    let statusBadge = "";
    if (isPassed) {
      statusBadge = `<span class="badge bg-success text-white mb-2"><i class="bi bi-check-circle me-1"></i>เรียนผ่านแล้ว</span>`;
    } else if (isUnlocked) {
      statusBadge = `<span class="badge bg-neon-cyan text-dark mb-2"><i class="bi bi-play-circle me-1"></i>กำลังเรียนรู้</span>`;
    } else {
      statusBadge = `<span class="badge bg-secondary text-white mb-2"><i class="bi bi-lock me-1"></i>ยังไม่ปลดล็อก</span>`;
    }

    step.innerHTML = `
      <div class="col-md-5 ${idx % 2 === 0 ? 'order-md-1 text-md-end' : 'order-md-3 text-md-start'} mb-3 mb-md-0">
        <div class="p-3 bg-dark-card rounded-4 border border-${isPassed ? 'success' : isUnlocked ? 'neon-cyan' : 'secondary'} shadow-sm">
          ${statusBadge}
          <h5 class="text-white mt-1 mb-2">${unit.title}</h5>
          <p class="small text-secondary mb-3">${unit.concept.substring(0, 95)}...</p>
          <div class="d-flex justify-content-md-${idx % 2 === 0 ? 'end' : 'start'} gap-2 flex-wrap">
            <button class="btn btn-sm ${isUnlocked ? 'btn-neon-cyan' : 'btn-outline-secondary disabled'} btn-read-unit" data-id="${unit.id}">
              <i class="bi bi-book me-1"></i>เรียนเนื้อหา
            </button>
            <button class="btn btn-sm ${isUnlocked ? 'btn-neon-yellow' : 'btn-outline-secondary disabled'} btn-play-game" data-id="${unit.id}">
              <i class="bi bi-controller me-1"></i>เล่นเกมฝึกฝน
            </button>
          </div>
        </div>
      </div>
      
      <div class="col-md-2 order-md-2 d-flex justify-content-center position-relative my-2 my-md-0">
        <div class="path-node bg-dark border-${isPassed ? 'success' : isUnlocked ? 'neon-cyan' : 'secondary'} text-white">
          ${isPassed ? '<i class="bi bi-check-lg text-success"></i>' : unit.id}
        </div>
      </div>
      
      <div class="col-md-5 ${idx % 2 === 0 ? 'order-md-3 text-md-start' : 'order-md-1 text-md-end'} d-none d-md-block">
        <div class="text-secondary small px-3">
          <strong>ผลการเรียนรู้หลัก:</strong><br>
          <ul class="list-unstyled mb-0">
            ${unit.outcomes.map(o => `<li class="small"><i class="bi bi-dot text-neon-cyan"></i> ${o}</li>`).join("")}
          </ul>
        </div>
      </div>
    `;

    pathContainer.appendChild(step);
  });

  // ผูกปุ่มการทำงาน
  pathContainer.querySelectorAll(".btn-read-unit").forEach(btn => {
    btn.addEventListener("click", () => switchPage("unit-view", parseInt(btn.dataset.id)));
  });
  
  pathContainer.querySelectorAll(".btn-play-game").forEach(btn => {
    btn.addEventListener("click", () => switchPage("game-view", parseInt(btn.dataset.id)));
  });
}

// ----------------------------------------------------
// โหลดเนื้อหาหน่วยการเรียนรู้รายบุคคล
// ----------------------------------------------------
function loadUnitContent(unitId) {
  const unit = courseData.units[unitId - 1];
  if (!unit) return;

  const header = document.getElementById("unit-header-title");
  header.innerHTML = `<h2 class="text-neon-cyan fw-bold mb-0">${unit.title}</h2>`;

  // บรรจุข้อมูลรายละเอียดบทเรียนในแท็บต่างๆ
  document.getElementById("tab-academic-content").innerHTML = unit.academicContent;
  document.getElementById("tab-scenario-content").innerHTML = `
    <div class="card bg-dark bg-opacity-20 border border-secondary p-4 rounded-3 mb-4">
      <h4 class="text-neon-yellow mb-3"><i class="bi bi-chat-quote-fill me-2"></i>สถานการณ์จำลองในชีวิตประจำวัน</h4>
      <p class="fs-5 lh-lg text-light">${unit.scenario}</p>
    </div>
  `;

  // แนะนำสื่อวิดีโอ
  const mediaContainer = document.getElementById("tab-multimedia-content");
  mediaContainer.innerHTML = `
    <h4 class="text-neon-cyan mb-4"><i class="bi bi-play-circle me-2"></i>สื่อวิดีโอแนะนำและเอกสารอินโฟกราฟิก</h4>
    <div class="row g-4">
      ${unit.multimedia.map(m => {
        if (m.type === "video") {
          return `
            <div class="col-md-8 mx-auto">
              <div class="card bg-dark border-secondary overflow-hidden rounded-3 shadow">
                <div class="card-header bg-secondary bg-opacity-25 border-bottom border-secondary text-white py-3">
                  <h6 class="mb-0"><i class="bi bi-youtube text-danger me-2"></i>${m.title}</h6>
                </div>
                <div class="card-body p-0">
                  <div class="responsive-iframe-container">
                    <iframe src="${m.url}" allowfullscreen></iframe>
                  </div>
                </div>
              </div>
            </div>
          `;
        } else {
          return `
            <div class="col-md-6 mx-auto text-center mt-3">
              <div class="card bg-secondary bg-opacity-10 border border-secondary p-4 rounded-3">
                <i class="bi bi-file-image text-neon-yellow" style="font-size: 3rem;"></i>
                <h6 class="mt-3 text-white">${m.title}</h6>
                <a href="${m.url}" class="btn btn-sm btn-outline-neon-cyan mt-3 px-4">เปิดดูเอกสารอินโฟกราฟิก</a>
              </div>
            </div>
          `;
        }
      }).join("")}
    </div>
  `;

  // โหลด Bloom's Taxonomy
  loadBloomsTaxonomy(unit.bloom);

  // โหลดแบบทดสอบก่อน-หลังเรียน
  loadQuizzesPanels(unit);

  // สรุปบทเรียน
  document.getElementById("tab-summary-content").innerHTML = `
    <div class="card bg-success bg-opacity-5 border border-success p-4 rounded-4">
      <h3 class="text-success mb-3"><i class="bi bi-journal-check me-2"></i>สรุปเนื้อหาบทเรียน</h3>
      <p class="fs-5 lh-lg text-light mb-0">${unit.summary}</p>
    </div>
  `;
}

// ----------------------------------------------------
// ระบบโหลดแบบวัดผลตาม Bloom's Taxonomy
// ----------------------------------------------------
function loadBloomsTaxonomy(bloomData) {
  const container = document.getElementById("tab-bloom-content");
  container.innerHTML = `
    <h4 class="text-neon-cyan mb-4"><i class="bi bi-lightbulb-fill me-2"></i>กิจกรรมประเมินผลตาม Bloom's Taxonomy (6 ระดับการเรียนรู้)</h4>
    <p class="text-secondary small">นักเรียนสามารถคลิกเพื่อตรวจสอบคำเฉลยและเกณฑ์การให้คะแนนในแต่ละระดับความรู้</p>
    <div class="accordion" id="bloomAccordion"></div>
  `;

  const acc = container.querySelector("#bloomAccordion");
  const levels = [
    { key: "remembering", title: "ระดับที่ 1: Remembering (จดจำ)", color: "primary" },
    { key: "understanding", title: "ระดับที่ 2: Understanding (เข้าใจ)", color: "info" },
    { key: "applying", title: "ระดับที่ 3: Applying (นำไปใช้)", color: "success" },
    { key: "analyzing", title: "ระดับที่ 4: Analyzing (วิเคราะห์)", color: "warning" },
    { key: "evaluating", title: "ระดับที่ 5: Evaluating (ประเมินค่า)", color: "danger" },
    { key: "creating", title: "ระดับที่ 6: Creating (สร้างสรรค์)", color: "neon-magenta" }
  ];

  levels.forEach((lvl, index) => {
    const data = bloomData[lvl.key];
    const item = document.createElement("div");
    item.className = "accordion-item accordion-custom-item mb-3 bg-dark bg-opacity-20 border-secondary";
    
    item.innerHTML = `
      <h2 class="accordion-header" id="headingBloom-${lvl.key}">
        <button class="accordion-button accordion-custom-button collapsed py-3" type="button" data-bs-toggle="collapse" data-bs-target="#collapseBloom-${lvl.key}" aria-expanded="false" aria-controls="collapseBloom-${lvl.key}">
          <span class="badge bg-${lvl.color === 'neon-magenta' ? 'danger' : lvl.color} text-dark me-2 px-2 py-1">${index + 1}</span> ${lvl.title}
        </button>
      </h2>
      <div id="collapseBloom-${lvl.key}" class="accordion-collapse collapse" aria-labelledby="headingBloom-${lvl.key}" data-bs-parent="#bloomAccordion">
        <div class="accordion-body text-light border-top border-secondary">
          
          <h6 class="text-neon-cyan mb-3"><i class="bi bi-question-circle me-2"></i>ตัวอย่างคำถามประจำระดับ:</h6>
          <ol class="mb-4">
            ${data.questions.map((q, qidx) => `
              <li class="mb-3">
                <strong>คำถาม:</strong> ${q.q}<br>
                <button class="btn btn-sm btn-outline-secondary mt-1 py-0 px-2 toggle-bloom-ans-btn" data-target="ans-${lvl.key}-${qidx}">ดูเฉลย</button>
                <div class="mt-2 text-neon-yellow d-none font-monospace small bg-dark bg-opacity-50 p-2 rounded" id="ans-${lvl.key}-${qidx}">
                  <strong>แนวคำตอบ:</strong> ${q.a}
                </div>
              </li>
            `).join("")}
          </ol>

          <div class="card bg-dark bg-opacity-40 border-secondary p-3 mt-3">
            <h6 class="text-neon-yellow mb-2"><i class="bi bi-activity me-2"></i>กิจกรรมเชิงโต้ตอบประจำระดับ:</h6>
            <p class="mb-3">${data.activity}</p>
            
            <div class="mb-3">
              <label class="form-label small text-secondary">กรอกผลลัพธ์กิจกรรมหรือคำตอบของคุณลงที่นี่:</label>
              <textarea class="form-control bg-dark border-secondary text-white" rows="2" placeholder="ใส่ผลงานหรือสรุปกิจกรรมในระดับการเรียนรู้นี้..."></textarea>
            </div>
            
            <button class="btn btn-sm btn-neon-cyan px-3 btn-eval-bloom" data-key="${lvl.key}">ประเมินและตรวจส่งงาน</button>
            
            <div class="mt-3 p-3 bg-secondary bg-opacity-10 border border-secondary rounded d-none eval-feedback-area">
              <strong class="text-success"><i class="bi bi-award me-1"></i>เกณฑ์การให้คะแนน/ประเมินผล:</strong>
              <p class="small text-light mt-1 mb-0">${data.rubric}</p>
              <span class="badge bg-success mt-2">+50 XP ส่งกิจกรรมแล้ว</span>
            </div>
          </div>

        </div>
      </div>
    `;

    acc.appendChild(item);
  });

  // ผูกการโต้ตอบเปิด/ปิดเฉลย
  container.querySelectorAll(".toggle-bloom-ans-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      const target = document.getElementById(targetId);
      if (target.classList.contains("d-none")) {
        target.classList.remove("d-none");
        btn.innerText = "ซ่อนเฉลย";
      } else {
        target.classList.add("d-none");
        btn.innerText = "ดูเฉลย";
      }
    });
  });

  // ผูกปุ่มตรวจประเมิน
  container.querySelectorAll(".btn-eval-bloom").forEach(btn => {
    btn.addEventListener("click", () => {
      const parent = btn.closest(".card");
      const textarea = parent.querySelector("textarea");
      const feedback = parent.querySelector(".eval-feedback-area");
      
      if (!textarea.value.trim()) {
        alert("กรุณากรอกคำตอบหรือรายละเอียดงานที่ท่านต้องการส่งลงในช่องกรอกข้อมูลด้านบน");
        return;
      }
      
      feedback.classList.remove("d-none");
      btn.disabled = true;
      textarea.disabled = true;
      
      awardXP(50); // ได้ 50 XP
    });
  });
}

// ----------------------------------------------------
// ระบบแบบทดสอบออนไลน์ ก่อนเรียน และ หลังเรียน
// ----------------------------------------------------
let activeQuizState = {
  unitId: null,
  type: null, // "pre" หรือ "post"
  currentQIdx: 0,
  userAnswers: [],
  questions: []
};

function loadQuizzesPanels(unit) {
  const preScore = userState.pretestScores[unit.id];
  const postScore = userState.posttestScores[unit.id];
  const isPassed = userState.unitsPassed.includes(unit.id);
  
  const preArea = document.getElementById("pretest-area");
  const postArea = document.getElementById("posttest-area");

  // แผงพรีเทสต์ (สอบก่อนเรียน)
  if (preScore !== undefined) {
    preArea.innerHTML = `
      <div class="alert alert-secondary border-secondary bg-dark-card p-4 rounded-3 text-center">
        <i class="bi bi-file-earmark-check text-neon-cyan" style="font-size: 3rem;"></i>
        <h5 class="text-white mt-2">ทำแบบทดสอบก่อนเรียนเรียบร้อยแล้ว</h5>
        <h3 class="text-neon-cyan fw-bold my-3">${preScore} / 5 คะแนน</h3>
        <p class="small text-secondary mb-0">การทดสอบก่อนเรียนใช้วัดระดับความรู้เดิม จะไม่มีการปลดล็อกด่านจากพรีเทสต์</p>
      </div>
    `;
  } else {
    preArea.innerHTML = `
      <div class="p-4 bg-dark-card rounded-3 border border-secondary text-center">
        <i class="bi bi-journal-text text-neon-cyan" style="font-size: 3rem;"></i>
        <h5 class="text-white mt-2">ทำแบบทดสอบก่อนเรียน</h5>
        <p class="small text-secondary mb-3">วัดความรู้เบื้องต้นก่อนเข้าเรียน (มีทั้งหมด 5 ข้อ)</p>
        <button class="btn btn-neon-cyan btn-start-test" data-unit="${unit.id}" data-type="pre">เริ่มทำแบบทดสอบ</button>
      </div>
    `;
  }

  // แผงโพสต์เทสต์ (สอบหลังเรียน)
  if (isPassed) {
    postArea.innerHTML = `
      <div class="alert alert-success border-success bg-dark-card p-4 rounded-3 text-center animate__animated animate__pulse">
        <i class="bi bi-patch-check-fill text-success" style="font-size: 3rem;"></i>
        <h5 class="text-white mt-2">สอบผ่านหลังเรียนแล้ว!</h5>
        <h3 class="text-neon-yellow fw-bold my-3">${postScore} / 5 คะแนน</h3>
        <p class="small text-secondary mb-0">เหรียญรางวัลประจำหน่วยความแข็งแกร่งนี้ได้รับการปลดล็อกแล้ว!</p>
      </div>
    `;
  } else if (postScore !== undefined) {
    postArea.innerHTML = `
      <div class="alert alert-danger border-danger bg-dark-card p-4 rounded-3 text-center">
        <i class="bi bi-exclamation-octagon-fill text-danger" style="font-size: 3rem;"></i>
        <h5 class="text-white mt-2">คะแนนไม่ผ่านเกณฑ์ (ได้ ${postScore} / 5 คะแนน)</h5>
        <p class="small text-secondary mb-3">เกณฑ์การสอบผ่านคือต้องได้คะแนน 80% ขึ้นไป (4 ข้อขึ้นไป) คุณสามารถเริ่มทำใหม่ได้</p>
        <button class="btn btn-neon-cyan btn-start-test" data-unit="${unit.id}" data-type="post">เริ่มทดสอบใหม่อีกครั้ง</button>
      </div>
    `;
  } else {
    postArea.innerHTML = `
      <div class="p-4 bg-dark-card rounded-3 border border-secondary text-center">
        <i class="bi bi-file-earmark-lock-fill text-neon-yellow" style="font-size: 3rem;"></i>
        <h5 class="text-white mt-2">ทำแบบทดสอบหลังเรียน</h5>
        <p class="small text-secondary mb-3">เกณฑ์การผ่าน 80% (4 ข้อขึ้นไป) เพื่อปลดล็อกบทถัดไปและรับเหรียญรางวัล</p>
        <button class="btn btn-neon-yellow btn-start-test" data-unit="${unit.id}" data-type="post">เริ่มทำแบบทดสอบ</button>
      </div>
    `;
  }

  // ผูกการทำงานปุ่มเริ่มสอบ
  document.querySelectorAll(".btn-start-test").forEach(btn => {
    btn.addEventListener("click", () => {
      const uId = parseInt(btn.dataset.unit);
      const testType = btn.dataset.type;
      startQuizSession(uId, testType);
    });
  });
}

function startQuizSession(unitId, testType) {
  const unit = courseData.units[unitId - 1];
  if (!unit) return;

  activeQuizState = {
    unitId: unitId,
    type: testType,
    currentQIdx: 0,
    userAnswers: [],
    questions: [...unit.quizzes] // โคลนข้อสอบ
  };

  // แสดงโมดอลแบบทดสอบ
  const quizModal = document.createElement("div");
  quizModal.id = "quiz-modal-wrapper";
  quizModal.className = "position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center z-3 animate__animated animate__fadeIn";
  quizModal.style.backgroundColor = "rgba(11, 15, 25, 0.95)";
  
  quizModal.innerHTML = `
    <div class="container" style="max-width: 600px;">
      <div class="card bg-dark-card border border-neon-cyan p-4 rounded-4 shadow-lg" id="quiz-question-card">
        <!-- รายละเอียดข้อคำถามจะถูกวาดที่นี่ -->
      </div>
    </div>
  `;

  document.body.appendChild(quizModal);
  renderActiveQuestion();
}

function renderActiveQuestion() {
  const card = document.getElementById("quiz-question-card");
  if (!card) return;

  const currentIdx = activeQuizState.currentQIdx;
  const q = activeQuizState.questions[currentIdx];
  const isLast = currentIdx === activeQuizState.questions.length - 1;

  card.innerHTML = `
    <div class="d-flex justify-content-between align-items-center border-bottom border-secondary pb-3 mb-3">
      <h5 class="text-neon-cyan mb-0">แบบทดสอบ${activeQuizState.type === 'pre' ? 'ก่อนเรียน' : 'หลังเรียน'} หน่วยที่ ${activeQuizState.unitId}</h5>
      <span class="badge bg-secondary">ข้อ ${currentIdx + 1} / ${activeQuizState.questions.length}</span>
    </div>
    
    <div class="progress bg-dark mb-4" style="height: 6px;">
      <div class="progress-bar bg-neon-cyan" role="progressbar" style="width: ${((currentIdx) / activeQuizState.questions.length) * 100}%"></div>
    </div>

    <h4 class="text-white mb-4 fs-5 lh-base">${q.question}</h4>
    
    <div class="d-grid gap-2" id="quiz-options-list">
      ${q.options.map((opt, idx) => `
        <div class="quiz-option text-light" data-idx="${idx}">
          <span class="badge bg-secondary bg-opacity-50 me-2">${idx + 1}</span> ${opt}
        </div>
      `).join("")}
    </div>
  `;

  // ผูกตัวเลือกคลิก
  const options = card.querySelectorAll(".quiz-option");
  options.forEach(opt => {
    opt.addEventListener("click", () => {
      options.forEach(o => o.classList.remove("border-neon-cyan", "bg-secondary", "bg-opacity-25"));
      opt.classList.add("border-neon-cyan", "bg-secondary", "bg-opacity-25");
      
      activeQuizState.userAnswers[currentIdx] = parseInt(opt.dataset.idx);
      
      // ถัดไปโดยอัตโนมัติหรือทำต่อ
      setTimeout(() => {
        if (!isLast) {
          activeQuizState.currentQIdx++;
          renderActiveQuestion();
        } else {
          evaluateQuizSession();
        }
      }, 300);
    });
  });
}

function evaluateQuizSession() {
  const card = document.getElementById("quiz-question-card");
  if (!card) return;

  let correctCount = 0;
  const unit = courseData.units[activeQuizState.unitId - 1];
  
  activeQuizState.questions.forEach((q, idx) => {
    if (activeQuizState.userAnswers[idx] === q.answer) {
      correctCount++;
    }
  });

  const passed = correctCount >= 4; // เกณฑ์ 80% (4 เต็ม 5)
  const isPost = activeQuizState.type === "post";

  // บันทึกคะแนน
  if (activeQuizState.type === "pre") {
    userState.pretestScores[activeQuizState.unitId] = correctCount;
    awardXP(50); // สอบก่อนเรียนได้ 50 XP เป็นต้นทุน
  } else {
    userState.posttestScores[activeQuizState.unitId] = correctCount;
    if (passed) {
      if (!userState.unitsPassed.includes(activeQuizState.unitId)) {
        userState.unitsPassed.push(activeQuizState.unitId);
        awardXP(200); // สอบผ่านหลังเรียนได้ 200 XP
      }
    }
  }

  saveUserState();

  // วาดผลสัมฤทธิ์
  let resultHTML = "";
  if (isPost) {
    if (passed) {
      resultHTML = `
        <i class="bi bi-patch-check-fill text-success animate__animated animate__bounceIn" style="font-size: 5rem;"></i>
        <h2 class="text-neon-cyan mt-3 fw-bold">สอบผ่านหลังเรียนแล้ว!</h2>
        <h1 class="text-neon-yellow fw-bold font-monospace my-3">${correctCount} / 5 คะแนน</h1>
        <p class="text-light">เก่งมาก! คุณทำคะแนนผ่านเกณฑ์ 80% ปลดล็อกระดับถัดไปเรียบร้อย</p>
        <div class="mt-3 p-2 bg-success bg-opacity-10 border border-success rounded d-inline-block text-success">
          <i class="bi bi-award me-1"></i>ได้รับเหรียญรางวัลบทเรียนที่ ${activeQuizState.unitId} และได้รับ +200 XP!
        </div>
      `;
    } else {
      resultHTML = `
        <i class="bi bi-exclamation-octagon-fill text-danger animate__animated animate__shakeX" style="font-size: 5rem;"></i>
        <h2 class="text-neon-magenta mt-3 fw-bold">สอบไม่ผ่านเกณฑ์</h2>
        <h1 class="text-danger fw-bold font-monospace my-3">${correctCount} / 5 คะแนน</h1>
        <p class="text-light">ยังไม่ผ่านเกณฑ์ขั้นต่ำ 4 ข้อ (80%) ลองย้อนอ่านเนื้อหาและเล่นเกมทบทวนดูอีกครั้งนะ</p>
      `;
    }
  } else {
    // พรีเทสต์
    resultHTML = `
      <i class="bi bi-file-earmark-check-fill text-neon-cyan animate__animated animate__fadeInUp" style="font-size: 5rem;"></i>
      <h2 class="text-neon-cyan mt-3 fw-bold">ผลทดสอบก่อนเรียน</h2>
      <h1 class="text-neon-cyan fw-bold font-monospace my-3">${correctCount} / 5 คะแนน</h1>
      <p class="text-light">บันทึกข้อมูลคะแนนพื้นฐานแล้ว เริ่มศึกษาเนื้อหาและเล่นกิจกรรมต่อได้เลย!</p>
      <div class="mt-3 p-2 bg-success bg-opacity-10 border border-success rounded d-inline-block text-success">
        ได้รับ XP จากการวัดระดับความรู้เดิม +50 XP
      </div>
    `;
  }

  card.innerHTML = `
    <div class="text-center py-4">
      ${resultHTML}
      <div class="mt-4">
        <button class="btn btn-neon-cyan px-5" id="btn-close-quiz-modal">ปิดหน้าต่างการทดสอบ</button>
      </div>
    </div>
  `;

  document.getElementById("btn-close-quiz-modal").addEventListener("click", () => {
    document.getElementById("quiz-modal-wrapper").remove();
    // โหลดหน้าจอรายละเอียดหน่วยใหม่เพื่ออัปเดตแผงสอบ
    loadUnitContent(activeQuizState.unitId);
  });
}

// ----------------------------------------------------
// แผงแสดงรายการเกมในหมวด Game Center
// ----------------------------------------------------
function renderGameList() {
  const container = document.getElementById("active-game-container");
  if (!container) return;

  container.innerHTML = `
    <div class="row g-4">
      ${courseData.units.map(unit => {
        const isUnlocked = unit.id === 1 || userState.unitsPassed.includes(unit.id - 1);
        return `
          <div class="col-md-6 col-lg-4">
            <div class="card bg-dark-card text-light border-0 h-100 p-3 rounded-4 position-relative overflow-hidden">
              <div class="card-body d-flex flex-column justify-content-between">
                <div>
                  <span class="badge bg-secondary mb-2">เกมที่ ${unit.id}</span>
                  <h5 class="text-white mt-1">${unit.title.split(":")[1].trim()}</h5>
                  <p class="small text-secondary mt-2">ประลองความรู้วิชาพละในด่านทดสอบความแม่นยำ</p>
                </div>
                
                <div class="mt-4">
                  ${isUnlocked ? `
                    <button class="btn btn-sm btn-neon-yellow w-100 btn-run-game" data-id="${unit.id}">
                      <i class="bi bi-play-fill me-1"></i>เข้าเล่นเกมฝึกฝน
                    </button>
                  ` : `
                    <button class="btn btn-sm btn-outline-secondary w-100 disabled">
                      <i class="bi bi-lock-fill me-1"></i>ยังไม่ปลดล็อกยูนิต
                    </button>
                  `}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;

  container.querySelectorAll(".btn-run-game").forEach(btn => {
    btn.addEventListener("click", () => {
      const uId = parseInt(btn.dataset.id);
      renderGame(uId, "active-game-container");
    });
  });
}

// Helper แสดงโค้ด SVG badge ของแต่ละหน่วยการเรียนรู้
function getBadgeSVG(id, color) {
  const shapes = {
    1: `<rect x="3" y="3" width="10" height="10" rx="2" fill="none" stroke="${color}" stroke-width="2"/><path d="M5 5h6v1H5zm0 2h6v1H5zm0 2h4v1H5z" fill="${color}"/>`,
    2: `<circle cx="8" cy="8" r="5" fill="none" stroke="${color}" stroke-width="2"/><path d="M8 5v6M5 8h6" stroke="${color}" stroke-width="2"/>`,
    3: `<polygon points="8,3 13,7 11,12 5,12 3,7" fill="none" stroke="${color}" stroke-width="2"/><circle cx="8" cy="8.5" r="1.5" fill="${color}"/>`,
    4: `<path d="M8 2.5L3 5v4.5c0 3 2.5 5 5 5s5-2 5-5V5L8 2.5z" fill="none" stroke="${color}" stroke-width="2"/><path d="M8 5v6M5 8h6" stroke="${color}" stroke-width="2"/>`,
    5: `<path d="M8 2.5l1.5 3 3.5.5-2.5 2.5.5 3.5-3-2-3 2 .5-3.5-2.5-2.5 3.5-.5z" fill="none" stroke="${color}" stroke-width="2"/>`,
    6: `<path d="M2.5 5h11l-2 7h-7l-2-7z" fill="none" stroke="${color}" stroke-width="2"/><circle cx="8" cy="8" r="2" fill="${color}"/><path d="M4.5 2.5h7" stroke="${color}" stroke-width="1.5"/>`
  };

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 16 16" fill="currentColor">
      ${shapes[id] || ''}
    </svg>
  `;
}

// ----------------------------------------------------
// ส่วนโหลดหน้าและผูก Event ของแอปเริ่มต้น
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  // ล้างแคชทดลองหรือตั้งความสัมพันธ์
  initUserState();

  // ผูกปุ่มเปลี่ยนหน้าเว็บของเมนูนำทางหลัก
  document.querySelectorAll(".nav-link-custom").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      switchPage(page);
    });
  });

  // ผูกปุ่มรูปแดชบอร์ด
  document.querySelectorAll(".btn-go-dashboard").forEach(btn => {
    btn.addEventListener("click", () => switchPage("dashboard"));
  });

  // เริ่มต้นสับเปลี่ยนไปหน้า Dashboard
  switchPage("dashboard");
});
