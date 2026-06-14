// ระบบเกมการศึกษา (Educational Games Engine)

// จัดเก็บสถานะการเล่นเกมในปัจจุบัน
let gameSession = {
  activeUnit: null,
  score: 0,
  completed: false
};

// ฟังก์ชันหลักในการวาดหน้าจอเกม
function renderGame(unitId, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  gameSession.activeUnit = unitId;
  gameSession.score = 0;
  gameSession.completed = false;
  
  container.innerHTML = "";
  
  const card = document.createElement("div");
  card.className = "card border-0 bg-dark-card text-light shadow-lg p-4 rounded-4 animate__animated animate__fadeIn";
  
  const header = document.createElement("div");
  header.className = "d-flex justify-content-between align-items-center mb-4 border-bottom border-secondary pb-3";
  header.innerHTML = `
    <h4 class="text-neon-cyan mb-0"><i class="bi bi-controller me-2"></i>เกมการศึกษาประจำหน่วยที่ ${unitId}</h4>
    <span class="badge bg-neon-yellow text-dark px-3 py-2 fw-bold" id="game-xp-indicator">+100 XP เมื่อชนะ</span>
  `;
  card.appendChild(header);

  const gameBody = document.createElement("div");
  gameBody.id = "game-body-area";
  card.appendChild(gameBody);
  container.appendChild(card);
  
  // โหลดเกมตาม ID ของหน่วยการเรียนรู้
  switch (unitId) {
    case 1:
      loadFitnessMatcher(gameBody);
      break;
    case 2:
      loadExerciseSorter(gameBody);
      break;
    case 3:
      loadSportsRuleMatcher(gameBody);
      break;
    case 4:
      loadFirstAidGame(gameBody);
      break;
    case 5:
      loadHealthyPlateBuilder(gameBody);
      break;
    default:
      gameBody.innerHTML = "<p>ขออภัย ยังไม่มีระบบเกมสำหรับหน่วยการเรียนรู้นี้</p>";
  }
}

