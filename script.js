/* ======================================================
   DATABASE จำลอง (วางทับ const db ของเดิมทั้งหมด)
   ====================================================== */
const db = {
    users: [
        { username: 'user', password: 'password', name: 'ร้านอาหารบ้านสวน', role: 'user', hasPaid: true },
        { username: 'admin', password: 'password', name: 'Admin', role: 'admin' }
    ],
    // ข้อมูลลูกค้าสำหรับหน้า Admin
    orders: [{
            id: 101,
            queue: 'Q-726',
            customer: 'ร้านอาหารบ้านสวน',
            pkg: 'Smart Standard',
            price: 9900,
            status: 'Pending', // กำลังดำเนินการ
            staff: 'คุณสมชาย ใจดี', // ตามรูป Modern Dashboard
            date: '2024-11-15'
        },
        {
            id: 102,
            queue: 'Q-727',
            customer: 'Café Amazon สาขา 2',
            pkg: 'Premium',
            price: 15900,
            status: 'Done',
            staff: '-',
            date: '2024-11-16'
        }
    ],
    currentUser: null,

    // ฟังก์ชันเริ่มต้นระบบ
    init: function() {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            this.currentUser = JSON.parse(storedUser);
            this.updateUI();
        }
    },

    // ฟังก์ชัน Login
    login: function(username, password) {
        const user = this.users.find(u => u.username === username && u.password === password);
        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.updateUI();
            return { success: true };
        }
        return { success: false, message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
    },

    // ฟังก์ชัน Logout
    logout: function() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        location.reload();
    },

    // ฟังก์ชันอัปเดตหน้าจอ
    updateUI: function() {
        // ซ่อนทุกหน้าก่อน
        document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));

        const loginBtn = document.getElementById('login-btn-nav');
        const logoutBtn = document.getElementById('logout-btn-nav');

        if (this.currentUser) {
            // Login แล้ว
            if (loginBtn) loginBtn.classList.add('hidden');
            if (logoutBtn) logoutBtn.classList.remove('hidden');

            // เปลี่ยนชื่อมุมขวาบน
            const nameDisplay = document.getElementById('user-name-display');
            if (nameDisplay) nameDisplay.innerText = this.currentUser.name;

            // เช็ค Role เพื่อเปิดหน้า Dashboard
            if (this.currentUser.role === 'admin') {
                document.getElementById('view-admin').classList.remove('hidden');
                if (typeof renderAdminQueues === 'function') renderAdminQueues();
            } else {
                document.getElementById('view-customer').classList.remove('hidden');
                // เรียกใช้ Timeline แบบใหม่
                if (typeof renderModernTracking === 'function') renderModernTracking();

                // อัปเดตข้อมูลในการ์ด Modern Dashboard
                const qEl = document.getElementById('user-queue');
                const pkgEl = document.getElementById('active-package');
                if (qEl) qEl.innerText = 'Q-726'; // ตัวอย่าง
                if (pkgEl) pkgEl.innerText = 'Smart Standard';
            }
        } else {
            // ยังไม่ Login
            if (loginBtn) loginBtn.classList.remove('hidden');
            if (logoutBtn) logoutBtn.classList.add('hidden');
            document.getElementById('view-home').classList.remove('hidden');
        }
    }
};
// =========================================
// 🆕 MODERN TIMELINE (วางไว้ท้ายสุดของไฟล์)
// =========================================
function renderModernTracking() {
    const trackBox = document.getElementById("tracking-list");
    if (!trackBox) return;

    // ข้อมูลจำลองตามรูปที่คุณส่งมา
    const steps = [
        { icon: "fa-check", title: "ยื่นข้อมูลเบื้องต้น", desc: "ส่งเอกสารและข้อมูลร้านเรียบร้อยแล้ว", date: "15 พ.ย. 2024", status: "done" },
        { icon: "fa-check", title: "ตรวจสอบเอกสาร", desc: "เอกสารครบถ้วนและถูกต้อง", date: "17 พ.ย. 2024", status: "done" },
        { icon: "fa-check", title: "นัดหมายตรวจพื้นที่", desc: "กำหนดวันตรวจสอบ 25 ธันวาคม 2024", date: "20 พ.ย. 2024", status: "done" },
        { icon: "fa-clock", title: "ตรวจสอบพื้นที่จริง", desc: "กำลังรอการตรวจสอบจากผู้เชี่ยวชาญ", date: "25 ธ.ค. 2024", status: "active" } // สีฟ้า
    ];

    let html = "";
    steps.forEach((step, index) => {
        let statusClass = step.status; // done หรือ active
        let iconHtml = step.status === 'done' ? '<i class="fas fa-check"></i>' : '<i class="far fa-clock"></i>';

        // ถ้าเป็นขั้นตอน active (สีฟ้า) ให้เปลี่ยนไอคอนเป็นสีฟ้า
        let iconStyle = step.status === 'active' ? 'background:#eff6ff; color:#3b82f6; border-color:#3b82f6;' : '';

        html += `
        <div class="timeline-item ${statusClass}">
            <div class="timeline-line"></div>
            <div class="timeline-icon" style="${iconStyle}">${iconHtml}</div>
            <div class="timeline-content" style="width:100%;">
                <div style="display:flex; justify-content:space-between;">
                    <h4>${step.title}</h4>
                    <span style="font-size:0.8rem; color:#94a3b8;">${step.date}</span>
                </div>
                <p>${step.desc}</p>
            </div>
        </div>`;
    });

    trackBox.innerHTML = html;
}

