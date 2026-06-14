// ระบบประมวลผลและออกเกียรติบัตรออนไลน์ (Certificate Generator)

function renderCertificateUI(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
    <div class="card border-0 bg-dark-card text-light shadow-lg p-4 rounded-4 animate__animated animate__fadeIn">
      <div class="text-center mb-4">
        <h3 class="text-neon-cyan fw-bold"><i class="bi bi-award me-2"></i>รับเกียรติบัตรหลักสูตรออนไลน์</h3>
        <p class="text-secondary small">เกียรติบัตรนี้จะถูกปลดล็อกเมื่อคุณผ่านแบบทดสอบหลังเรียนครบทั้ง 5 หน่วยการเรียนรู้แล้ว</p>
      </div>

      <div id="certificate-status-area">
        <!-- สถานะและตัวกรอกข้อมูลจะถูกโหลดที่นี่ -->
      </div>
    </div>
  `;

  checkCertificateEligibility();
}

function checkCertificateEligibility() {
  const statusArea = document.getElementById("certificate-status-area");
  if (!statusArea) return;

  const isEligible = checkAllUnitsCompleted();

  if (!isEligible) {
    statusArea.innerHTML = `
      <div class="text-center py-4">
        <div class="alert alert-warning border-warning text-warning bg-warning bg-opacity-10 d-inline-block px-4">
          <i class="bi bi-exclamation-triangle-fill me-2"></i><strong>ระบบยังไม่ปลดล็อก:</strong> คุณต้องทำคะแนนสอบหลังเรียนให้ผ่าน 80% ครบทั้ง 5 หน่วยเพื่อขอรับใบเกียรติบัตร
        </div>
        <div class="row g-3 justify-content-center mt-3">
          ${[1, 2, 3, 4, 5].map(id => {
            const status = getUnitStatus(id);
            const badgeIcon = getBadgeIconSVG(id, status.passed ? "neon-cyan" : "secondary");
            return `
              <div class="col-4 col-md-2 text-center opacity-${status.passed ? '100' : '40'}">
                <div class="mb-1">${badgeIcon}</div>
                <div class="small fw-bold">${status.passed ? 'สอบผ่าน' : 'ยังไม่ผ่าน'}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  } else {
    // ปลดล็อกเกียรติบัตรแล้ว - ให้กรอกชื่อ
    statusArea.innerHTML = `
      <div class="row justify-content-center">
        <div class="col-md-8">
          <div class="mb-3">
            <label for="student-name-input" class="form-label text-neon-yellow fw-bold">กรอกชื่อ - นามสกุลจริงของคุณ เพื่อพิมพ์เกียรติบัตร:</label>
            <div class="input-group">
              <input type="text" class="form-control bg-dark text-white border-secondary" id="student-name-input" placeholder="เด็กชายสมศักดิ์ รักพลศึกษา" maxlength="60">
              <button class="btn btn-neon-cyan fw-bold" id="btn-generate-cert-preview">สร้างเกียรติบัตร</button>
            </div>
          </div>
          
          <div id="cert-preview-container" class="d-none mt-4 text-center">
            <div class="ratio ratio-16x9 border border-secondary rounded overflow-hidden shadow mb-3">
              <canvas id="cert-canvas" width="1920" height="1080" style="max-width: 100%; height: auto;"></canvas>
            </div>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-success px-4" id="btn-download-cert"><i class="bi bi-download me-2"></i>ดาวน์โหลดเกียรติบัตร (PNG)</button>
              <button class="btn btn-outline-light px-4" id="btn-print-cert"><i class="bi bi-printer me-2"></i>พิมพ์เกียรติบัตร</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btn-generate-cert-preview").addEventListener("click", () => {
      const name = document.getElementById("student-name-input").value.trim();
      if (!name) {
        alert("กรุณากรอกชื่อ-นามสกุลก่อนสร้างเกียรติบัตร");
        return;
      }
      
      document.getElementById("cert-preview-container").classList.remove("d-none");
      drawCertificate(name);
    });
  }
}

// เช็คความก้าวหน้าจากตัวแปรสเตทรวม
function checkAllUnitsCompleted() {
  return userState.unitsPassed && userState.unitsPassed.length === 5;
}