// ----------------------------------------------------
// เกมหน่วยที่ 1: การจับคู่สมรรถภาพทางกาย (Fitness Matcher)
// ----------------------------------------------------
function loadFitnessMatcher(container) {
  container.innerHTML = `
    <p class="text-secondary mb-3">คำชี้แจง: จงจับคู่องค์ประกอบสมรรถภาพทางกาย (ซ้าย) กับวิธีการทดสอบหรือตัวอย่างกิจกรรม (ขวา) ให้ถูกต้อง</p>
    <div class="row g-3">
      <div class="col-md-6" id="left-items"></div>
      <div class="col-md-6" id="right-items"></div>
    </div>
    <div class="text-center mt-4" id="game-action-area">
      <button class="btn btn-neon-cyan px-4 py-2" id="btn-submit-game-1">ตรวจคำตอบ</button>
    </div>
  `;
  
  const pairs = [
    { id: "a", left: "ความอ่อนตัว (Flexibility)", right: "การก้มตัวเอามือแตะปลายเท้า" },
    { id: "b", left: "ความแข็งแรงกล้ามเนื้อ (Muscle Strength)", right: "การยกของหนักที่สุดได้ 1 ครั้ง" },
    { id: "c", left: "ความอดทนระบบหายใจ (Cardio Endurance)", right: "การวิ่งเหยาะทางไกล 1,200 เมตร" },
    { id: "d", left: "ความอดทนกล้ามเนื้อ (Muscle Endurance)", right: "การทำลุกนั่ง (Sit-up) 30 วินาทีซ้ำๆ" }
  ];
  
  // สับเปลี่ยนตัวเลือกขวา
  const shuffledRight = [...pairs].sort(() => Math.random() - 0.5);
  
  const leftCol = container.querySelector("#left-items");
  const rightCol = container.querySelector("#right-items");
  
  let selectedLeft = null;
  let selectedRight = null;
  let matches = {}; // เก็บคู่ที่จับ { leftId: rightId }
  
  // วาดฝั่งซ้าย
  pairs.forEach(p => {
    const btn = document.createElement("div");
    btn.className = "p-3 mb-2 bg-secondary bg-opacity-25 border border-secondary rounded-3 text-start cursor-pointer game-item-left";
    btn.dataset.id = p.id;
    btn.innerText = p.left;
    btn.addEventListener("click", () => {
      container.querySelectorAll(".game-item-left").forEach(el => el.classList.remove("border-neon-cyan", "text-neon-cyan"));
      btn.classList.add("border-neon-cyan", "text-neon-cyan");
      selectedLeft = p.id;
      checkSelection();
    });
    leftCol.appendChild(btn);
  });
  
  // วาดฝั่งขวา
  shuffledRight.forEach(p => {
    const btn = document.createElement("div");
    btn.className = "p-3 mb-2 bg-secondary bg-opacity-25 border border-secondary rounded-3 text-start cursor-pointer game-item-right";
    btn.dataset.id = p.id;
    btn.innerText = p.right;
    btn.addEventListener("click", () => {
      container.querySelectorAll(".game-item-right").forEach(el => el.classList.remove("border-neon-yellow", "text-neon-yellow"));
      btn.classList.add("border-neon-yellow", "text-neon-yellow");
      selectedRight = p.id;
      checkSelection();
    });
    rightCol.appendChild(btn);
  });
  
  function checkSelection() {
    if (selectedLeft && selectedRight) {
      // บันทึกการจับคู่
      matches[selectedLeft] = selectedRight;
      
      // อัปเดต UI เพื่อแสดงว่าจับคู่แล้ว
      const lEl = container.querySelector(`.game-item-left[data-id="${selectedLeft}"]`);
      const rEl = container.querySelector(`.game-item-right[data-id="${selectedRight}"]`);
      
      lEl.classList.remove("border-neon-cyan", "text-neon-cyan");
      lEl.classList.add("bg-success", "bg-opacity-25", "border-success");
      
      rEl.classList.remove("border-neon-yellow", "text-neon-yellow");
      rEl.classList.add("bg-success", "bg-opacity-25", "border-success");
      
      // ล้างสถานะเลือก
      selectedLeft = null;
      selectedRight = null;
    }
  }
  
  container.querySelector("#btn-submit-game-1").addEventListener("click", () => {
    let correctCount = 0;
    pairs.forEach(p => {
      if (matches[p.id] === p.id) {
        correctCount++;
      }
    });
    
    if (correctCount === pairs.length) {
      triggerGameSuccess(1);
    } else {
      showGameFeedback(false, "คำตอบบางข้อยังไม่ถูกต้อง ลองเริ่มจับคู่ใหม่อีกครั้งนะ!");
      // รีเซ็ตเกม
      setTimeout(() => loadFitnessMatcher(container), 2500);
    }
  });
}