db.init();

function updateNavAuth() {
    // รองรับทั้ง index.html (มี id) และหน้าอื่น (มี class)
    const navAuth =
        document.getElementById('nav-auth-section') ||
        document.querySelector('.nav-auth');

    if (!navAuth) return;

    if (db.currentUser) {
        navAuth.innerHTML = `
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="badge" style="font-size:12px;">
              ${db.currentUser.role.toUpperCase()}
            </span>
            <span style="color:white; opacity:0.9;">
              ${db.currentUser.name}
            </span>
            <a href="index.html" class="btn-login" style="text-decoration:none;">Dashboard</a>
            <button class="btn-login" onclick="logout()">ออกจากระบบ</button>
          </div>
        `;
    } else {
        navAuth.innerHTML = `<button class="btn-login" onclick="openModal('auth-modal')">เข้าสู่ระบบ</button>`;
    }
}


document.addEventListener("DOMContentLoaded", function() {
    const savedUser = localStorage.getItem("hygieUser");
    if (savedUser) {
        db.currentUser = JSON.parse(savedUser);
    }

    // ✅ อัปเดต Navbar ทุกหน้า
    updateNavAuth();

    // ✅ ถ้าเป็นหน้า index ค่อยเข้า Dashboard
    if (db.currentUser && isHomePage()) {
        updateUI();
    }
});


// ฟังก์ชันเช็คว่าตอนนี้อยู่หน้าหลักหรือไม่
function isHomePage() {
    const path = window.location.pathname;
    // ถ้าลงท้ายด้วย index.html หรือเป็น root (/) ถือว่าเป็นหน้าแรก
    return path.endsWith("index.html") || path.endsWith("/") || !path.includes(".html");
}

// --- 2. MODAL & HELPER ---
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }

function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// --- 3. AUTH LOGIC (แก้ใหม่) ---
function login() {
    updateNavAuth();
    const userInput = document.getElementById('login-user').value.toLowerCase().trim();
    if (!userInput) return alert("กรุณากรอกชื่อผู้ใช้");

    let role = 'user';
    let hasPaid = false;

    if (userInput === 'partner') {
        role = 'partner';
        hasPaid = true;
    }
    if (userInput === 'admin') {
        role = 'admin';
        hasPaid = true;
    }

    // ตั้งค่า User
    db.currentUser = {
        name: userInput.charAt(0).toUpperCase() + userInput.slice(1),
        role: role,
        hasPaid: hasPaid,
        queue: 'Q-' + Math.floor(Math.random() * 900 + 100)
    };

    // **บันทึกข้อมูลลงเครื่อง (เพื่อให้เปลี่ยนหน้าแล้วไม่หลุด)**
    localStorage.setItem("hygieUser", JSON.stringify(db.currentUser));

    // เช็คว่ากดมาจากหน้าไหน
    if (!isHomePage()) {
        // ถ้าอยู่หน้าอื่น (เช่น services, pricing) ให้เด้งกลับไปหน้าหลักเพื่อเข้า Dashboard
        window.location.href = "index.html";
    } else {
        // ถ้าอยู่หน้าหลักอยู่แล้ว ให้อัปเดตหน้าจอทันที
        updateUI();
        closeModal('auth-modal');
    }
}

function logout() {
    db.currentUser = null;
    localStorage.removeItem("hygieUser"); // ลบข้อมูลออกจากเครื่อง

    // รีเฟรชหน้าจอ (ถ้าอยู่หน้าหลักจะกลับเป็นหน้า Home, ถ้าอยู่หน้าอื่นก็รีเฟรชปกติ)
    if (isHomePage()) {
        location.reload();
    } else {
        window.location.href = "index.html";
    }
}

