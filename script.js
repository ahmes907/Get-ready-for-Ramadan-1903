// ==================== تهيئة Firebase (بدون import) ====================
const firebaseConfig = {
  apiKey: "AIzaSyCjdfrZqDbrfJPOVVsL2qFW_L4TK530frI",
  authDomain: "neqw-dd2eb.firebaseapp.com",
  databaseURL: "https://neqw-dd2eb-default-rtdb.firebaseio.com",
  projectId: "neqw-dd2eb",
  storageBucket: "neqw-dd2eb.firebasestorage.app",
  messagingSenderId: "553343030027",
  appId: "1:553343030027:web:8edbe9bb0cbb40b203080e",
};

// تهيئة Firebase مع معالجة الأخطاء
let app;
let database;

try {
  // التأكد من وجود firebase في النطاق العام
  if (typeof firebase !== "undefined") {
    app = firebase.initializeApp(firebaseConfig);
    database = firebase.database();
    console.log("✅ Firebase initialized successfully");
  } else {
    console.error(
      "❌ Firebase SDK not loaded. تأكد من إضافة مكتبات Firebase في HTML",
    );
  }
} catch (error) {
  console.error("❌ Firebase initialization error:", error);
}

// ==================== دوال Firebase المبسطة ====================
const FirebaseDB = {
  // جلب جميع المستخدمين
  async getAllUsers() {
    try {
      if (!database) {
        console.warn(
          "⚠️ قاعدة البيانات غير مهيأة، استخدام localStorage كاحتياط",
        );
        return this.getLocalUsers();
      }
      const snapshot = await database.ref("users").once("value");
      return snapshot.val() ? Object.values(snapshot.val()) : [];
    } catch (error) {
      console.error("خطأ في جلب المستخدمين:", error);
      return this.getLocalUsers();
    }
  },

  // إنشاء مستخدم جديد
  async createUser(userData) {
    try {
      if (!database) {
        console.warn("⚠️ قاعدة البيانات غير مهيأة، حفظ في localStorage");
        return this.saveLocalUser(userData);
      }
      await database.ref(`users/${userData.id}`).set(userData);
      return true;
    } catch (error) {
      console.error("خطأ في إنشاء المستخدم:", error);
      return this.saveLocalUser(userData);
    }
  },

  // تحديث مستخدم
  async updateUser(userId, updates) {
    try {
      if (!database) {
        console.warn("⚠️ قاعدة البيانات غير مهيأة، تحديث في localStorage");
        return this.updateLocalUser(userId, updates);
      }
      await database.ref(`users/${userId}`).update(updates);
      return true;
    } catch (error) {
      console.error("خطأ في تحديث المستخدم:", error);
      return this.updateLocalUser(userId, updates);
    }
  },

  // حذف مستخدم
  async deleteUser(userId) {
    try {
      if (!database) {
        console.warn("⚠️ قاعدة البيانات غير مهيأة، حذف من localStorage");
        return this.deleteLocalUser(userId);
      }
      await database.ref(`users/${userId}`).remove();
      return true;
    } catch (error) {
      console.error("خطأ في حذف المستخدم:", error);
      return this.deleteLocalUser(userId);
    }
  },

  // إضافة سجل يومي
  async addDailyLog(logData) {
    try {
      if (!database) {
        console.warn("⚠️ قاعدة البيانات غير مهيأة، حفظ السجل محلياً");
        return this.saveLocalLog(logData);
      }
      await database.ref(`dailyLogs/${logData.userId}_${logData.day}`).set({
        ...logData,
        timestamp: new Date().toISOString(),
      });
      return true;
    } catch (error) {
      console.error("خطأ في تسجيل اليوم:", error);
      return this.saveLocalLog(logData);
    }
  },

  // جلب سجلات مستخدم
  async getUserLogs(userId) {
    try {
      if (!database) {
        console.warn("⚠️ قاعدة البيانات غير مهيأة، جلب من localStorage");
        return this.getLocalUserLogs(userId);
      }
      const snapshot = await database.ref("dailyLogs").once("value");
      if (!snapshot.val()) return [];
      const allLogs = snapshot.val();
      return Object.values(allLogs).filter((log) => log.userId === userId);
    } catch (error) {
      console.error("خطأ في جلب السجلات:", error);
      return this.getLocalUserLogs(userId);
    }
  },

  // جلب جميع السجلات
  async getAllLogs() {
    try {
      if (!database) {
        console.warn("⚠️ قاعدة البيانات غير مهيأة، جلب من localStorage");
        return this.getLocalLogs();
      }
      const snapshot = await database.ref("dailyLogs").once("value");
      return snapshot.val() ? Object.values(snapshot.val()) : [];
    } catch (error) {
      console.error("خطأ في جلب السجلات:", error);
      return this.getLocalLogs();
    }
  },

  // التحقق من اسم المستخدم
  async checkUserNameExists(name) {
    const users = await this.getAllUsers();
    return users.some((user) => user.name === name);
  },

  // البحث عن مستخدم
  async findUserByCredentials(name, password) {
    const users = await this.getAllUsers();
    return users.find((u) => u.name === name && u.password === password);
  },

  // التأكد من وجود المشرف
  async ensureAdmin() {
    const users = await this.getAllUsers();
    if (!users.some((u) => u.isAdmin)) {
      await this.createUser({
        id: 999,
        name: "المشرف",
        password: "admin123",
        grade: 0,
        totalPoints: 0,
        streak: 0,
        isAdmin: true,
        joinDate: new Date().toISOString(),
        lastActive: new Date().toISOString(),
      });
      console.log("✅ Admin account created");
    }
  },

  // ========== دوال احتياطية للتخزين المحلي ==========
  getLocalUsers() {
    return JSON.parse(localStorage.getItem("baraetan_users")) || [];
  },

  saveLocalUser(userData) {
    const users = this.getLocalUsers();
    users.push(userData);
    localStorage.setItem("baraetan_users", JSON.stringify(users));
    return true;
  },

  updateLocalUser(userId, updates) {
    const users = this.getLocalUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      localStorage.setItem("baraetan_users", JSON.stringify(users));
      return true;
    }
    return false;
  },

  deleteLocalUser(userId) {
    const users = this.getLocalUsers().filter((u) => u.id !== userId);
    localStorage.setItem("baraetan_users", JSON.stringify(users));
    return true;
  },

  saveLocalLog(logData) {
    const logs = JSON.parse(localStorage.getItem("baraetan_logs")) || [];
    logs.push(logData);
    localStorage.setItem("baraetan_logs", JSON.stringify(logs));
    return true;
  },

  getLocalUserLogs(userId) {
    const logs = JSON.parse(localStorage.getItem("baraetan_logs")) || [];
    return logs.filter((log) => log.userId === userId);
  },

  getLocalLogs() {
    return JSON.parse(localStorage.getItem("baraetan_logs")) || [];
  },
};

