// ⏰ ฟังก์ชันช่วยด้านวันที่และเวลา
function todayStr() {
  const now = new Date();
  return now.toISOString().slice(0, 10);
}
function getNowFull() {
  const now = new Date();
  return now.toLocaleString('th-TH', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}
// 💾 ตัวแปรเก็บข้อมูล
let students = JSON.parse(localStorage.getItem("students") || "[]");
let attendance = JSON.parse(localStorage.getItem("attendance_v4") || "{}");
let workingDate = todayStr();
// ➕ เพิ่มนักเรียน
function addStudent() {
  let n = document.getElementById('studentName').value.trim();
  if (n && !students.includes(n)) {
    students.push(n);
    localStorage.setItem("students", JSON.stringify(students));
    document.getElementById('studentName').value = "";
    renderTable();
    showHistory();
  }
}
// ❌ ลบนักเรียน
function deleteStudent(idx) {
  if (confirm("ลบชื่อจริงหรือไม่?")) {
    let name = students[idx];
    students.splice(idx, 1);
    localStorage.setItem("students", JSON.stringify(students));
    
    // ลบข้อมูลทั้งหมดของนักเรียนคนนี้
    Object.keys(attendance).forEach(date => {
      if (attendance[date][name]) delete attendance[date][name];
    });
    localStorage.setItem("attendance_v4", JSON.stringify(attendance));
    renderTable();
    showHistory();
  }
}
// 📅 อัปเดต dropdown วันที่
function updateDateSelect() {
  let dateSelect = document.getElementById("dateSelect");
  let allDays = Object.keys(attendance);
  if (allDays.length === 0) allDays.push(todayStr());
  
  dateSelect.innerHTML = '';
  allDays.sort().forEach(d => {
    let show = d.split('-').reverse().join('/');
    dateSelect.innerHTML += `<option value="${d}" ${d === workingDate ? 'selected' : ''}>${show}</option>`;
  });
}
// 📌 ตั้งเป็นวันนี้
function setToday() {
  workingDate = todayStr();
  if (!attendance[workingDate]) attendance[workingDate] = {};
  updateDateSelect();
  renderTable();
  showHistory();
}
// 🔄 เปลี่ยนวันที่
function changeDay() {
  let chosen = document.getElementById("dateSelect").value;
  workingDate = chosen;
  renderTable();
  showHistory();
}
// ✅ เช็คชื่อและบันทึกสถานะ
function mark(name, status) {
  let rec = {
    status: status,
    time: getNowFull()
  };
  attendance[workingDate] = attendance[workingDate] || {};
  attendance[workingDate][name] = rec;
  localStorage.setItem("attendance_v4", JSON.stringify(attendance));
  renderTable();
  showHistory();
}
// 📊 แสดงตาราง
function renderTable() {
  updateDateSelect();
  let at = attendance[workingDate] = attendance[workingDate] || {};
  let tb = "";
  students.forEach((name, i) => {
    let rec = at[name] || {};
    tb += `<tr>
      <td>${i + 1}</td>
      <td>${name}</td>
      <td class="status-radio">
        <input name="st${i}" type="radio" 
          ${rec.status === "มา" ? "checked" : ""} 
          onclick="mark('${name}','มา')">
      </td>
      <td class="status-radio">
        <input name="st${i}" type="radio" 
          ${rec.status === "มาสาย" ? "checked" : ""} 
          onclick="mark('${name}','มาสาย')">
      </td>
      <td class="status-radio">
        <input name="st${i}" type="radio" 
          ${rec.status === "ลากิจ" ? "checked" : ""} 
          onclick="mark('${name}','ลากิจ')">
      </td>
      <td class="status-radio">
        <input name="st${i}" type="radio" 
          ${rec.status === "ลาป่วย" ? "checked" : ""} 
          onclick="mark('${name}','ลาป่วย')">
      </td>
      <td>
        ${renderStatus(rec)}
      </td>
      <td><button class="btn-del" onclick="deleteStudent(${i})">ลบ</button></td>
    </tr>`;
  });
  document.getElementById("studentTable").innerHTML = tb;
}

// 🎨 แสดงสถานะด้วยสี
function renderStatus(rec) {
  if (rec.status === "มา")
    return `<span class="on-time">มา<br>${rec.time || "-"}</span>`;
  else if (rec.status === "มาสาย")
    return `<span class="late">มาสาย<br>${rec.time || "-"}</span>`;
  else if (rec.status === "ลากิจ")
    return `<span class="leave">ลากิจ<br>${rec.time || "-"}</span>`;
  else if (rec.status === "ลาป่วย")
    return `<span class="sick">ลาป่วย<br>${rec.time || "-"}</span>`;
  else
    return "-";
}

// 📝 แสดงบันทึก
function showHistory() {
  let at = attendance[workingDate] = attendance[workingDate] || {};
  let out = `วันที่: ${workingDate.split('-').reverse().join('/')} \n`;
  
  students.forEach((n, i) => {
    let rec = at[n] || {};
    if (rec.status) {
      out += `[${i + 1}] ${n}: ${rec.status} (${rec.time})\n`;
    } else {
      out += `[${i + 1}] ${n}: ยังไม่เช็ค\n`;
    }
  });
  
  document.getElementById("history").textContent = out;
}

// 🚀 เริ่มต้นระบบ
setToday();