// --- 4. UI UPDATE (DASHBOARD) ---
function updateUI() {
    // ฟังก์ชันนี้ทำงานเฉพาะหน้า index.html ที่มี Dashboard เท่านั้น
    const homepage = document.getElementById('homepage-content');
    const dashboard = document.getElementById('system-dashboard');

    if (!homepage || !dashboard) return; // ถ้าหาไม่เจอ (เช่นอยู่หน้า pricing) ก็ไม่ต้องทำอะไร

    if (db.currentUser) {
        // ซ่อนหน้าแรก โชว์ Dashboard
        homepage.classList.add('hidden');
        document.getElementById('nav-auth-section').classList.add('hidden'); // ซ่อนปุ่ม Login
        dashboard.classList.remove('hidden');

        // อัปเดตข้อมูลใน Sidebar
        document.getElementById('u-name').innerText = db.currentUser.name;
        document.getElementById('u-avatar').innerText = db.currentUser.name.charAt(0);
        document.getElementById('role-badge').innerText = db.currentUser.role.toUpperCase();

        renderMenu();
        renderView(db.currentUser.role === 'admin' ? 'view-admin' : 'view-customer');
    }
}

// --- 5. RENDER MENU & VIEWS ---
function renderMenu() {
    const menu = document.getElementById('sidebar-menu');
    let html = '';

    if (db.currentUser.role === 'user') {
        html += `<a href="#" onclick="renderView('view-customer')" class="active"><i class="fas fa-home"></i> ภาพรวม</a>`;
        html += `<a href="#" onclick="renderView('view-chat')"><i class="fas fa-comments"></i> ติดต่อเจ้าหน้าที่</a>`;
    } else if (db.currentUser.role === 'partner') {
        html += `<a href="#" onclick="renderView('view-partner')" class="active"><i class="fas fa-briefcase"></i> งานที่รับได้</a>`;
    } else if (db.currentUser.role === 'admin') {
        html += `<a href="#" onclick="renderView('view-admin')" class="active"><i class="fas fa-chart-line"></i> ภาพรวม</a>`;
        html += `<a href="#" onclick="renderView('view-admin-tasks')"><i class="fas fa-list-check"></i> งาน Backend</a>`;
        html += `<a href="#" onclick="renderView('view-admin-queues')"><i class="fas fa-route"></i> คิว/ติดตามงาน</a>`;
        html += `<a href="#" onclick="renderView('view-chat')"><i class="fas fa-comments"></i> แชทลูกค้า</a>`;
    }

    menu.innerHTML = html;
}

function renderView(viewId) {

    // 1) ซ่อนทุก view ก่อน
    document.querySelectorAll('.view-section')
        .forEach(el => el.classList.add('hidden'));

    // 2) แสดง view ที่เลือก
    const target = document.getElementById(viewId);
    if (target) target.classList.remove('hidden');

    // 3) โหลดข้อมูลตาม view
    if (viewId === 'view-customer') loadCustomerData();
    if (viewId === 'view-partner') loadPartnerJobs();

    if (viewId === 'view-admin') {
        loadAdminData();
    }

    if (viewId === 'view-admin-queues') {
        renderAdminQueues();
    }

    if (viewId === 'view-admin-tasks') {
        renderAdminTasks();
    }

    if (viewId === 'view-chat') {
        // ถ้ามีระบบ chat real-time ค่อยเปิด
        // startChatListener();
    }
}


// --- 6. DATA LOADING MOCKUP ---
function loadCustomerData() {
    document.getElementById('user-queue').innerText = db.currentUser.queue;
    const pkgName =
        db.currentUser.packageName ||
        (db.currentUser.hasPaid ? "Smart Standard" : "Starter (Free)");

    document.getElementById('active-package').innerText = pkgName;

    document.getElementById('queue-status').innerText = db.currentUser.hasPaid ? "กำลังดำเนินการตรวจสอบ" : "รอการอัปเกรดแพ็คเกจ";
    document.getElementById('queue-status').style.color = db.currentUser.hasPaid ? "#00C3AA" : "#aaa";

    // Tracking Mockup
    const track = document.getElementById('tracking-list');
    track.innerHTML = `
        <div class="track-item">
            <div class="dot active"></div>
            <div><small>วันนี้</small><div>ส่งเอกสารเข้าระบบ</div></div>
        </div>
        <div class="track-item">
            <div class="dot ${db.currentUser.hasPaid ? 'active' : ''}"></div>
            <div><small>สถานะ</small><div>${db.currentUser.hasPaid ? 'ชำระเงินเรียบร้อย' : 'รอชำระเงิน'}</div></div>
        </div>
    `;
}