// ==================== المتغيرات العامة ====================
let currentUser = null;
let currentDay = 1;
let allUsers = [];
let allLogs = [];

// ==================== إخفاء شاشة البداية ====================
window.addEventListener("load", function () {
  setTimeout(() => {
    const splash = document.getElementById("splash-screen");
    if (splash) {
      splash.style.opacity = "0";
      setTimeout(() => {
        splash.style.display = "none";
      }, 500);
    }
  }, 1500);
});

// ==================== دوال التهيئة ====================
async function initializeApp() {
  try {
    showNotification("جاري تحميل البيانات...", "info");

    // جلب البيانات الأولية
    allUsers = await FirebaseDB.getAllUsers();
    allLogs = await FirebaseDB.getAllLogs();

    // التأكد من وجود المشرف
    await FirebaseDB.ensureAdmin();

    console.log("✅ Data loaded:", {
      users: allUsers.length,
      logs: allLogs.length,
    });
    showNotification("تم تحميل البيانات بنجاح", "success");

    // التحقق من المستخدم المتذكر
    checkRememberedUser();

    // تحديث عدد المستخدمين
    updateOnlineCount();
  } catch (error) {
    console.error("❌ Initialization error:", error);
    showNotification("حدث خطأ في تحميل البيانات", "error");
  }
}