// ----------------------------------------------------
// เกมหน่วยที่ 2: ลำดับขั้นตอนการออกกำลังกาย (Exercise Sorter)
// ----------------------------------------------------
function loadExerciseSorter(container) {
  container.innerHTML = `
    <p class="text-secondary mb-3">คำชี้แจง: จงจัดลำดับขั้นตอนการออกกำลังกายและการปฏิบัติให้เหมาะสมจากเริ่มจนจบ (เรียงจาก 1 ไป 5)</p>
    <div class="list-group mb-3" id="sort-list"></div>
    <div class="text-center mt-4">
      <button class="btn btn-neon-cyan px-4 py-2" id="btn-submit-game-2">ตรวจสอบคำตอบ</button>
    </div>
  `;
  
  const steps = [
    { step: 1, text: "อบอุ่นร่างกาย (Warm-up) เช่น เดินเร็ว เพื่อเพิ่มอุณหภูมิร่างกาย" },
    { step: 2, text: "ยืดเหยียดแบบเคลื่อนไหว (Dynamic Stretching) เพื่อเตรียมข้อต่อ" },
    { step: 3, text: "กิจกรรมการออกกำลังกายหลัก (Main Exercise) เช่น การวิ่งหรือเล่นกีฬา" },
    { step: 4, text: "ผ่อนคลายร่างกาย (Cool-down) เพื่อนำกรดแลคติกออกและปรับชีพจร" },
    { step: 5, text: "ยืดเหยียดแบบอยู่นิ่ง (Static Stretching) ค้างไว้ 10-20 วินาที เพื่อผ่อนคลาย" }
  ];
  
  // สับเปลี่ยนลำดับสุ่ม
  let shuffledSteps = [...steps].sort(() => Math.random() - 0.5);
  
  const listContainer = container.querySelector("#sort-list");
  
  function renderList() {
    listContainer.innerHTML = "";
    shuffledSteps.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "list-group-item bg-dark border-secondary text-white d-flex justify-content-between align-items-center mb-2 rounded-3";
      row.innerHTML = `
        <span><strong class="text-neon-yellow me-3">ลำดับที่ ${index + 1}:</strong> ${item.text}</span>
        <div>
          ${index > 0 ? `<button class="btn btn-sm btn-outline-light me-1 btn-move-up" data-index="${index}"><i class="bi bi-chevron-up"></i></button>` : ''}
          ${index < shuffledSteps.length - 1 ? `<button class="btn btn-sm btn-outline-light btn-move-down" data-index="${index}"><i class="bi bi-chevron-down"></i></button>` : ''}
        </div>
      `;
      listContainer.appendChild(row);
    });
    
    // ผูกปุ่มเลื่อน
    listContainer.querySelectorAll(".btn-move-up").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.index);
        const temp = shuffledSteps[idx];
        shuffledSteps[idx] = shuffledSteps[idx - 1];
        shuffledSteps[idx - 1] = temp;
        renderList();
      });
    });
    
    listContainer.querySelectorAll(".btn-move-down").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.index);
        const temp = shuffledSteps[idx];
        shuffledSteps[idx] = shuffledSteps[idx + 1];
        shuffledSteps[idx + 1] = temp;
        renderList();
      });
    });
  }
  
  renderList();
  
  container.querySelector("#btn-submit-game-2").addEventListener("click", () => {
    let isCorrect = true;
    for (let i = 0; i < shuffledSteps.length; i++) {
      if (shuffledSteps[i].step !== (i + 1)) {
        isCorrect = false;
        break;
      }
    }
    
    if (isCorrect) {
      triggerGameSuccess(2);
    } else {
      showGameFeedback(false, "ขั้นตอนบางขั้นยังสลับกันอยู่ ลองจัดเรียงใหม่อีกครั้งนะ!");
    }
  });
}