function loadPartnerJobs() {
    document.getElementById('partner-jobs').innerHTML = `
        <div class="card">
            <h3>ร้านก๋วยเตี๋ยวลุงหนวด (Q-102)</h3>
            <p>ต้องการตรวจมาตรฐานความสะอาด</p>
            <button class="btn-sm" onclick="alert('รับงานแล้ว')">รับงาน</button>
        </div>
    `;
}

function loadAdminData() {
    document.getElementById('report-rev').innerText = "฿" + (db.orders.length * 9900).toLocaleString();
    document.getElementById('report-orders').innerText = db.orders.length;

    const table = document.getElementById('admin-table');
    let html = '';
    db.orders.forEach(o => {
        html += `<tr>
            <td>${o.queue}</td>
            <td>${o.customer}</td>
            <td><span class="badge">${o.status}</span></td>
            <td><button onclick="updateStatus(${o.id}, 'Done')">ปิดงาน</button></td>
        </tr>`;
    });
    table.innerHTML = html;
}

function updateStatus(id, status) {
    const order = db.orders.find(o => o.id === id);
    if (!order) return alert("ไม่พบงาน");

    order.status = status;

    // อัปเดตหน้าจอทันที
    loadAdminData();
    if (document.getElementById('admin-queue-table')) renderAdminQueues();




    alert("อัปเดตสถานะสำเร็จ");
}

// --- 7. CHAT & PAYMENT ---
let botMode = true;

function toggleBot() {
    botMode = !botMode;
    document.getElementById('btn-bot-mode').innerText = botMode ? "AI Bot Mode" : "Human Mode";
}

// --- 7. CHAT SYSTEM (ปรับปรุงใหม่) ---

// ฟังก์ชันเปิด-ปิดหน้าต่างแชท
function toggleChatWindow() {
    const chatWidget = document.getElementById('chat-widget');
    chatWidget.classList.toggle('hidden');
    
    // ถ้าเปิดแชท ให้เคอร์เซอร์ไปรอที่ช่องพิมพ์ทันที
    if (!chatWidget.classList.contains('hidden')) {
        document.getElementById('chat-input').focus();
    }
}

// ฟังก์ชันกด Enter เพื่อส่ง
function handleChatEnter(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
}

// ฟังก์ชันส่งข้อความและ Bot ตอบกลับ
function sendMessage() {
    const input = document.getElementById('chat-input');
    const txt = input.value.trim();
    if (!txt) return;

    const chatBody = document.getElementById('chat-body');
    
    // 1. แสดงข้อความผู้ใช้
    chatBody.innerHTML += `<div class="chat-msg user-msg">${txt}</div>`;
    input.value = "";
    chatBody.scrollTop = chatBody.scrollHeight; // เลื่อนลงล่างสุด

    // 2. จำลอง Bot ตอบกลับ (Delay 0.8 วินาที)
    setTimeout(() => {
        let reply = "ขออภัยครับ ผมยังไม่เข้าใจคำถาม";
        
        // Logic ตอบคำถามง่ายๆ
        if (txt.includes("ราคา") || txt.includes("แพ็คเกจ")) {
            reply = "แพ็คเกจเริ่มต้น Smart Standard ราคา 9,900 บาท/ปี ครับ <br><a href='pricing.html' style='color:#00C3AA'>ดูรายละเอียด</a>";
        } else if (txt.includes("ติดต่อ") || txt.includes("โทร")) {
            reply = "ติดต่อเราได้ที่เบอร์ 02-123-4567 หรือ Line: @HygieGo ครับ";
        } else if (txt.includes("บริการ") || txt.includes("ทำอะไร")) {
            reply = "เราให้บริการตรวจสอบมาตรฐานความสะอาดและระบบจัดการร้านอาหารครับ";
        } else if (txt.includes("สวัสดี") || txt.includes("hi")) {
            reply = "สวัสดีครับ! สนใจสอบถามเรื่องอะไรดีครับ?";
        }

        chatBody.innerHTML += `<div class="chat-msg bot-msg">${reply}</div>`;
        chatBody.scrollTop = chatBody.scrollHeight;
    }, 800);
}