// ==================== دوال المصادقة ====================
window.login = async function () {
  const name = document.getElementById("login-name").value.trim();
  const password = document.getElementById("login-password").value;
  const remember = document.getElementById("remember-me").checked;

  if (!name || !password) {
    showNotification("الرجاء إدخال اسم المستخدم وكلمة المرور", "error");
    return;
  }

  const user = await FirebaseDB.findUserByCredentials(name, password);

  if (user) {
    currentUser = user;

    // تحديث آخر نشاط
    await FirebaseDB.updateUser(user.id, {
      lastActive: new Date().toISOString(),
    });

    if (remember) {
      localStorage.setItem(
        "baraetan_remember",
        JSON.stringify({
          id: user.id,
          name: user.name,
        }),
      );
    }

    // إخفاء شاشة المصادقة وإظهار الشاشة المناسبة
    document.getElementById("auth-screen").style.display = "none";

    if (user.isAdmin) {
      document.getElementById("user-screen").style.display = "none";
      document.getElementById("admin-panel").classList.add("visible");
      await updateAdminPanel();
    } else {
      document.getElementById("user-screen").style.display = "block";
      document.getElementById("admin-panel").classList.remove("visible");

      // تحديث واجهة المستخدم
      updateUserUI(user);

      renderPrayers();
      renderSunan();
      renderDays();
      updateLeaderboard();
    }

    showNotification(`مرحباً ${user.name}`, "success");
  } else {
    showNotification("خطأ في اسم المستخدم أو كلمة المرور", "error");
  }
};

window.register = async function () {
  const name = document.getElementById("reg-name").value.trim();
  const password = document.getElementById("reg-password").value;
  const confirm = document.getElementById("reg-confirm").value;
  const grade = parseInt(document.getElementById("reg-grade").value);

  if (!name || !password || !confirm) {
    showNotification("الرجاء ملء جميع الحقول", "error");
    return;
  }

  if (password !== confirm) {
    showNotification("كلمة المرور غير متطابقة", "error");
    return;
  }

  if (password.length < 3) {
    showNotification("كلمة المرور قصيرة جداً", "error");
    return;
  }

  const exists = await FirebaseDB.checkUserNameExists(name);
  if (exists) {
    showNotification("هذا الاسم موجود مسبقاً", "error");
    return;
  }

  const newUser = {
    id: Date.now(),
    name: name,
    password: password,
    grade: grade,
    totalPoints: 0,
    streak: 0,
    isAdmin: false,
    joinDate: new Date().toISOString(),
    lastActive: new Date().toISOString(),
  };

  const success = await FirebaseDB.createUser(newUser);

  if (success) {
    showNotification("تم إنشاء الحساب بنجاح", "success");
    document.getElementById("tab-login").click();
    document.getElementById("login-name").value = name;
  } else {
    showNotification("حدث خطأ في إنشاء الحساب", "error");
  }
};

window.adminLogin = async function () {
  const password = prompt("أدخل كلمة مرور المشرف:");
  if (!password) return;

  const admin = await FirebaseDB.findUserByCredentials("المشرف", password);

  if (admin && admin.isAdmin) {
    currentUser = admin;

    document.getElementById("auth-screen").style.display = "none";
    document.getElementById("user-screen").style.display = "none";
    document.getElementById("admin-panel").classList.add("visible");

    await updateAdminPanel();
    showNotification("مرحباً أيها المشرف", "success");
  } else {
    showNotification("كلمة مرور المشرف غير صحيحة", "error");
  }
};

window.logout = function () {
  currentUser = null;
  localStorage.removeItem("baraetan_remember");

  document.getElementById("auth-screen").style.display = "flex";
  document.getElementById("user-screen").style.display = "none";
  document.getElementById("admin-panel").classList.remove("visible");

  showNotification("تم تسجيل الخروج بنجاح", "info");
};