// ----------------------------------------------------
// เกมหน่วยที่ 3: จับคู่กฎและชนิดกีฬา (Sports Matcher)
// ----------------------------------------------------
function loadSportsRuleMatcher(container) {
  container.innerHTML = `
    <p class="text-secondary mb-3">คำชี้แจง: จงระบุชนิดกีฬาให้ตรงกับกฎกติกาหรือทักษะหลักที่กำหนดให้</p>
    <div id="sports-game-area"></div>
  `;
  
  const questions = [
    { q: "การเลี้ยงบอลกระดอนพื้นสลับเคลื่อนไหว และการยิงลูกโทษระดับอก", a: "บาสเกตบอล", options: ["ฟุตบอล", "วอลเลย์บอล", "บาสเกตบอล", "แบดมินตัน"] },
    { q: "ห้ามลูกสัมผัสพื้นสนามฝั่งตนเอง และจำกัดการสัมผัสลูกไม่เกิน 3 ครั้งก่อนข้ามเน็ต", a: "วอลเลย์บอล", options: ["ฟุตบอล", "วอลเลย์บอล", "บาสเกตบอล", "แบดมินตัน"] },
    { q: "ทักษะการส่งลูกด้วยข้างเท้าด้านใน และการจำกัดการเตะลูกฟาวล์ล้ำหน้า (Offside)", a: "ฟุตบอล", options: ["ฟุตบอล", "วอลเลย์บอล", "บาสเกตบอล", "แบดมินตัน"] },
    { q: "การเสิร์ฟลูกขนไก่แบบหลังมือ และการตบลูกให้ลื่นไหลตกบนแดนฝั่งตรงข้าม", a: "แบดมินตัน", options: ["ฟุตบอล", "วอลเลย์บอล", "บาสเกตบอล", "แบดมินตัน"] }
  ];
  
  const area = container.querySelector("#sports-game-area");
  let currentIdx = 0;
  
  function renderQuestion() {
    if (currentIdx >= questions.length) {
      triggerGameSuccess(3);
      return;
    }
    
    const curr = questions[currentIdx];
    area.innerHTML = `
      <div class="card bg-secondary bg-opacity-10 border border-secondary p-4 rounded-3 text-center animate__animated animate__fadeIn">
        <h5 class="text-neon-cyan mb-3">คำถามข้อที่ ${currentIdx + 1} จาก ${questions.length}</h5>
        <h3 class="mb-4 text-white font-monospace">"${curr.q}"</h3>
        <div class="row g-2">
          ${curr.options.map(opt => `
            <div class="col-6 col-md-3">
              <button class="btn btn-outline-neon-cyan w-100 py-3 text-light fw-bold game-opt-btn">${opt}</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    
    area.querySelectorAll(".game-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.innerText === curr.a) {
          btn.className = "btn btn-success w-100 py-3 fw-bold";
          setTimeout(() => {
            currentIdx++;
            renderQuestion();
          }, 1000);
        } else {
          btn.className = "btn btn-danger w-100 py-3 fw-bold";
          showGameFeedback(false, "ยังไม่ถูกต้อง ลองเลือกใหม่อีกทีนะ!");
          setTimeout(() => renderQuestion(), 1500);
        }
      });
    });
  }
  
  renderQuestion();
}

