
/* =========================================
   MEDIALERT 2.0
   Medicine Management & Reminder System
========================================= */

// 1. GET HTML ELEMENTS

const authPage = document.getElementById("authPage");
const mainApp = document.getElementById("mainApp");

const loginBox = document.getElementById("loginBox");
const signupBox = document.getElementById("signupBox");
const resetBox = document.getElementById("resetBox");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const resetForm = document.getElementById("resetForm");

const medicineForm = document.getElementById("medicineForm");
const familyForm = document.getElementById("familyForm");
const profileForm = document.getElementById("profileForm");

const medicineList = document.getElementById("medicineList");
const familyList = document.getElementById("familyList");
const dailySchedule = document.getElementById("dailySchedule");
const historyList = document.getElementById("historyList");

const alarmSection = document.getElementById("alarmSection");
const alarmMedicineName = document.getElementById("alarmMedicineName");


// 2. DATA STORAGE

let medicines = JSON.parse(localStorage.getItem("medialertMedicines")) || [];
let history = JSON.parse(localStorage.getItem("medialertHistory")) || [];
let family = JSON.parse(localStorage.getItem("medialertFamily")) || [];

let currentUser = JSON.parse(sessionStorage.getItem("medialertUser")) || null;

let activeAlarm = null;
let alarmInterval = null;
let reminderChecker = null;
let audioContext = null;


// 3. SAVE DATA

function saveData() {
    localStorage.setItem("medialertMedicines", JSON.stringify(medicines));
    localStorage.setItem("medialertHistory", JSON.stringify(history));
    localStorage.setItem("medialertFamily", JSON.stringify(family));
}


// 4. AUTHENTICATION PAGE NAVIGATION
// Demo-only sign-in. Real authentication will use Firebase later.

document.getElementById("showSignup").addEventListener("click", function(event) {
    event.preventDefault();

    loginBox.hidden = true;
    signupBox.hidden = false;
    resetBox.hidden = true;
});

document.getElementById("showLogin").addEventListener("click", function(event) {
    event.preventDefault();

    signupBox.hidden = true;
    loginBox.hidden = false;
    resetBox.hidden = true;
});

document.getElementById("forgotPasswordLink").addEventListener("click", function(event) {
    event.preventDefault();

    loginBox.hidden = true;
    signupBox.hidden = true;
    resetBox.hidden = false;
});

document.getElementById("backToLogin").addEventListener("click", function(event) {
    event.preventDefault();

    resetBox.hidden = true;
    loginBox.hidden = false;
});

function openMainApp() {
    authPage.hidden = true;
    mainApp.hidden = false;

    loadProfile();
    renderAll();
    startReminderChecker();
}

function openAuthPage() {
    mainApp.hidden = true;
    authPage.hidden = false;
}


// 5. DEMO SIGNUP

signupForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();

    const password = document.getElementById("signupPassword").value;

    if (password.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
    }

    // This is only a local demonstration, not secure authentication.
    currentUser = {
        name: name,
        email: email,
        phone: ""
    };

    sessionStorage.setItem("medialertUser", JSON.stringify(currentUser));

    alert("Demo account created successfully!");

    signupForm.reset();
    openMainApp();
});


// 6. DEMO LOGIN

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();

    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        alert("Please enter your email and password.");
        return;
    }

    // Real account verification will be added with Firebase.
    currentUser = {
        name: email.split("@")[0],
        email: email,
        phone: ""
    };

    sessionStorage.setItem("medialertUser", JSON.stringify(currentUser));

    loginForm.reset();
    openMainApp();
});


// 7. PASSWORD RESET PLACEHOLDER

resetForm.addEventListener("submit", function(event) {
    event.preventDefault();

    alert("Password reset email will be available after Firebase setup.");
});


// 8. LOGOUT

document.getElementById("logoutBtn").addEventListener("click", function() {
    if (!confirm("Are you sure you want to logout?")) return;

    stopAlarm();

    sessionStorage.removeItem("medialertUser");
    currentUser = null;

    if (reminderChecker) {
        clearInterval(reminderChecker);
        reminderChecker = null;
    }

    openAuthPage();
});


// 9. ADD MEDICINE

medicineForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("medicineName").value.trim();
    const dosage = document.getElementById("medicineDosage").value.trim();
    const instructions = document.getElementById("medicineInstructions").value.trim();
    const time = document.getElementById("medicineTime").value;
    const startDate = document.getElementById("medicineStartDate").value;
    const endDate = document.getElementById("medicineEndDate").value;

    if (!name || !dosage || !time || !startDate) {
        alert("Please fill all required medicine details.");
        return;
    }

    if (endDate && endDate < startDate) {
        alert("End date cannot be before start date.");
        return;
    }

    const medicine = {
        id: Date.now().toString(),
        name: name,
        dosage: dosage,
        instructions: instructions,
        time: time,
        startDate: startDate,
        endDate: endDate,
        active: true
    };

    medicines.push(medicine);

    saveData();
    medicineForm.reset();

    renderAll();

    alert("Medicine added successfully!");
});


// 10. DISPLAY MEDICINES

function renderMedicines() {
    medicineList.innerHTML = "";

    if (medicines.length === 0) {
        medicineList.innerHTML = "<p>No medicines added yet.</p>";
        return;
    }

    medicines.forEach(function(medicine) {
        const card = document.createElement("div");

        card.className = "medicine-card";

        const title = document.createElement("h3");
        title.textContent = medicine.name;

        const dosage = document.createElement("p");
        dosage.textContent = "Dosage: " + medicine.dosage;

        const time = document.createElement("p");
        time.textContent = "Reminder: " + medicine.time;

        const instructions = document.createElement("p");
        instructions.textContent = "Instructions: " + (medicine.instructions || "Not specified");

        const status = document.createElement("p");
        status.textContent = medicine.active ? "Status: Active" : "Status: Inactive";

        const toggleButton = document.createElement("button");
        toggleButton.textContent = medicine.active ? "Deactivate" : "Activate";

        toggleButton.addEventListener("click", function() {
            medicine.active = !medicine.active;
            saveData();
            renderAll();
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.style.background = "#d94b4b";

        deleteButton.addEventListener("click", function() {
            if (!confirm("Delete this medicine?")) return;

            medicines = medicines.filter(function(item) {
                return item.id !== medicine.id;
            });

            saveData();
            renderAll();
        });

        card.appendChild(title);
        card.appendChild(dosage);
        card.appendChild(time);
        card.appendChild(instructions);
        card.appendChild(status);
        card.appendChild(toggleButton);
        card.appendChild(deleteButton);

        medicineList.appendChild(card);
    });
}


// 11. DAILY DOSE RECORDS

function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

function getDoseRecord(medicine) {
    const today = getToday();

    return history.find(function(record) {
        return record.medicineId === medicine.id &&
               record.date === today;
    });
}

function createDoseRecord(medicine) {
    const today = getToday();

    let record = getDoseRecord(medicine);

    if (!record) {
        record = {
            id: medicine.id + "_" + today,
            medicineId: medicine.id,
            medicine: medicine.name,
            dosage: medicine.dosage,
            time: medicine.time,
            date: today,
            status: "Pending",
            alertSent: false
        };

        history.push(record);
        saveData();
    }

    return record;
}


// 12. DISPLAY DAILY SCHEDULE

function renderSchedule() {
    dailySchedule.innerHTML = "";

    const today = getToday();

    const activeMedicines = medicines.filter(function(medicine) {
        return medicine.active &&
               medicine.startDate <= today &&
               (!medicine.endDate || medicine.endDate >= today);
    });

    if (activeMedicines.length === 0) {
        dailySchedule.innerHTML =
            '<tr><td colspan="5">No reminders available.</td></tr>';
        return;
    }

    activeMedicines.forEach(function(medicine) {
        const record = createDoseRecord(medicine);

        const row = document.createElement("tr");

        const values = [
            medicine.name,
            medicine.dosage,
            medicine.time,
            record.status
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        if (record.status === "Pending") {
            const button = document.createElement("button");

            button.textContent = "Mark as Taken";

            button.addEventListener("click", function() {
                markAsTaken(record.id);
            });

            actionCell.appendChild(button);
        } else {
            actionCell.textContent = "Completed";
        }

        row.appendChild(actionCell);
        dailySchedule.appendChild(row);
    });
}


// 13. MARK MEDICINE AS TAKEN

function markAsTaken(recordId) {
    const record = history.find(function(item) {
        return item.id === recordId;
    });

    if (!record || record.status !== "Pending") return;

    record.status = "Taken";

    if (activeAlarm === recordId) {
        stopAlarm();
    }

    saveData();
    renderAll();

    alert("Medicine marked as taken!");
}


// 14. MEDICINE HISTORY

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML =
            '<tr><td colspan="5">No history available.</td></tr>';
        return;
    }

    const sortedHistory = [...history].sort(function(a, b) {
        return b.date.localeCompare(a.date) || b.time.localeCompare(a.time);
    });

    sortedHistory.forEach(function(record) {
        const row = document.createElement("tr");

        [
            record.medicine,
            record.dosage,
            record.date,
            record.time,
            record.status
        ].forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        historyList.appendChild(row);
    });
}


// 15. DASHBOARD COUNTS

function updateDashboard() {
    const today = getToday();

    const activeCount = medicines.filter(function(medicine) {
        return medicine.active &&
               medicine.startDate <= today &&
               (!medicine.endDate || medicine.endDate >= today);
    }).length;

    const todayRecords = history.filter(function(record) {
        return record.date === today;
    });

    document.getElementById("totalMedicines").textContent =
        activeCount;

    document.getElementById("todayReminders").textContent =
        todayRecords.length;

    document.getElementById("medicinesTaken").textContent =
        todayRecords.filter(function(record) {
            return record.status === "Taken";
        }).length;

    document.getElementById("missedDoses").textContent =
        todayRecords.filter(function(record) {
            return record.status === "Missed";
        }).length;
}


// 16. BROWSER NOTIFICATIONS

async function requestNotificationPermission() {
    if (!("Notification" in window)) {
        alert("This browser does not support notifications.");
        return;
    }

    if (Notification.permission === "default") {
        await Notification.requestPermission();
    }

    if (Notification.permission === "granted") {
        alert("Browser notifications enabled!");
    } else {
        alert("Please allow notifications in your browser settings.");
    }
}

document.addEventListener("click", function(event) {
    if (event.target.closest("#enableNotifications")) {
        requestNotificationPermission();
    }
});


// 17. SHOW MEDICINE NOTIFICATION

function showMedicineNotification(record) {
    if ("Notification" in window && Notification.permission === "granted") {
        new Notification("MediAlert - Medicine Reminder", {
            body: "Time for " + record.medicine + " (" + record.dosage + ")",
            icon: "https://cdn-icons-png.flaticon.com/512/822/822143.png"
        });
    }
}


// 18. ALARM SOUND

function playAlarmSound() {
    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!audioContext) {
            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = 880;

        gain.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.6
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.6);

    } catch (error) {
        console.error("Alarm sound error:", error);
    }
}