// ==================== دوال واجهة المستخدم ====================
function updateUserUI(user) {
  document.getElementById("display-name").textContent = user.name;
  document.getElementById("user-avatar").textContent =
    user.name[0].toUpperCase();
  document.getElementById("total-points").textContent =
    (user.totalPoints || 0) + " نقطة";
  document.getElementById("streak-count").textContent = user.streak || 0;

  const gradeText =
    {
      10: "أول ثانوي",
      11: "ثاني ثانوي",
      12: "ثالث ثانوي",
    }[user.grade] || "أول ثانوي";

  document.getElementById("display-grade").textContent = gradeText;
}

// ==================== دوال المهام ====================
function renderPrayers() {
  const prayers = [
    { id: "fajr", name: "الفجر", points: 10 },
    { id: "dhuhr", name: "الظهر", points: 10 },
    { id: "asr", name: "العصر", points: 10 },
    { id: "maghrib", name: "المغرب", points: 10 },
    { id: "ishaa", name: "العشاء", points: 10 },
  ];

  const container = document.getElementById("prayers-container");
  if (!container) return;

  container.innerHTML = "";

  prayers.forEach((prayer) => {
    const div = document.createElement("div");
    div.className = "prayer-item";
    div.innerHTML = `
      <input type="checkbox" id="prayer-${prayer.id}" onchange="updatePoints()">
      <span class="prayer-name">${prayer.name}</span>
      <span class="prayer-points">${prayer.points}</span>
    `;
    container.appendChild(div);
  });
}

function renderSunan() {
  const sunan = [
    { id: "sunnah-fajr", name: "سنة الفجر", points: 5 },
    { id: "sunnah-dhuhr-qabl", name: "سنة الظهر القبلية", points: 5 },
    { id: "sunnah-dhuhr-baad", name: "سنة الظهر البعدية", points: 5 },
    { id: "sunnah-asr", name: "سنة العصر", points: 5 },
    { id: "sunnah-maghrib", name: "سنة المغرب", points: 5 },
    { id: "sunnah-ishaa", name: "سنة العشاء", points: 5 },
  ];

  const container = document.getElementById("sunan-container");
  if (!container) return;

  container.innerHTML = "";

  sunan.forEach((sunnah) => {
    const div = document.createElement("div");
    div.className = "prayer-item";
    div.innerHTML = `
      <input type="checkbox" id="${sunnah.id}" onchange="updatePoints()">
      <span class="prayer-name">${sunnah.name}</span>
      <span class="prayer-points">${sunnah.points}</span>
    `;
    container.appendChild(div);
  });
}