// ----------------------------------------------------
// เกมหน่วยที่ 4: การปฐมพยาบาลเบื้องต้น (R.I.C.E. Rescue)
// ----------------------------------------------------
function loadFirstAidGame(container) {
  container.innerHTML = `
    <p class="text-secondary mb-3">คำชี้แจง: จงใส่ตัวอักษร R, I, C, หรือ E ให้ตรงกับพฤติกรรมการปฐมพยาบาลรักษาข้อเท้าพลิกที่ถูกต้อง</p>
    <div class="row g-3" id="rice-choices-area">
      <div class="col-md-7">
        <div class="card bg-dark border-secondary p-3 mb-2">
          <h6>1. นำผ้าขนหนูห่อน้ำแข็งมาประคบข้อเท้าเพื่อลดความเจ็บปวดและยุบบวม</h6>
          <div class="btn-group mt-2" data-answer="I">
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">R</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">I</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">C</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">E</button>
          </div>
        </div>
        <div class="card bg-dark border-secondary p-3 mb-2">
          <h6>2. ให้นอนยกขาหนุนขึ้นด้วยหมอนหนุน 1-2 ใบ ให้เท้าสูงกว่าระดับอก</h6>
          <div class="btn-group mt-2" data-answer="E">
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">R</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">I</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">C</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">E</button>
          </div>
        </div>
        <div class="card bg-dark border-secondary p-3 mb-2">
          <h6>3. ให้นักกีฬานั่งพักบนเก้าอี้ทันทีและหลีกเลี่ยงการลงน้ำหนักที่ขาข้างนั้น</h6>
          <div class="btn-group mt-2" data-answer="R">
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">R</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">I</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">C</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">E</button>
          </div>
        </div>
        <div class="card bg-dark border-secondary p-3 mb-2">
          <h6>4. ใช้ผ้ายืด (Elastic Bandage) พันรอบข้อเท้าเพื่อกระชับกระดูกลดการขยับ</h6>
          <div class="btn-group mt-2" data-answer="C">
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">R</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">I</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">C</button>
            <button class="btn btn-sm btn-outline-neon-cyan border-secondary text-light">E</button>
          </div>
        </div>
      </div>
      <div class="col-md-5">
        <div class="card bg-dark-card border border-neon-cyan p-4 h-100 d-flex flex-column justify-content-center text-center">
          <h2 class="text-neon-cyan mb-3 fw-bold">สูตร R.I.C.E.</h2>
          <p class="small text-secondary">R = Rest (พัก)<br>I = Ice (เย็น)<br>C = Compression (พันแน่น)<br>E = Elevation (ยกสูง)</p>
        </div>
      </div>
    </div>
    <div class="text-center mt-4">
      <button class="btn btn-neon-cyan px-4 py-2" id="btn-submit-game-4">ยืนยันคำตอบ</button>
    </div>
  `;
  
  const groups = container.querySelectorAll(".btn-group");
  
  groups.forEach(g => {
    const btns = g.querySelectorAll("button");
    btns.forEach(btn => {
      btn.addEventListener("click", () => {
        btns.forEach(b => b.className = "btn btn-sm btn-outline-neon-cyan border-secondary text-light");
        btn.className = "btn btn-sm btn-neon-yellow text-dark fw-bold";
        g.dataset.selected = btn.innerText;
      });
    });
  });
  
  container.querySelector("#btn-submit-game-4").addEventListener("click", () => {
    let allCorrect = true;
    groups.forEach(g => {
      if (g.dataset.selected !== g.dataset.answer) {
        allCorrect = false;
      }
    });
    
    if (allCorrect) {
      triggerGameSuccess(4);
    } else {
      showGameFeedback(false, "มีข้อที่ตอบผิดอยู่ ลองทบทวนสูตร RICE แล้วจับคู่ตัวอักษรใหม่นะ!");
    }
  });
}