// 19. START ALARM

function startAlarm(record) {
    if (activeAlarm === record.id) return;

    stopAlarm();

    activeAlarm = record.id;

    alarmSection.hidden = false;

    alarmMedicineName.textContent =
        "Time for " + record.medicine + " - " + record.dosage;

    playAlarmSound();

    alarmInterval = setInterval(function() {
        if (activeAlarm) {
            playAlarmSound();
        }
    }, 3000);

    showMedicineNotification(record);
}


// 20. STOP ALARM

function stopAlarm() {
    if (alarmInterval) {
        clearInterval(alarmInterval);
        alarmInterval = null;
    }

    activeAlarm = null;
    alarmSection.hidden = true;
}

document.getElementById("stopAlarmBtn").addEventListener("click", function() {
    stopAlarm();
});

document.getElementById("alarmTakenBtn").addEventListener("click", function() {
    if (activeAlarm) {
        markAsTaken(activeAlarm);
    }
});


// 21. REMINDER CHECKER

function checkReminders() {
    const now = new Date();
    const today = getToday();

    medicines.forEach(function(medicine) {
        if (!medicine.active ||
            medicine.startDate > today ||
            (medicine.endDate && medicine.endDate < today)) {
            return;
        }

        const record = createDoseRecord(medicine);

        if (record.status !== "Pending") return;

        const [hours, minutes] = medicine.time.split(":").map(Number);

        const scheduled = new Date();
        scheduled.setHours(hours, minutes, 0, 0);

        const difference = now.getTime() - scheduled.getTime();

        if (difference >= 0 && difference < 60000) {
            startAlarm(record);
        }

        // 15-minute grace period
        if (difference >= 15 * 60 * 1000) {
            record.status = "Missed";
            stopAlarm();
            saveData();
        }
    });

    renderAll();
}