window.updatePoints = async function () {
  if (!currentUser || currentUser.isAdmin) return;

  let totalPoints = 0;
  let tasksCompleted = 0;
  const totalTasks = 35;

  // الصلوات الخمس
  const prayers = ["fajr", "dhuhr", "asr", "maghrib", "ishaa"];
  prayers.forEach((prayer) => {
    if (document.getElementById(`prayer-${prayer}`)?.checked) {
      totalPoints += 10;
      tasksCompleted++;
    }
  });

  // السنن الرواتب
  const sunan = [
    "sunnah-fajr",
    "sunnah-dhuhr-qabl",
    "sunnah-dhuhr-baad",
    "sunnah-asr",
    "sunnah-maghrib",
    "sunnah-ishaa",
  ];
  sunan.forEach((sunnah) => {
    if (document.getElementById(sunnah)?.checked) {
      totalPoints += 5;
      tasksCompleted++;
    }
  });

  // صلاة الجماعة
  const jamaaPrayers = [
    "prayer-jamaa-fajr",
    "prayer-jamaa-dhuhr",
    "prayer-jamaa-asr",
    "prayer-jamaa-maghrib",
    "prayer-jamaa-ishaa",
  ];
  jamaaPrayers.forEach((jamaa) => {
    if (document.getElementById(jamaa)?.checked) {
      totalPoints += 10;
      tasksCompleted++;
    }
  });

  // التراويح والقيام
  if (document.getElementById("prayer-taraweeh")?.checked) {
    totalPoints += 30;
    tasksCompleted++;
  }
  if (document.getElementById("prayer-qiyam")?.checked) {
    totalPoints += 25;
    tasksCompleted++;
  }
  if (document.getElementById("prayer-witr")?.checked) {
    totalPoints += 15;
    tasksCompleted++;
  }
  if (document.getElementById("prayer-duha")?.checked) {
    totalPoints += 10;
    tasksCompleted++;
  }

  // الأذكار
  const morning = parseInt(
    document.getElementById("morning-counter")?.value || 0,
  );
  const evening = parseInt(
    document.getElementById("evening-counter")?.value || 0,
  );
  const sleep = parseInt(document.getElementById("sleep-counter")?.value || 0);
  const wake = parseInt(document.getElementById("wake-counter")?.value || 0);
  const istighfar = parseInt(
    document.getElementById("istighfar-counter")?.value || 0,
  );

  totalPoints += (morning + evening + sleep + wake) * 2;
  totalPoints += Math.floor(istighfar / 10) * 2;

  if (morning > 0) tasksCompleted++;
  if (evening > 0) tasksCompleted++;
  if (sleep > 0) tasksCompleted++;
  if (wake > 0) tasksCompleted++;
  if (istighfar > 0) tasksCompleted++;

  // القرآن
  const quran = parseInt(document.getElementById("quran-counter")?.value || 0);
  totalPoints += quran * 5;
  if (quran > 0) tasksCompleted++;
  if (document.getElementById("quran-khatma")?.checked) {
    totalPoints += 100;
    tasksCompleted++;
  }

  // الفرائض
  if (document.getElementById("fard-siyam")?.checked) {
    totalPoints += 20;
    tasksCompleted++;
  }
  if (document.getElementById("fard-parents")?.checked) {
    totalPoints += 15;
    tasksCompleted++;
  }
  if (document.getElementById("fard-sadaqa")?.checked) {
    totalPoints += 10;
    tasksCompleted++;
  }

  // تحديث العرض
  document.getElementById("total-points").textContent = totalPoints + " نقطة";

  const progress = Math.round((tasksCompleted / totalTasks) * 100);
  document.getElementById("daily-progress-percentage").textContent =
    progress + "%";
  document.getElementById("daily-progress-bar").style.width = progress + "%";

  // حفظ النقاط في Firebase
  await FirebaseDB.updateUser(currentUser.id, {
    totalPoints: totalPoints,
    lastActive: new Date().toISOString(),
  });

  if (progress >= 80) {
    await checkDayCompletion(totalPoints);
  }

  updateLeaderboard();
};

window.updateCounter = function (counterId, change) {
  const counter = document.getElementById(`${counterId}-counter`);
  if (counter) {
    let newValue = parseInt(counter.value) + change;
    const min = parseInt(counter.min);
    const max = parseInt(counter.max);

    if (newValue >= min && newValue <= max) {
      counter.value = newValue;
      updatePoints();
    }
  }
};

async function checkDayCompletion(points) {
  if (!currentUser) return;

  const today = currentDay;
  const userLogs = await FirebaseDB.getUserLogs(currentUser.id);
  const existingLog = userLogs.find((log) => log.day === today);

  if (!existingLog && points > 0) {
    await FirebaseDB.addDailyLog({
      userId: currentUser.id,
      userName: currentUser.name,
      day: today,
      points: points,
      completed: true,
    });

    // تحديث streak
    const newStreak = (currentUser.streak || 0) + 1;
    await FirebaseDB.updateUser(currentUser.id, {
      streak: newStreak,
    });

    document.getElementById("streak-count").textContent = newStreak;

    showNotification("🎉 مبروك! أكملت يومك بنجاح", "success");
    showConfetti();
  }
}