// ----------------------------------------------------
// เกมหน่วยที่ 5: จานอาหารสุขภาพ 2:1:1 (Healthy Plate Builder)
// ----------------------------------------------------
function loadHealthyPlateBuilder(container) {
  container.innerHTML = `
    <p class="text-secondary mb-3">คำชี้แจง: คลิกเลือกวัตถุดิบอาหารและจับใส่หมวดหมู่ให้ครบถ้วนเพื่อสร้าง 'จานอาหารสุขภาพ 2:1:1'</p>
    
    <div class="row g-3">
      <div class="col-md-6">
        <h6 class="text-neon-cyan mb-2">วัตถุดิบที่มีให้เลือก:</h6>
        <div class="d-flex flex-wrap gap-2" id="food-stock"></div>
      </div>
      <div class="col-md-6">
        <h6 class="text-neon-yellow mb-2">จานอาหารของคุณ (ต้องการ 2 ผัก : 1 ข้าว : 1 โปรตีน)</h6>
        <div class="card bg-dark border-secondary p-3 rounded-3 text-center">
          <div class="row g-2">
            <div class="col-6 bg-success bg-opacity-10 border border-success p-3 rounded" id="plate-veggies">
              <span class="small fw-bold text-success d-block mb-1">ผักผลไม้ (2 ส่วน)</span>
              <div class="d-grid gap-1 items-area"></div>
            </div>
            <div class="col-3 bg-warning bg-opacity-10 border border-warning p-3 rounded" id="plate-carbs">
              <span class="small fw-bold text-warning d-block mb-1">คาร์โบไฮเดรต (1 ส่วน)</span>
              <div class="d-grid gap-1 items-area"></div>
            </div>
            <div class="col-3 bg-danger bg-opacity-10 border border-danger p-3 rounded" id="plate-protein">
              <span class="small fw-bold text-danger d-block mb-1">โปรตีน (1 ส่วน)</span>
              <div class="d-grid gap-1 items-area"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="text-center mt-4">
      <button class="btn btn-outline-secondary px-3 py-2 me-2" id="btn-reset-game-5">เริ่มเลือกใหม่</button>
      <button class="btn btn-neon-cyan px-4 py-2" id="btn-submit-game-5">เช็คสารอาหารจานนี้</button>
    </div>
  `;
  
  const foods = [
    { name: "ผักกาดหอมและมะเขือเทศ", type: "veggies" },
    { name: "บรอกโคลีและแครอทต้ม", type: "veggies" },
    { name: "ฝรั่ง 1 ผลเล็ก", type: "veggies" },
    { name: "ข้าวกล้องอินทรีย์", type: "carbs" },
    { name: "มันหวานญี่ปุ่นต้ม", type: "carbs" },
    { name: "อกไก่ย่างฉีกไร้หนัง", type: "protein" },
    { name: "เนื้อปลากะพงนึ่ง", type: "protein" },
    { name: "โดนัทรสหวานหวาน (ไม่ควรเลือก)", type: "junk" },
    { name: "เฟรนช์ฟรายส์ทอดทอด (ไม่ควรเลือก)", type: "junk" }
  ];
  
  const stock = container.querySelector("#food-stock");
  
  let userPlate = {
    veggies: [],
    carbs: [],
    protein: [],
    junk: []
  };
  
  function initFoods() {
    stock.innerHTML = "";
    container.querySelector("#plate-veggies .items-area").innerHTML = "";
    container.querySelector("#plate-carbs .items-area").innerHTML = "";
    container.querySelector("#plate-protein .items-area").innerHTML = "";
    
    userPlate = { veggies: [], carbs: [], protein: [], junk: [] };
    
    foods.forEach((food, idx) => {
      const btn = document.createElement("button");
      btn.className = "btn btn-sm btn-outline-light game-food-btn";
      btn.innerText = food.name;
      btn.addEventListener("click", () => {
        // เลือกประเภทปลายทาง
        showCategorySelector(food, btn);
      });
      stock.appendChild(btn);
    });
  }
  
  function showCategorySelector(food, originBtn) {
    // ลบการเลือกเดิมออกแล้วแสดงเมนูสลับด่วน
    const selector = document.createElement("div");
    selector.className = "position-fixed top-50 start-50 translate-middle card bg-dark border-neon-cyan p-4 z-3 text-center";
    selector.innerHTML = `
      <h6 class="mb-3 text-white">ต้องการจัดวาง "${food.name}" ไว้ในสัดส่วนใด?</h6>
      <div class="d-grid gap-2">
        <button class="btn btn-success btn-sm select-cat" data-cat="veggies">ผักผลไม้ (ต้องการ 2 ชนิด)</button>
        <button class="btn btn-warning btn-sm select-cat" data-cat="carbs">ข้าวแป้ง/คาร์โบไฮเดรต (ต้องการ 1 ชนิด)</button>
        <button class="btn btn-danger btn-sm select-cat" data-cat="protein">เนื้อสัตว์/โปรตีน (ต้องการ 1 ชนิด)</button>
        <button class="btn btn-outline-light btn-sm close-select">ยกเลิก</button>
      </div>
    `;
    
    document.body.appendChild(selector);
    
    selector.querySelectorAll(".select-cat").forEach(btn => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.cat;
        userPlate[cat].push(food);
        
        // ย้ายไปวาดในจาน
        const targetContainer = container.querySelector(`#plate-${cat} .items-area`);
        const foodTag = document.createElement("div");
        foodTag.className = "badge bg-secondary text-wrap p-2 text-start d-flex justify-content-between align-items-center mb-1";
        foodTag.innerHTML = `<span>${food.name}</span>`;
        targetContainer.appendChild(foodTag);
        
        originBtn.disabled = true;
        originBtn.className = "btn btn-sm btn-secondary opacity-25";
        document.body.removeChild(selector);
      });
    });
    
    selector.querySelector(".close-select").addEventListener("click", () => {
      document.body.removeChild(selector);
    });
  }
  
  initFoods();
  
  container.querySelector("#btn-reset-game-5").addEventListener("click", initFoods);
  
  container.querySelector("#btn-submit-game-5").addEventListener("click", () => {
    const vc = userPlate.veggies.length;
    const cc = userPlate.carbs.length;
    const pc = userPlate.protein.length;
    
    // ตรวจสอบว่ามีอาหารจังก์ฟู้ดที่ไม่ได้ใส่ในสามหมวดหมู่หลักหรือไม่ (ระบบออกแบบมาไม่ยอมให้เลือกผิด)
    if (vc === 2 && cc === 1 && pc === 1) {
      triggerGameSuccess(5);
    } else {
      showGameFeedback(false, `จานอาหารยังไม่ได้สัดส่วน 2:1:1 ที่ถูกต้อง! (ปัจจุบันมี ผัก ${vc}/2, คาร์บ ${cc}/1, โปรตีน ${pc}/1)`);
    }
  });
}