function processPayment() {
    alert("ชำระเงินสำเร็จ! กรุณาล็อกอินใหม่เพื่ออัปเดตสถานะ");
    closeModal('payment-modal');
    // อัปเกรด User ปัจจุบัน (ถ้าล็อกอินอยู่)
    if (db.currentUser) {
        db.currentUser.hasPaid = true;
        localStorage.setItem("hygieUser", JSON.stringify(db.currentUser));
        window.location.href = "index.html";
    }
}
// =============================
// ✅ ADMIN: BACKEND TASK MANAGER
// =============================
function getDefaultBackendTasks() {
    const base = [
        "ระบบ login&user",
        "ระบบแชท (การรับข้อความ real time database)",
        "ระบบติดตามประมวลผลสถานะ",
        "TransAi (Ai model)",
        "ระบบแพ็กเกจ (เงื่อนไข/สิทธิ)",
        "ระบบแจ้งเตือน (tigger/push)",
        "ระบบแชทบอท logic",
        "ระบบชำระเงิน (payment gateway, ความปลอดภัย)",
        "ระบบรายงานการดำเนินการ",
        "ระบบสำหรับแอดมิน",
        "ระบบสำหรับพาร์ทเนอร์ (จัดการข้อมูล)",
        "ระบบจองคิว (จัดการเวลา/conflict)"
    ];

    const today = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const yyyy = today.getFullYear();
    const mm = pad(today.getMonth() + 1);
    const dd = pad(today.getDate());

    return base.map((title, idx) => ({
        id: 1000 + idx,
        title,
        desc: "",
        status: "todo",
        priority: "mid",
        due: `${yyyy}-${mm}-${dd}`,
        createdAt: Date.now()
    }));
}

function saveTasksToStorage() {
    localStorage.setItem("hygieTasks", JSON.stringify(db.tasks));
}

function resetTasks() {
    if (!confirm("ต้องการรีเซ็ตงานเป็นค่าเริ่มต้นใช่ไหม?")) return;
    db.tasks = getDefaultBackendTasks();
    saveTasksToStorage();
    renderAdminTasks();
}

function ensureAdmin() {
    if (!db.currentUser || db.currentUser.role !== "admin") {
        alert("เฉพาะแอดมินเท่านั้น");
        return false;
    }
    return true;
}