// ==================== دوال أيام رمضان ====================
function renderDays() {
  const grid = document.getElementById("days-grid-enhanced");
  if (!grid || !currentUser) return;

  grid.innerHTML = "";

  for (let i = 1; i <= 30; i++) {
    const card = document.createElement("div");
    card.className = "day-card";

    if (i === currentDay) {
      card.classList.add("active");
    } else if (i < currentDay) {
      const log = allLogs.find(
        (l) => l.userId === currentUser?.id && l.day === i,
      );
      if (log) {
        card.classList.add("completed");
      }
    } else {
      card.classList.add("locked");
    }

    card.innerHTML = `
      <span class="day-number">${i}</span>
      <span class="day-status">${getDayStatus(i)}</span>
    `;

    card.onclick = () => {
      if (i <= currentDay) {
        currentDay = i;
        renderDays();
        showNotification(`تم الانتقال إلى اليوم ${i}`, "info");
      }
    };

    grid.appendChild(card);
  }

  document.getElementById("current-day").textContent = currentDay;
}

function getDayStatus(day) {
  if (!currentUser || currentUser.isAdmin) return "";
  if (day === currentDay) return "اليوم";
  if (day < currentDay) {
    const log = allLogs.find(
      (l) => l.userId === currentUser.id && l.day === day,
    );
    return log ? "✅" : "❌";
  }
  return "🔒";
}

// ==================== دوال لوحة الصدارة ====================
window.filterLeaderboard = function (grade) {
  document.querySelectorAll(".leaderboard-tab").forEach((tab) => {
    tab.classList.remove("active");
  });
  event.target.classList.add("active");
  updateLeaderboard(grade);
};