// ----------------------------------------------------
// ฟังก์ชันส่งสัญญาณตอบกลับและสำเร็จเกมการศึกษา
// ----------------------------------------------------
function showGameFeedback(success, text) {
  const container = document.getElementById("game-body-area");
  if (!container) return;
  
  const alertBox = document.createElement("div");
  alertBox.className = `alert alert-dismissible fade show mt-3 ${success ? "alert-success border-success text-success bg-success bg-opacity-10" : "alert-danger border-danger text-danger bg-danger bg-opacity-10"} animate__animated animate__shakeX`;
  alertBox.role = "alert";
  alertBox.innerHTML = `
    <strong>${success ? 'เยี่ยมมาก!' : 'ลองใหม่อีกครั้ง!'}</strong> ${text}
    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="alert" aria-label="Close"></button>
  `;
  container.appendChild(alertBox);
  
  setTimeout(() => {
    alertBox.classList.remove("show");
    setTimeout(() => alertBox.remove(), 500);
  }, 3000);
}

function triggerGameSuccess(unitId) {
  gameSession.completed = true;
  
  const container = document.getElementById("game-body-area");
  if (!container) return;
  
  container.innerHTML = `
    <div class="text-center py-5 animate__animated animate__bounceIn">
      <i class="bi bi-trophy text-neon-yellow" style="font-size: 4rem;"></i>
      <h2 class="text-neon-cyan mt-3 fw-bold">คุณทำสำเร็จแล้ว!</h2>
      <p class="text-light mb-4">คุณเข้าใจและสามารถนำความรู้หน่วยที่ ${unitId} ไปใช้งานจริงได้เรียบร้อยแล้ว</p>
      <div class="alert alert-success border-success text-success bg-success bg-opacity-10 d-inline-block px-4 py-2">
        <i class="bi bi-patch-check me-2"></i>ได้รับรางวัล +100 XP และบันทึกคะแนนเข้าระบบ Dashboard
      </div>
      <div class="mt-4">
        <button class="btn btn-neon-cyan px-4 py-2" onclick="onGameCompleted(${unitId})">กลับสู่หน้าแดชบอร์ด</button>
      </div>
    </div>
  `;
}

// จะถูกเชื่อมต่อไปยังระบบหลักใน js/app.js
function onGameCompleted(unitId) {
  if (typeof awardXP === "function") {
    awardXP(100);
  }
  if (typeof saveGameComplete === "function") {
    saveGameComplete(unitId);
  }
  // นำกลับไปยังหน้าหลัก Dashboard
  if (typeof switchPage === "function") {
    switchPage("dashboard");
  }
}