function startReminderChecker() {
    if (reminderChecker) return;

    checkReminders();

    reminderChecker = setInterval(checkReminders, 5000);
}


// 22. FAMILY CONTACTS

familyForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("familyName").value.trim();
    const email = document.getElementById("familyEmail").value.trim();
    const phone = document.getElementById("familyPhone").value.trim();

    if (!document.getElementById("familyConsent").checked) {
        alert("Please confirm contact permission.");
        return;
    }

    family.push({
        id: Date.now().toString(),
        name: name,
        email: email,
        phone: phone
    });

    saveData();
    familyForm.reset();
    renderFamily();

    alert("Family contact saved on this browser.");
});

function renderFamily() {
    familyList.innerHTML = "";

    if (family.length === 0) {
        familyList.innerHTML = "<p>No family contacts added.</p>";
        return;
    }

    family.forEach(function(contact) {
        const card = document.createElement("div");

        const details = document.createElement("p");
        details.textContent =
            contact.name + " | " + contact.email +
            (contact.phone ? " | " + contact.phone : "");

        const button = document.createElement("button");
        button.textContent = "Remove";
        button.style.background = "#d94b4b";

        button.addEventListener("click", function() {
            family = family.filter(function(item) {
                return item.id !== contact.id;
            });

            saveData();
            renderFamily();
        });

        card.appendChild(details);
        card.appendChild(button);

        familyList.appendChild(card);
    });
}


// 23. PROFILE

function loadProfile() {
    if (!currentUser) return;

    document.getElementById("profileName").value =
        currentUser.name || "";

    document.getElementById("profileEmail").value =
        currentUser.email || "";

    document.getElementById("profilePhone").value =
        currentUser.phone || "";
}

profileForm.addEventListener("submit", function(event) {
    event.preventDefault();

    if (!currentUser) return;

    currentUser.name =
        document.getElementById("profileName").value.trim();

    currentUser.phone =
        document.getElementById("profilePhone").value.trim();

    sessionStorage.setItem("medialertUser", JSON.stringify(currentUser));

    alert("Profile updated successfully!");
});


// 24. RENDER EVERYTHING

function renderAll() {
    renderMedicines();
    renderSchedule();
    renderHistory();
    renderFamily();
    updateDashboard();
}


// 25. INITIAL STARTUP

if (currentUser) {
    openMainApp();
} else {
    openAuthPage();
}


/* =====================================
   REGISTER MEDIALERT SERVICE WORKER
===================================== */

if ("serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
        try {
            const registration =
                await navigator.serviceWorker.register("./sw.js");

            console.log(
                "MediAlert Service Worker Registered:",
                registration.scope
            );

        } catch (error) {
            console.error(
                "Service Worker Registration Failed:",
                error
            );
        }
    });
}


/* MEDIALERT - ACTUAL NOTIFICATION TEST */

document.addEventListener("click", async function (event) {

    const button = event.target.closest("#enableNotifications");

    if (!button) return;

    try {
        if (!("Notification" in window)) {
            alert("Browser does not support notifications.");
            return;
        }

        if (Notification.permission !== "granted") {
            const permission = await Notification.requestPermission();

            if (permission !== "granted") {
                alert("Notification permission not granted.");
                return;
            }
        }

        const registration = await navigator.serviceWorker.ready;

        await registration.showNotification(
            "MediAlert Test Notification",
            {
                body: "Success! Your medicine notification system is working.",
                tag: "medialert-test"
            }
        );

    } catch (error) {
        console.error("Notification Error:", error);
        alert("Notification failed. Check Console.");
    }
});