function getUnitStatus(unitId) {
  const passed = userState.unitsPassed && userState.unitsPassed.includes(unitId);
  const score = userState.posttestScores && userState.posttestScores[unitId] !== undefined ? userState.posttestScores[unitId] : 0;
  return { passed, score };
}

// ฟังก์ชันวาดรูปเกียรติบัตรลงใน HTML5 Canvas
function drawCertificate(studentName) {
  const canvas = document.getElementById("cert-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const width = canvas.width;
  const height = canvas.height;

  // 1. วาดพื้นหลังหรูหรา (Elegant Ivory and Blue Gradient Frame)
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // วาดกรอบชั้นนอก (Outer Blue Frame)
  ctx.strokeStyle = "#1b2a4a";
  ctx.lineWidth = 30;
  ctx.strokeRect(35, 35, width - 70, height - 70);

  // วาดกรอบด้ายทองชั้นใน (Inner Gold Frame)
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 5;
  ctx.strokeRect(60, 60, width - 120, height - 120);

  // วาดลวดลายมุมกรอบรูปสี่เหลี่ยมด้านขนาน (Decorative corners)
  ctx.fillStyle = "#d4af37";
  const cornerSize = 40;
  // บนซ้าย
  ctx.fillRect(65, 65, cornerSize, cornerSize);
  // บนขวา
  ctx.fillRect(width - 65 - cornerSize, 65, cornerSize, cornerSize);
  // ล่างซ้าย
  ctx.fillRect(65, height - 65 - cornerSize, cornerSize, cornerSize);
  // ล่างขวา
  ctx.fillRect(width - 65 - cornerSize, height - 65 - cornerSize, cornerSize, cornerSize);

  // 2. โลโก้จำลองหรือรูปวงกลมทองคำตราสัญลักษณ์วิชาพละ (Center Shield Symbol)
  ctx.save();
  ctx.translate(width / 2, 200);
  // วาดเหรียญทองคำ
  const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 60);
  grad.addColorStop(0, "#fff5cc");
  grad.addColorStop(0.5, "#d4af37");
  grad.addColorStop(1, "#aa7c11");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  
  // วาดดาว 5 ดวงในตราสัญลักษณ์
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PE 6", 0, -5);
  ctx.font = "16px Arial";
  ctx.fillText("★★★★★", 0, 25);
  ctx.restore();

  // 3. หัวข้อข้อความของเกียรติบัตร (Texts)
  ctx.textAlign = "center";
  ctx.fillStyle = "#1b2a4a";

  // หัวข้อวิชา
  ctx.font = "bold 45px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("โรงเรียนวิทยาศาสตร์สุขภาพพลศึกษาออนไลน์", width / 2, 330);

  ctx.fillStyle = "#666666";
  ctx.font = "30px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("เกียรติบัตรฉบับนี้ให้ไว้เพื่อแสดงว่า", width / 2, 400);

  // ชื่อนักเรียน
  ctx.fillStyle = "#b8860b";
  ctx.font = "bold 65px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText(studentName, width / 2, 510);

  // คำอธิบายความสามารถ
  ctx.fillStyle = "#1b2a4a";
  ctx.font = "32px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("ได้เรียนรู้ผ่านระบบสื่อการสอนออนไลน์และประเมินผลสัมฤทธิ์ผ่านเกณฑ์ 80% ดีเยี่ยม", width / 2, 600);
  
  ctx.font = "bold 35px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("ในหลักสูตรวิชาสุขศึกษาและพลศึกษา (ระดับประถมศึกษาปีที่ 6)", width / 2, 660);

  ctx.fillStyle = "#666666";
  ctx.font = "26px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("ขออำนวยอวยพรให้มีความมั่นคงแข็งแรงและนำความรู้ไปใช้ดูแลสุขภาพตนเองสืบไป", width / 2, 720);

  // วันที่
  const today = new Date();
  const dateStr = `ให้ไว้ ณ วันที่ ${today.getDate()} ${getThaiMonthName(today.getMonth())} พ.ศ. ${today.getFullYear() + 543}`;
  ctx.fillStyle = "#1b2a4a";
  ctx.font = "28px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText(dateStr, width / 2, 800);

  // 4. ลายเซ็นครูผู้สอนและตราประทับโรงเรียน
  // ฝั่งซ้าย: ลายเซ็นผู้พัฒนาหลักสูตร
  ctx.beginPath();
  ctx.moveTo(350, 920);
  ctx.lineTo(650, 920);
  ctx.strokeStyle = "#888888";
  ctx.lineWidth = 1;
  ctx.stroke();
  
  // ลายเซ็นจำลอง (Simulated handwriting)
  ctx.strokeStyle = "#0000ff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(420, 895);
  ctx.bezierCurveTo(460, 875, 480, 915, 520, 895);
  ctx.bezierCurveTo(550, 885, 560, 905, 580, 890);
  ctx.stroke();

  ctx.fillStyle = "#1b2a4a";
  ctx.font = "bold 24px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("ครูสมชาย รักษ์สรีระ", 500, 955);
  ctx.fillStyle = "#888888";
  ctx.font = "20px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("ครูผู้สอนวิชาพลศึกษาและนวัตกรรมสื่อดิจิทัล", 500, 985);

  // ฝั่งขวา: ลายเซ็นผู้อำนวยการโรงเรียน
  ctx.beginPath();
  ctx.moveTo(1270, 920);
  ctx.lineTo(1570, 920);
  ctx.strokeStyle = "#888888";
  ctx.lineWidth = 1;
  ctx.stroke();
  
  // ลายเซ็นจำลอง (Simulated handwriting)
  ctx.strokeStyle = "#0000ff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1340, 890);
  ctx.bezierCurveTo(1380, 920, 1420, 860, 1460, 900);
  ctx.bezierCurveTo(1490, 910, 1510, 870, 1530, 895);
  ctx.stroke();

  ctx.fillStyle = "#1b2a4a";
  ctx.font = "bold 24px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("นายชูเกียรติ สุขพลานามัย", 1420, 955);
  ctx.fillStyle = "#888888";
  ctx.font = "20px Sarabun, 'Sarabun', Arial, sans-serif";
  ctx.fillText("ผู้อำนวยการโรงเรียนสาธิตการเรียนรู้เชิงโต้ตอบ", 1420, 985);

  // ตั้งค่าปุ่มดาวน์โหลด
  const downloadBtn = document.getElementById("btn-download-cert");
  if (downloadBtn) {
    downloadBtn.onclick = () => {
      const link = document.createElement("a");
      link.download = `เกียรติบัตร_วิชาพลศึกษา_ป6_${studentName}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
  }

  // ตั้งค่าปุ่มพิมพ์
  const printBtn = document.getElementById("btn-print-cert");
  if (printBtn) {
    printBtn.onclick = () => {
      const dataUrl = canvas.toDataURL("image/png");
      const printWindow = window.open("", "_blank");
      printWindow.document.write(`
        <html>
          <head>
            <title>พิมพ์เกียรติบัตร - ${studentName}</title>
            <style>
              body { margin: 0; display: flex; justify-content: center; align-items: center; height: 100vh; background: #fff; }
              img { max-width: 100%; height: auto; }
              @page { size: landscape; margin: 0; }
            </style>
          </head>
          <body onload="window.print(); window.close();">
            <img src="${dataUrl}" />
          </body>
        </html>
      `);
      printWindow.document.close();
    };
  }
}

function getThaiMonthName(monthIdx) {
  const months = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];
  return months[monthIdx] || "";
}

// ช่วยดึง SVG badge ของยูนิต
function getBadgeIconSVG(unitId, colorClass) {
  const colors = {
    "neon-cyan": "#00f0ff",
    "secondary": "#6c757d"
  };
  const color = colors[colorClass] || "#00f0ff";
  
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" fill="${color}" viewBox="0 0 16 16">
      <path d="M4 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0zm3 0a1 1 0 1 1 2 0 1 1 0 0 1-2 0zm3 0a1 1 0 1 1 2 0 1 1 0 0 1-2 0z"/>
      <path d="M1.24 1.017a.5.5 0 0 1 .514.074l3.11 2.496a1 1 0 0 0 1.252 0l3.11-2.496a.5.5 0 0 1 .831.39V6a5 5 0 0 1-10 0V3a.5.5 0 0 1 .188-.393L1.24 1.017zM2 3v3a4 4 0 0 0 8 0V3L7 5.4a2 2 0 0 1-2 0L2 3z"/>
    </svg>
  `;
}