function renderAdminTasks() {
    const tbody = document.getElementById("admin-task-table");
    if (!tbody) return; // ไม่ใช่หน้า index หรือยังไม่ได้ render

    // กัน user อื่นเข้ามาเห็นในระบบ prototype
    if (!db.currentUser || db.currentUser.role !== "admin") {
        tbody.innerHTML = `<tr><td colspan="6" style="color:#999;">กรุณาเข้าสู่ระบบเป็น Admin</td></tr>`;
        return;
    }

    // 1. รับค่าค้นหา (เขียนแบบเต็ม เพื่อกัน Auto Format แก้)
    const searchEl = document.getElementById("task-search");
    const q = (searchEl ? searchEl.value : "").toLowerCase().trim();

    // 2. รับค่า Filter Status
    const statusEl = document.getElementById("task-filter-status");
    const fs = statusEl ? statusEl.value : "all";

    // 3. รับค่า Filter Priority
    const priorityEl = document.getElementById("task-filter-priority");
    const fp = priorityEl ? priorityEl.value : "all";

    let list = [...db.tasks];

    if (q) {
        list = list.filter(t =>
            (t.title || "").toLowerCase().includes(q) ||
            (t.desc || "").toLowerCase().includes(q)
        );
    }
    if (fs !== "all") list = list.filter(t => t.status === fs);
    if (fp !== "all") list = list.filter(t => t.priority === fp);

    // sort: priority high->mid->low, then due
    const pScore = { high: 3, mid: 2, low: 1 };
    list.sort((a, b) => (pScore[b.priority] - pScore[a.priority]) || (String(a.due).localeCompare(String(b.due))));

    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="color:#999;">ไม่พบงาน</td></tr>`;
        return;
    }

    tbody.innerHTML = list.map(t => `
        <tr>
          <td>${t.id}</td>
          <td>
            <div style="font-weight:600;">${escapeHtml(t.title)}</div>
            <div style="color:#777;font-size:12px;">${escapeHtml(t.desc || "")}</div>
          </td>
          <td><span class="status-pill ${t.status}">${t.status.toUpperCase()}</span></td>
          <td><span class="prio-pill ${t.priority}">${t.priority.toUpperCase()}</span></td>
          <td>${t.due || "-"}</td>
          <td class="row-actions">
            <button class="btn-sm" onclick="openTaskModal(${t.id})">แก้ไข</button>
            <button class="btn-sm" onclick="quickStatus(${t.id}, 'todo')">To do</button>
            <button class="btn-sm" onclick="quickStatus(${t.id}, 'doing')">Doing</button>
            <button class="btn-sm" onclick="quickStatus(${t.id}, 'done')">Done</button>
            <button class="btn-sm danger" onclick="deleteTask(${t.id})">ลบ</button>
          </td>
        </tr>
    `).join("");
}

function openTaskModal(id) {
    if (!ensureAdmin()) return;

    // clear
    document.getElementById("task-id").value = "";
    document.getElementById("task-title").value = "";
    document.getElementById("task-desc").value = "";
    document.getElementById("task-status").value = "todo";
    document.getElementById("task-priority").value = "mid";
    document.getElementById("task-due").value = "";

    if (id) {
        const t = db.tasks.find(x => x.id === id);
        if (!t) return;
        document.getElementById("task-id").value = t.id;
        document.getElementById("task-title").value = t.title || "";
        document.getElementById("task-desc").value = t.desc || "";
        document.getElementById("task-status").value = t.status || "todo";
        document.getElementById("task-priority").value = t.priority || "mid";
        document.getElementById("task-due").value = t.due || "";
    }

    openModal("task-modal");
}

function saveTask() {
    if (!ensureAdmin()) return;

    const idRaw = document.getElementById("task-id").value;
    const title = document.getElementById("task-title").value.trim();
    const desc = document.getElementById("task-desc").value.trim();
    const status = document.getElementById("task-status").value;
    const priority = document.getElementById("task-priority").value;
    const due = document.getElementById("task-due").value;

    if (!title) return alert("กรุณากรอกชื่องาน");

    if (idRaw) {
        const id = Number(idRaw);
        const t = db.tasks.find(x => x.id === id);
        if (!t) return;
        t.title = title;
        t.desc = desc;
        t.status = status;
        t.priority = priority;
        t.due = due;
    } else {
        const nextId = db.tasks.length ? Math.max(...db.tasks.map(x => x.id)) + 1 : 1000;
        db.tasks.push({
            id: nextId,
            title,
            desc,
            status,
            priority,
            due,
            createdAt: Date.now()
        });
    }

    saveTasksToStorage();
    closeModal("task-modal");
    renderAdminTasks();
}

function deleteTask(id) {
    if (!ensureAdmin()) return;
    if (!confirm("ลบงานนี้ใช่ไหม?")) return;
    db.tasks = db.tasks.filter(t => t.id !== id);
    saveTasksToStorage();
    renderAdminTasks();
}

function quickStatus(id, status) {
    if (!ensureAdmin()) return;
    const t = db.tasks.find(x => x.id === id);
    if (!t) return;
    t.status = status;
    saveTasksToStorage();
    renderAdminTasks();
}

// กัน XSS ใน prototype
function escapeHtml(str) {
    return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function renderAdminQueues() {
    // ตรวจสอบ ID ให้ตรงกับใน HTML (admin-table)
    const tb = document.getElementById("admin-table");
    if (!tb) return;

    // เรียงลำดับเอาล่าสุดขึ้นก่อน
    const sortedOrders = [...db.orders].sort((a, b) => b.id - a.id);

    let html = "";
    sortedOrders.forEach(o => {
        // กำหนดสีสถานะ
        let badgeColor = "bg-gray-100 text-gray-800";
        if (o.status === 'Done') badgeColor = "bg-green-100 text-green-800";
        if (o.status === 'Pending') badgeColor = "bg-yellow-100 text-yellow-800";

        // ✅ สร้างปุ่มเลือกพนักงาน
        let staffHtml = o.staff && o.staff !== '-' ?
            `<span style="font-weight:600; color:#0f172a;">${o.staff}</span> 
           <i class="fas fa-edit" style="cursor:pointer; font-size:12px; color:#94a3b8; margin-left:5px;" onclick="assignStaff(${o.id})"></i>` :
            `<button onclick="assignStaff(${o.id})" class="btn-sm" style="font-size:0.75rem; background:#eff6ff; color:#3b82f6; border:1px solid #bfdbfe;">+ ระบุพนักงาน</button>`;

        html += `
      <tr style="border-bottom:1px solid #f1f5f9;">
        <td style="padding:16px;">${o.queue}</td>
        <td style="padding:16px;">${o.customer}</td>
        <td style="padding:16px;">${o.pkg || 'Standard'}</td>
        <td style="padding:16px;">${staffHtml}</td> <td style="padding:16px;"><span class="${badgeColor}" style="padding:4px 8px; border-radius:4px; font-size:0.8rem;">${o.status}</span></td>
        <td style="padding:16px;">
            <button onclick="updateStatus(${o.id}, 'Done')" style="color:green;"><i class="fas fa-check"></i></button>
            <button onclick="deleteOrder(${o.id})" style="color:red; margin-left:8px;"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `;
    });

    tb.innerHTML = html;
}

// ✅ เพิ่มฟังก์ชันใหม่ต่อท้ายไฟล์ script.js
function assignStaff(orderId) {
    const staffName = prompt("กรุณาระบุชื่อพนักงานที่รับผิดชอบงานนี้:");
    if (staffName) {
        const order = db.orders.find(o => o.id === orderId);
        if (order) {
            order.staff = staffName;
            renderAdminQueues(); // รีเฟรชตาราง
        }
    }
}

// ✅ แถม: ฟังก์ชันสำหรับกดปุ่ม "+ ระบุพนักงาน"
function assignStaff(orderId) {
    const staffName = prompt("กรุณาระบุชื่อพนักงานที่รับผิดชอบงานนี้:");
    if (staffName) {
        const order = db.orders.find(o => o.id === orderId);
        if (order) {
            order.staff = staffName;
            // บันทึกและรีเฟรชตาราง
            renderAdminQueues();
            alert(`มอบหมายงานให้ ${staffName} เรียบร้อย!`);
        }
    }
}
// =========================================
// 🆕 ฟังก์ชันสร้างไทม์ไลน์ (Modern Timeline)
// =========================================
function renderModernTracking() {
    const trackBox = document.getElementById("tracking-list");
    if (!trackBox) return;

    // จำลองสถานะปัจจุบัน (แก้ตรงนี้ได้เพื่อให้เปลี่ยนตามจริง)
    // 0=ลงทะเบียน, 1=ชำระเงิน, 2=ประเมิน, 3=รอตรวจ, 4=ใบรับรอง
    let currentStep = 1;

    // ตรวจสอบข้อมูลจริงจาก db ถ้ามี
    if (db.currentUser && db.currentUser.hasPaid) currentStep = 2;
    // ถ้าอยากให้ขยับไปขั้นตอนอื่น ลองแก้เลข currentStep ดูครับ

    const steps = [
        { icon: "fa-user-check", title: "ลงทะเบียนบัญชี", desc: "สร้างบัญชีเรียบร้อยแล้ว" },
        { icon: "fa-credit-card", title: "ชำระค่าบริการ", desc: "รอการยืนยันการชำระเงิน" },
        { icon: "fa-clipboard-list", title: "ประเมินตนเอง", desc: "ทำแบบประเมินในระบบ" },
        { icon: "fa-user-tie", title: "ผู้เชี่ยวชาญเข้าตรวจ", desc: "นัดหมายวันเข้าตรวจหน้างาน" },
        { icon: "fa-certificate", title: "รับใบรับรอง", desc: "ออกใบรับรอง E-Certificate" }
    ];

    let html = "";
    steps.forEach((step, index) => {
        let statusClass = "";
        let iconHtml = `<i class="fas ${step.icon}"></i>`;

        if (index < currentStep) {
            statusClass = "done"; // เสร็จแล้ว
            iconHtml = `<i class="fas fa-check"></i>`;
        } else if (index === currentStep) {
            statusClass = "active"; // กำลังทำ
        }

        html += `
        <div class="timeline-item ${statusClass}">
            <div class="timeline-line"></div>
            <div class="timeline-icon">${iconHtml}</div>
            <div class="timeline-content">
                <h4>${step.title}</h4>
                <p>${step.desc}</p>
            </div>
        </div>`;
    });

    trackBox.innerHTML = html;
}

// เรียกใช้งานตอนโหลดหน้า
document.addEventListener("DOMContentLoaded", () => {
    renderModernTracking();
});
// ถ้าโหลดหน้าแล้วไม่ขึ้น ให้เรียกซ้ำตอน Login สำเร็จด้วย
// =========================================
// 🆕 DOCUMENT LIST (วางไว้ท้ายสุดของไฟล์)
// =========================================
function renderDocuments() {
    const docBox = document.getElementById("document-list");
    if (!docBox) return;

    const docs = [
        { name: "ใบอนุญาตประกอบกิจการ", date: "15 พ.ย. 2024", status: "done" },
        { name: "แผนผังร้าน", date: "15 พ.ย. 2024", status: "done" },
        { name: "รายชื่อพนักงาน", date: "16 พ.ย. 2024", status: "done" },
        { name: "ระเบียบการทำความสะอาด", date: "รออัพโหลด", status: "pending" }
    ];

    let html = "";
    docs.forEach(doc => {
        let isDone = doc.status === 'done';

        // ไอคอน: ถ้าเสร็จเป็นติ๊กถูกเขียว, ถ้ายังเป็นนาฬิกาสีเทา
        let icon = isDone ?
            `<i class="fas fa-check-circle" style="color: #22c55e; font-size: 1.2rem;"></i>` :
            `<i class="far fa-clock" style="color: #94a3b8; font-size: 1.2rem;"></i>`;

        // ข้อความวันที่: ถ้าเสร็จแล้วโชว์ "อัพโหลด: ...", ถ้ายังโชว์สีเทา
        let dateText = isDone ?
            `<span style="color: #64748b; font-size: 0.85rem;">อัพโหลด: ${doc.date}</span>` :
            `<span style="color: #94a3b8; font-size: 0.85rem;">${doc.date}</span>`;

        html += `
        <div style="border: 1px solid #f1f5f9; border-radius: 8px; padding: 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: start;">
            <div>
                <div style="font-weight: 500; color: #1e293b; margin-bottom: 4px;">${doc.name}</div>
                ${dateText}
            </div>
            <div>${icon}</div>
        </div>
        `;
    });

    docBox.innerHTML = html;
}
// =========================================
// 1. ฟังก์ชัน Timeline (อันที่คุณส่งมา)
// =========================================
function renderModernTracking() {
    const trackBox = document.getElementById("tracking-list");
    if (!trackBox) return;

    const steps = [
        { icon: "fa-check", title: "ยื่นข้อมูลเบื้องต้น", desc: "ส่งเอกสารและข้อมูลร้านเรียบร้อยแล้ว", date: "15 พ.ย. 2024", status: "done" },
        { icon: "fa-check", title: "ตรวจสอบเอกสาร", desc: "เอกสารครบถ้วนและถูกต้อง", date: "17 พ.ย. 2024", status: "done" },
        { icon: "fa-check", title: "นัดหมายตรวจพื้นที่", desc: "กำหนดวันตรวจสอบ 25 ธันวาคม 2024", date: "20 พ.ย. 2024", status: "done" },
        { icon: "fa-clock", title: "ตรวจสอบพื้นที่จริง", desc: "กำลังรอการตรวจสอบจากผู้เชี่ยวชาญ", date: "25 ธ.ค. 2024", status: "active" }
    ];

    let html = "";
    steps.forEach((step) => {
        let statusClass = step.status;
        let iconHtml = step.status === 'done' ? '<i class="fas fa-check"></i>' : '<i class="far fa-clock"></i>';
        let iconStyle = step.status === 'active' ? 'background:#eff6ff; color:#3b82f6; border-color:#3b82f6;' : '';

        html += `
        <div class="timeline-item ${statusClass}">
            <div class="timeline-line"></div>
            <div class="timeline-icon" style="${iconStyle}">${iconHtml}</div>
            <div class="timeline-content" style="width:100%;">
                <div style="display:flex; justify-content:space-between;">
                    <h4>${step.title}</h4>
                    <span style="font-size:0.8rem; color:#94a3b8;">${step.date}</span>
                </div>
                <p>${step.desc}</p>
            </div>
        </div>`;
    });

    trackBox.innerHTML = html;
}

// =========================================
// 2. ฟังก์ชัน เอกสารที่ส่ง (✅ เพิ่มอันนี้ต่อท้ายครับ)
// =========================================
function renderDocuments() {
    const docBox = document.getElementById("document-list");
    if (!docBox) return;

    const docs = [
        { name: "ใบอนุญาตประกอบกิจการ", date: "15 พ.ย. 2024", status: "done" },
        { name: "แผนผังร้าน", date: "15 พ.ย. 2024", status: "done" },
        { name: "รายชื่อพนักงาน", date: "16 พ.ย. 2024", status: "done" },
        { name: "ระเบียบการทำความสะอาด", date: "รออัพโหลด", status: "pending" }
    ];

    let html = "";
    docs.forEach(doc => {
        let isDone = doc.status === 'done';
        let icon = isDone ?
            `<i class="fas fa-check-circle" style="color: #22c55e; font-size: 1.2rem;"></i>` :
            `<i class="far fa-clock" style="color: #94a3b8; font-size: 1.2rem;"></i>`;

        let dateText = isDone ?
            `<span style="color: #64748b; font-size: 0.85rem;">อัพโหลด: ${doc.date}</span>` :
            `<span style="color: #94a3b8; font-size: 0.85rem;">${doc.date}</span>`;

        html += `
        <div style="border: 1px solid #f1f5f9; border-radius: 8px; padding: 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: start;">
            <div>
                <div style="font-weight: 500; color: #1e293b; margin-bottom: 4px;">${doc.name}</div>
                ${dateText}
            </div>
            <div>${icon}</div>
        </div>`;
    });

    docBox.innerHTML = html;
}

// เริ่มต้นทำงาน
db.init();