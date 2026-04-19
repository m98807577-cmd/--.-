let students = [];
let historyLogs = [];
let currentTeacher = null;

window.onload = () => {
    document.getElementById('checkDate').value = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem('activeTeacher');
    if(saved) {
        currentTeacher = JSON.parse(saved);
        startApp();
    }
};

function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// --- AUTH SYSTEM ---
function register() {
    const data = {
        name: document.getElementById('rName').value,
        phone: document.getElementById('rPhone').value,
        user: document.getElementById('rUser').value,
        pass: document.getElementById('rPass').value
    };
    if(!data.user || !data.pass) return alert("กรุณากรอกข้อมูลให้ครบ");
    let teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
    teachers.push(data);
    localStorage.setItem('teachers', JSON.stringify(teachers));
    alert("สมัครสำเร็จ! เข้าสู่ระบบได้เลย");
    closeModal('regModal');
}

function login() {
    const user = document.getElementById('lUser').value;
    const pass = document.getElementById('lPass').value;
    const teachers = JSON.parse(localStorage.getItem('teachers') || '[]');
    const found = teachers.find(t => t.user === user && t.pass === pass);
    if(found) {
        currentTeacher = found;
        localStorage.setItem('activeTeacher', JSON.stringify(found));
        startApp();
        closeModal('loginModal');
    } else alert("ชื่อผู้ใช้หรือรหัสผ่านผิด");
}

function startApp() {
    document.getElementById('landingPage').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
    document.getElementById('teacherHeader').innerText = `| คุณครู${currentTeacher.name}`;
    students = JSON.parse(localStorage.getItem(`students_${currentTeacher.user}`) || '[]');
    historyLogs = JSON.parse(localStorage.getItem(`history_${currentTeacher.user}`) || '[]');
    renderTable();
}

function logout() {
    localStorage.removeItem('activeTeacher');
    location.reload();
}

// --- STUDENT MGMT ---
function addStudent() {
    const s = {
        no: document.getElementById('sNo').value,
        class: document.getElementById('sClass').value,
        name: document.getElementById('sName').value,
        status: null
    };
    if(!s.name) return alert("ใส่ชื่อด้วยจ้า");
    students.push(s);
    save();
    closeModal('addStudentModal');
    document.getElementById('sNo').value = '';
    document.getElementById('sName').value = '';
}

function renderTable() {
    const list = document.getElementById('studentList');
    list.innerHTML = '';
    document.getElementById('noData').classList.toggle('hidden', students.length > 0);

    students.forEach((s, i) => {
        const tr = document.createElement('tr');
        tr.className = "border-b hover:bg-gray-50 transition";
        tr.innerHTML = `
            <td class="p-4 text-center text-gray-400 text-sm">${i+1}</td>
            <td class="p-4 text-center font-bold text-gray-700">${s.no || '-'}</td>
            <td class="p-4 text-center text-gray-500">${s.class || '-'}</td>
            <td class="p-4 font-medium text-gray-800">${s.name}</td>
            <td class="p-4">
                <div class="flex justify-center gap-1">
                    ${['มา','สาย','ลา','ขาด'].map(st => `
                        <button onclick="setStatus(${i},'${st}')" class="px-3 py-1 rounded-lg text-xs font-bold transition ${s.status === st ? getCol(st) : 'bg-gray-100 text-gray-400'}">${st}</button>
                    `).join('')}
                </div>
            </td>
            <td class="p-4 text-right"><button onclick="del(${i})" class="text-gray-300 hover:text-red-500"><i class="fas fa-trash"></i></button></td>
        `;
        list.appendChild(tr);
    });
}

function getCol(s) {
    if(s==='มา') return 'bg-green-500 text-white shadow-md';
    if(s==='สาย') return 'bg-yellow-500 text-white shadow-md';
    if(s==='ลา') return 'bg-blue-500 text-white shadow-md';
    return 'bg-red-500 text-white shadow-md';
}

function setStatus(i, s) { students[i].status = s; save(); }
function del(i) { if(confirm('ลบ?')) { students.splice(i,1); save(); } }
function markAll() { students.forEach(s => s.status = 'มา'); save(); }
function save() { 
    localStorage.setItem(`students_${currentTeacher.user}`, JSON.stringify(students)); 
    renderTable(); 
}

// --- HISTORY & TABS ---
function showTab(tab) {
    document.getElementById('tab-checkin-content').classList.toggle('hidden', tab !== 'checkin');
    document.getElementById('tab-history-content').classList.toggle('hidden', tab !== 'history');
    document.getElementById('btn-checkin').className = tab === 'checkin' ? 'pb-3 tab-active' : 'pb-3 text-gray-400';
    document.getElementById('btn-history').className = tab === 'history' ? 'pb-3 tab-active' : 'pb-3 text-gray-400';
    if(tab === 'history') renderHistory();
}

function saveToHistory() {
    if(students.length === 0) return;
    const date = document.getElementById('checkDate').value;
    const log = {
        id: Date.now(),
        date: date,
        present: students.filter(s => s.status === 'มา').length,
        late: students.filter(s => s.status === 'สาย').length,
        leave: students.filter(s => s.status === 'ลา').length,
        absent: students.filter(s => s.status === 'ขาด').length,
        total: students.length
    };
    historyLogs = historyLogs.filter(h => h.date !== date); // ลบวันซ้ำ
    historyLogs.unshift(log);
    localStorage.setItem(`history_${currentTeacher.user}`, JSON.stringify(historyLogs));
    alert("บันทึกประวัติสำเร็จ!");
}

function renderHistory() {
    const grid = document.getElementById('historyGrid');
    grid.innerHTML = historyLogs.map(h => `
        <div class="bg-white p-6 rounded-3xl border shadow-sm relative overflow-hidden">
            <div class="absolute top-0 right-0 p-2"><button onclick="delHis(${h.id})" class="text-gray-200 hover:text-red-400"><i class="fas fa-times-circle"></i></button></div>
            <div class="text-xl font-bold text-gray-800 mb-4">${h.date}</div>
            <div class="grid grid-cols-2 gap-3 text-sm font-bold">
                <div class="p-3 bg-green-50 text-green-600 rounded-2xl">มา: ${h.present}</div>
                <div class="p-3 bg-yellow-50 text-yellow-600 rounded-2xl">สาย: ${h.late}</div>
                <div class="p-3 bg-blue-50 text-blue-600 rounded-2xl">ลา: ${h.leave}</div>
                <div class="p-3 bg-red-50 text-red-600 rounded-2xl">ขาด: ${h.absent}</div>
            </div>
            <div class="mt-4 text-xs text-gray-400">จำนวนนักเรียนทั้งหมด ${h.total} คน</div>
        </div>
    `).join('');
}

function delHis(id) { if(confirm('ลบประวัติ?')) { historyLogs = historyLogs.filter(h => h.id !== id); localStorage.setItem(`history_${currentTeacher.user}`, JSON.stringify(historyLogs)); renderHistory(); } }

// --- EXTRA TOOLS ---
function randomStudent() {
    if(students.length === 0) return;
    const s = students[Math.floor(Math.random() * students.length)];
    alert(`🎉 ผู้โชคดีคือ 🎉\n\nเลขที่ ${s.no} : ${s.name}`);
}

function exportCSV() {
    let csv = "\uFEFFเลขที่,ชั้น,ชื่อ,สถานะ\n";
    students.forEach(s => csv += `${s.no},${s.class},${s.name},${s.status || '-'}\n`);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `checkin_${document.getElementById('checkDate').value}.csv`;
    link.click();
}