function updateLeaderboard(filterGrade = "all") {
  const container = document.getElementById("leaderboard-container");
  if (!container) return;

  let filtered = allUsers.filter((u) => !u.isAdmin);

  if (filterGrade !== "all") {
    filtered = filtered.filter((u) => u.grade === parseInt(filterGrade));
  }

  filtered.sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px; color: var(--text-muted);">
        <i class="fas fa-users" style="font-size: 3rem; margin-bottom: 20px;"></i>
        <p>لا يوجد مشاركين</p>
      </div>
    `;
    return;
  }

  container.innerHTML = "";

  filtered.slice(0, 20).forEach((user, index) => {
    const item = document.createElement("div");
    item.className = "leaderboard-item-enhanced";

    let rankClass = "";
    if (index === 0) rankClass = "rank-1";
    else if (index === 1) rankClass = "rank-2";
    else if (index === 2) rankClass = "rank-3";

    const gradeText =
      {
        10: "أول ثانوي",
        11: "ثاني ثانوي",
        12: "ثالث ثانوي",
      }[user.grade] || "";

    if (currentUser && user.id === currentUser.id) {
      item.style.border = "2px solid var(--primary)";
    }

    item.innerHTML = `
      <div class="rank-badge ${rankClass}">${index + 1}</div>
      <div class="leaderboard-avatar">${user.name[0].toUpperCase()}</div>
      <div class="leaderboard-info">
        <div class="leaderboard-name">${user.name}</div>
        <div class="leaderboard-grade">${gradeText}</div>
      </div>
      <div class="leaderboard-stats">
        <div class="stat-item">
          <div class="stat-value">${user.totalPoints || 0}</div>
          <div class="stat-label">نقطة</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${user.streak || 0}</div>
          <div class="stat-label">🔥</div>
        </div>
      </div>
    `;

    container.appendChild(item);
  });
}

function updateOnlineCount() {
  const countElement = document.getElementById("online-count");
  if (countElement) {
    countElement.textContent = allUsers.filter((u) => !u.isAdmin).length;
  }
}

// ==================== دوال لوحة المشرف ====================
async function updateAdminPanel() {
  if (!currentUser?.isAdmin) return;

  const students = allUsers.filter((u) => !u.isAdmin);
  const today = currentDay;
  const todayLogs = allLogs.filter((l) => l.day === today);

  // إحصائيات عامة
  const totalUsers = students.length;
  const activeToday = todayLogs.length;
  const totalPoints = students.reduce(
    (sum, u) => sum + (u.totalPoints || 0),
    0,
  );
  const avgPoints = totalUsers ? Math.round(totalPoints / totalUsers) : 0;
  const totalStreak = students.reduce((sum, u) => sum + (u.streak || 0), 0);
  const topPoints = Math.max(...students.map((u) => u.totalPoints || 0), 0);

  // إحصائيات المراحل
  const grade10 = students.filter((u) => u.grade === 10).length;
  const grade11 = students.filter((u) => u.grade === 11).length;
  const grade12 = students.filter((u) => u.grade === 12).length;

  // نسبة الإنجاز
  const completionRate = totalUsers
    ? Math.round((activeToday / totalUsers) * 100)
    : 0;

  // تحديث البطاقات
  document.getElementById("stat-total-users").textContent = totalUsers;
  document.getElementById("stat-active-today").textContent = activeToday;
  document.getElementById("stat-total-points").textContent = totalPoints;
  document.getElementById("stat-avg-points").textContent = avgPoints;
  document.getElementById("stat-total-streak").textContent = totalStreak;
  document.getElementById("stat-top-points").textContent = topPoints;
  document.getElementById("stat-grade10").textContent = grade10;
  document.getElementById("stat-grade11").textContent = grade11;
  document.getElementById("stat-grade12").textContent = grade12;
  document.getElementById("stat-completion-rate").textContent =
    completionRate + "%";

  renderDataTable(students, todayLogs);
}

function renderDataTable(students, todayLogs) {
  const tbody = document.getElementById("table-body");
  if (!tbody) return;

  const searchTerm =
    document.getElementById("search-user")?.value.toLowerCase() || "";
  const gradeFilter = document.getElementById("filter-grade")?.value || "all";

  let filtered = students;

  if (gradeFilter !== "all") {
    filtered = filtered.filter((u) => u.grade === parseInt(gradeFilter));
  }

  if (searchTerm) {
    filtered = filtered.filter((u) =>
      u.name.toLowerCase().includes(searchTerm),
    );
  }

  filtered.sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));

  tbody.innerHTML = "";

  filtered.forEach((user, index) => {
    const row = document.createElement("tr");

    const joinDate = user.joinDate
      ? new Date(user.joinDate).toLocaleDateString("ar-SA")
      : "غير محدد";
    const lastActive = user.lastActive
      ? new Date(user.lastActive).toLocaleDateString("ar-SA")
      : "غير معروف";
    const todayStatus = todayLogs.some((l) => l.userId === user.id)
      ? "✅"
      : "❌";

    const gradeText =
      {
        10: '<span class="grade-badge">أول ثانوي</span>',
        11: '<span class="grade-badge">ثاني ثانوي</span>',
        12: '<span class="grade-badge">ثالث ثانوي</span>',
      }[user.grade] || "";

    row.innerHTML = `
      <td>${index + 1}</td>
      <td><strong>${user.name}</strong></td>
      <td>${gradeText}</td>
      <td>${joinDate}</td>
      <td><strong style="color: var(--primary);">${user.totalPoints || 0}</strong></td>
      <td><span class="streak-badge">${user.streak || 0} 🔥</span></td>
      <td>${lastActive}</td>
      <td style="font-size: 1.2rem;">${todayStatus}</td>
      <td>
        <button class="delete-user-btn" onclick="deleteUser(${user.id})">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `;

    tbody.appendChild(row);
  });
}

window.filterTable = function () {
  if (currentUser?.isAdmin) {
    updateAdminPanel();
  }
};

window.deleteUser = async function (userId) {
  if (!confirm("هل أنت متأكد من حذف هذا المستخدم؟")) return;

  const success = await FirebaseDB.deleteUser(userId);

  if (success) {
    allUsers = allUsers.filter((u) => u.id !== userId);
    allLogs = allLogs.filter((l) => l.userId !== userId);
    showNotification("تم حذف المستخدم بنجاح", "success");
    updateAdminPanel();
  } else {
    showNotification("حدث خطأ في حذف المستخدم", "error");
  }
};

// ==================== دوال تصدير Excel ====================
window.exportToExcel = function () {
  const students = allUsers.filter((u) => !u.isAdmin);

  const data = [];

  data.push(["تقرير برائتان - " + new Date().toLocaleDateString("ar-SA")]);
  data.push([]);

  const totalUsers = students.length;
  const totalPoints = students.reduce(
    (sum, u) => sum + (u.totalPoints || 0),
    0,
  );
  const activeToday = allLogs.filter((l) => l.day === currentDay).length;

  data.push(["إحصائيات عامة"]);
  data.push(["إجمالي المستخدمين", totalUsers]);
  data.push(["إجمالي النقاط", totalPoints]);
  data.push(["نشط اليوم", activeToday]);
  data.push([]);

  data.push(["قائمة المستخدمين"]);
  data.push([
    "#",
    "الاسم",
    "المرحلة",
    "تاريخ التسجيل",
    "النقاط",
    "أيام الالتزام",
    "آخر نشاط",
    "حالة اليوم",
  ]);

  students.sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));

  students.forEach((user, index) => {
    const gradeText =
      {
        10: "أول ثانوي",
        11: "ثاني ثانوي",
        12: "ثالث ثانوي",
      }[user.grade] || "";

    const joinDate = user.joinDate
      ? new Date(user.joinDate).toLocaleDateString("ar-SA")
      : "";
    const lastActive = user.lastActive
      ? new Date(user.lastActive).toLocaleDateString("ar-SA")
      : "";
    const todayStatus = allLogs.some(
      (l) => l.userId === user.id && l.day === currentDay,
    )
      ? "نعم"
      : "لا";

    data.push([
      index + 1,
      user.name,
      gradeText,
      joinDate,
      user.totalPoints || 0,
      user.streak || 0,
      lastActive,
      todayStatus,
    ]);
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "تقرير برائتان");
  XLSX.writeFile(
    wb,
    `تقرير_برائتان_${new Date().toLocaleDateString("ar-SA")}.xlsx`,
  );

  showNotification("تم تصدير التقرير بنجاح", "success");
};

// ==================== دوال مساعدة ====================
function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.innerHTML = `<span>${message}</span>`;
  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 3000);
}

function showConfetti() {
  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      const confetti = document.createElement("div");
      confetti.style.cssText = `
        position: fixed;
        top: -10px;
        left: ${Math.random() * 100}%;
        width: 8px;
        height: 8px;
        background: hsl(${Math.random() * 360}, 100%, 50%);
        transform: rotate(${Math.random() * 360}deg);
        z-index: 10001;
        animation: confettiFall ${Math.random() * 2 + 2}s linear;
      `;

      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), 4000);
    }, i * 50);
  }
}

// إضافة أنماط حركة confetti
const style = document.createElement("style");
style.textContent = `
  @keyframes confettiFall {
    0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
    100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
  }
`;
document.head.appendChild(style);

// ==================== دوال التبويبات ====================
document.getElementById("tab-login")?.addEventListener("click", function () {
  document
    .querySelectorAll(".auth-tab")
    .forEach((t) => t.classList.remove("active"));
  this.classList.add("active");
  document.getElementById("login-form").style.display = "block";
  document.getElementById("register-form").style.display = "none";
});

document.getElementById("tab-register")?.addEventListener("click", function () {
  document
    .querySelectorAll(".auth-tab")
    .forEach((t) => t.classList.remove("active"));
  this.classList.add("active");
  document.getElementById("login-form").style.display = "none";
  document.getElementById("register-form").style.display = "block";
});

// ==================== التحقق من المستخدم المتذكر ====================
async function checkRememberedUser() {
  const remembered = localStorage.getItem("baraetan_remember");
  if (remembered) {
    try {
      const userData = JSON.parse(remembered);
      setTimeout(() => {
        document.getElementById("login-name").value = userData.name;
        document.getElementById("remember-me").checked = true;
      }, 2100);
    } catch (e) {}
  }
}

// ==================== بدء التطبيق ====================
initializeApp();
setInterval(updateOnlineCount, 1000);
