
// ==========================================
// PAANI ALERT - KARACHI WATER MANAGEMENT
// Complete Application JavaScript
// ==========================================

// ------------------------------------------
// 1. LOCAL STORAGE HELPERS
// ------------------------------------------

function getData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch {
        return false;
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showMessage(elementId, message, type = "success") {
    const element = document.getElementById(elementId);
    if (!element) return;

    element.textContent = message;
    element.className = `form-message ${type}`;
}

function todayKey() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// ------------------------------------------
// 2. PAGE NAVIGATION
// ------------------------------------------

const navLinksContainer = document.getElementById("navLinks");
const menuToggle = document.getElementById("menuToggle");

function showPage(pageId) {
    const target = document.getElementById(pageId);

    if (!target || !target.classList.contains("page-section")) return;

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    navLinksContainer?.classList.remove("open");

    if (menuToggle) {
        menuToggle.setAttribute("aria-expanded", "false");
    }

    history.replaceState(null, "", `#${pageId}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });
});

menuToggle?.addEventListener("click", () => {
    const isOpen = navLinksContainer.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

window.addEventListener("popstate", () => {
    const page = location.hash.replace("#", "") || "home";
    showPage(page);
});

const initialPage = location.hash.replace("#", "");
if (initialPage && document.getElementById(initialPage)?.classList.contains("page-section")) {
    showPage(initialPage);
}

// ------------------------------------------
// 3. AREA AVAILABILITY
// ------------------------------------------

const areaSchedules = {
    "Gulshan-e-Iqbal": {
        status: "Scheduled Supply",
        time: "6:00 AM – 9:00 AM"
    },
    "North Nazimabad": {
        status: "Scheduled Supply",
        time: "7:00 AM – 10:00 AM"
    },
    "Clifton": {
        status: "Limited Supply",
        time: "8:00 AM – 10:00 AM"
    },
    "Defence": {
        status: "Scheduled Supply",
        time: "5:00 AM – 8:00 AM"
    },
    "Korangi": {
        status: "Limited Supply",
        time: "6:00 AM – 8:00 AM"
    },
    "Malir": {
        status: "Scheduled Supply",
        time: "7:00 AM – 10:00 AM"
    },
    "Landhi": {
        status: "Limited Supply",
        time: "8:00 AM – 10:00 AM"
    },
    "Orangi Town": {
        status: "Scheduled Supply",
        time: "6:00 AM – 9:00 AM"
    },
    "Federal B Area": {
        status: "Scheduled Supply",
        time: "7:00 AM – 9:00 AM"
    },
    "Saddar": {
        status: "Limited Supply",
        time: "5:00 AM – 7:00 AM"
    },
    "Lyari": {
        status: "Scheduled Supply",
        time: "6:00 AM – 8:00 AM"
    },
    "Surjani Town": {
        status: "Limited Supply",
        time: "7:00 AM – 9:00 AM"
    }
};

document.getElementById("checkAvailability")?.addEventListener("click", () => {
    const area = document.getElementById("availabilityArea").value;
    const result = document.getElementById("availabilityResult");

    if (!area) {
        result.innerHTML = "<p>Please select an area first.</p>";
        return;
    }

    const schedule = areaSchedules[area];

    if (!schedule) {
        result.innerHTML = "<p>No sample schedule is available for this area.</p>";
        return;
    }

    const limited = schedule.status === "Limited Supply";

    result.innerHTML = `
        <h3>${escapeHTML(area)}</h3>
        <span class="availability-status ${limited ? "limited-status" : ""}">
            ${escapeHTML(schedule.status)}
        </span>
        <p><strong>Sample supply window:</strong> ${escapeHTML(schedule.time)}</p>
        <p class="muted-text">This is demonstration information, not a live supply update.</p>
    `;
});

// ------------------------------------------
// 4. WATER PROBLEM REPORTS
// ------------------------------------------

const reportForm = document.getElementById("reportForm");

reportForm?.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("reporterName").value.trim();
    const area = document.getElementById("reportArea").value.trim();
    const type = document.getElementById("problemType").value.trim();
    const description = document.getElementById("reportDescription").value.trim();
    const photoInput = document.getElementById("reportPhoto");

    if (!name || !area || !type || !description) {
        showMessage("reportMessage", "Please complete all required fields.", "error");
        return;
    }

    let photoName = "";

    if (photoInput.files.length > 0) {
        const photo = photoInput.files[0];
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(photo.type)) {
            showMessage("reportMessage", "Please upload a JPG, PNG, or WEBP image.", "error");
            return;
        }

        if (photo.size > 5 * 1024 * 1024) {
            showMessage("reportMessage", "Your image must be smaller than 5 MB.", "error");
            return;
        }

        photoName = photo.name;
    }

    const reports = getData("paaniReports");

    const newReport = {
        id: Date.now().toString(),
        name,
        area,
        type,
        description,
        photoName,
        status: "Pending",
        date: new Date().toLocaleString()
    };

    reports.unshift(newReport);

    if (!saveData("paaniReports", reports)) {
        showMessage("reportMessage", "Unable to save your report. Check your browser storage.", "error");
        return;
    }

    reportForm.reset();

    showMessage(
        "reportMessage",
        "✓ Your water problem report has been submitted successfully!",
        "success"
    );

    displayReports();
    updateDashboard();
});

// ------------------------------------------
// 5. DISPLAY AND FILTER REPORTS
// ------------------------------------------

function displayReports() {
    const container = document.getElementById("reportsContainer");
    if (!container) return;

    const reports = getData("paaniReports");

    const search = document.getElementById("reportSearch")?.value
        .toLowerCase().trim() || "";

    const statusFilter = document.getElementById("reportStatusFilter")?.value || "all";
    const areaFilter = document.getElementById("reportAreaFilter")?.value || "all";

    const filteredReports = reports.filter(report => {
        const searchable = [
            report.name,
            report.area,
            report.type,
            report.description
        ].join(" ").toLowerCase();

        const matchesSearch = searchable.includes(search);
        const matchesStatus = statusFilter === "all" || report.status === statusFilter;
        const matchesArea = areaFilter === "all" || report.area === areaFilter;

        return matchesSearch && matchesStatus && matchesArea;
    });

    if (filteredReports.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div style="font-size:35px">📋</div>
                <h3>No Reports Found</h3>
                <p>There are no reports matching your search.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredReports.map(report => `
        <article class="report-card">
            <div class="report-card-top">
                <span class="eyebrow">${escapeHTML(report.area)}</span>
                <span class="status-pill ${
                    report.status === "Resolved" ? "status-resolved" : "status-pending"
                }">${escapeHTML(report.status)}</span>
            </div>

            <h3>${escapeHTML(report.type)}</h3>
            <p><strong>Reported by:</strong> ${escapeHTML(report.name)}</p>
            <p><strong>Description:</strong> ${escapeHTML(report.description)}</p>
            <p><strong>Date:</strong> ${escapeHTML(report.date)}</p>
            ${report.photoName ? `<p><strong>Attached filename:</strong> ${escapeHTML(report.photoName)}</p>` : ""}

            ${report.status === "Pending" ? `
                <button class="resolve-btn" data-resolve="${escapeHTML(report.id)}">
                    Mark as Resolved ✓
                </button>
            ` : ""}
        </article>
    `).join("");
}

document.getElementById("reportSearch")?.addEventListener("input", displayReports);
document.getElementById("reportStatusFilter")?.addEventListener("change", displayReports);
document.getElementById("reportAreaFilter")?.addEventListener("change", displayReports);

document.getElementById("reportsContainer")?.addEventListener("click", event => {
    const button = event.target.closest("[data-resolve]");
    if (!button) return;

    const reportId = button.dataset.resolve;
    const reports = getData("paaniReports");

    const report = reports.find(item => item.id === reportId);
    if (!report) return;

    report.status = "Resolved";

    if (saveData("paaniReports", reports)) {
        displayReports();
        updateDashboard();
    }
});

// ------------------------------------------
// 6. WATER TANKER REQUESTS
// ------------------------------------------

document.getElementById("tankerForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("tankerName").value.trim();
    const phone = document.getElementById("tankerPhone").value.trim();
    const area = document.getElementById("tankerArea").value.trim();
    const quantity = document.getElementById("waterQuantity").value;

    if (!name || !phone || !area || !quantity) {
        showMessage("tankerMessage", "Please complete all fields.", "error");
        return;
    }

    if (!/^03\d{9}$/.test(phone)) {
        showMessage(
            "tankerMessage",
            "Please enter a valid 11-digit Pakistani mobile number.",
            "error"
        );
        return;
    }

    const requests = getData("paaniTankers");

    requests.unshift({
        id: Date.now().toString(),
        name,
        phone,
        area,
        quantity,
        date: new Date().toLocaleString(),
        status: "Submitted"
    });

    if (!saveData("paaniTankers", requests)) {
        showMessage("tankerMessage", "Unable to save the request. Check browser storage.", "error");
        return;
    }

    event.target.reset();

    showMessage(
        "tankerMessage",
        "✓ Your tanker request has been recorded in this demo!",
        "success"
    );

    updateDashboard();
});

// ------------------------------------------
// 7. DASHBOARD STATISTICS
// ------------------------------------------

function updateDashboard() {
    const reports = getData("paaniReports");
    const tankers = getData("paaniTankers");

    const total = reports.length;
    const resolved = reports.filter(report => report.status === "Resolved").length;
    const pending = reports.filter(report => report.status === "Pending").length;

    document.getElementById("totalReports").textContent = total;
    document.getElementById("pendingReports").textContent = pending;
    document.getElementById("resolvedReports").textContent = resolved;
    document.getElementById("tankerRequests").textContent = tankers.length;
}

// ------------------------------------------
// 8. WATER CHALLENGE DATA
// ------------------------------------------

const missions = [
    {
        id: "tap",
        title: "Turn Off the Tap",
        description: "Turn off the tap while brushing your teeth.",
        icon: "🚰"
    },
    {
        id: "leak",
        title: "Leak Detective",
        description: "Check your home for leaking taps or pipes.",
        icon: "🔧"
    },
    {
        id: "bucket",
        title: "Bucket Challenge",
        description: "Use a bucket instead of a running hose.",
        icon: "🪣"
    },
    {
        id: "reuse",
        title: "Reuse Water",
        description: "Reuse suitable leftover water for plants.",
        icon: "🌱"
    },
    {
        id: "shower",
        title: "Short Shower",
        description: "Save water by taking a shorter shower.",
        icon: "🚿"
    },
    {
        id: "tank",
        title: "Tank Inspector",
        description: "Check your water tank for overflow or leaks.",
        icon: "🏠"
    },
    {
        id: "family",
        title: "Family Awareness",
        description: "Share one water-saving tip with your family.",
        icon: "👨‍👩‍👧"
    }
];

const rewardOptions = [
    { id: "bronze", name: "Bronze Saver", icon: "🥉", points: 30, description: "Your first water-saving milestone." },
    { id: "silver", name: "Silver Saver", icon: "🥈", points: 60, description: "A growing water-saving habit." },
    { id: "gold", name: "Gold Saver", icon: "🥇", points: 100, description: "A dedicated water saver." },
    { id: "diamond", name: "Diamond Hero", icon: "💎", points: 200, description: "A water-saving champion." },
    { id: "guardian", name: "Green Guardian", icon: "🌿", points: 300, description: "A guardian of our resources." },
    { id: "champion", name: "Water Champion", icon: "🏆", points: 500, description: "The ultimate water-saving award." }
];

function getChallengeData() {
    try {
        const data = JSON.parse(localStorage.getItem("paaniChallenge"));

        return {
            points: Number(data?.points) || 0,
            completedDates: Array.isArray(data?.completedDates) ? data.completedDates : [],
            claimedRewards: Array.isArray(data?.claimedRewards) ? data.claimedRewards : [],
            daily: data?.daily && typeof data.daily === "object" ? data.daily : {}
        };
    } catch {
        return {
            points: 0,
            completedDates: [],
            claimedRewards: [],
            daily: {}
        };
    }
}

function saveChallengeData(data) {
    try {
        localStorage.setItem("paaniChallenge", JSON.stringify(data));
        return true;
    } catch {
        return false;
    }
}

function getTodayMissions() {
    const dayNumber = Math.floor(Date.now() / 86400000);
    const start = dayNumber % missions.length;

    return [
        missions[start],
        missions[(start + 1) % missions.length],
        missions[(start + 2) % missions.length]
    ];
}

function getDailyProgress(data) {
    return Array.isArray(data.daily[todayKey()]) ? data.daily[todayKey()] : [];
}

// ------------------------------------------
// 9. COMPLETE DAILY MISSION
// ------------------------------------------

function completeMission(missionId) {
    const data = getChallengeData();
    const today = todayKey();
    const todayMissions = getTodayMissions();

    if (!todayMissions.some(mission => mission.id === missionId)) return;

    const completed = getDailyProgress(data);

    if (completed.includes(missionId)) return;

    completed.push(missionId);
    data.daily[today] = completed;
    data.points += 10;

    if (completed.length === 3 && !data.completedDates.includes(today)) {
        data.completedDates.push(today);
        data.points += 10;
        showMessage(
            "challengeMessage",
            "🎉 Amazing! You completed all three missions and earned a 10-point bonus!",
            "success"
        );
    } else {
        showMessage(
            "challengeMessage",
            "⭐ Great job! You earned 10 water-saving points.",
            "success"
        );
    }

    if (!saveChallengeData(data)) {
        showMessage("challengeMessage", "Could not save your progress. Check browser storage.", "error");
        return;
    }

    displayChallenge();
}

// ------------------------------------------
// 10. DISPLAY DAILY MISSIONS
// ------------------------------------------

function displayMissions() {
    const container = document.getElementById("dailyMissions");
    if (!container) return;

    const data = getChallengeData();
    const completed = getDailyProgress(data);

    container.innerHTML = getTodayMissions().map(mission => {
        const isCompleted = completed.includes(mission.id);

        return `
            <div class="mission-item ${isCompleted ? "completed" : ""}">
                <span class="mission-emoji">${mission.icon}</span>
                <div class="mission-info">
                    <strong>${escapeHTML(mission.title)}</strong>
                    <small>${escapeHTML(mission.description)}</small>
                </div>
                <button
                    type="button"
                    data-mission="${escapeHTML(mission.id)}"
                    ${isCompleted ? "disabled" : ""}
                >
                    ${isCompleted ? "Completed ✓" : "Complete +10"}
                </button>
            </div>
        `;
    }).join("");

    container.querySelectorAll("[data-mission]").forEach(button => {
        button.addEventListener("click", () => {
            completeMission(button.dataset.mission);
        });
    });
}

// ------------------------------------------
// 11. CHALLENGE PROGRESS AND STREAK
// ------------------------------------------

function calculateStreak(data) {
    const completed = new Set(data.completedDates);
    let streak = 0;

    const date = new Date();

    // Count backwards from today. If today is not complete,
    // allow a streak ending yesterday.
    if (!completed.has(todayKey())) {
        date.setDate(date.getDate() - 1);
    }

    while (completed.has(formatDate(date))) {
        streak++;
        date.setDate(date.getDate() - 1);
    }

    return streak;
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function displayChallengeProgress() {
    const data = getChallengeData();
    const completed = getDailyProgress(data);
    const progress = Math.min(completed.length, 3);
    const percentage = (progress / 3) * 100;

    document.getElementById("challengePoints").textContent = data.points;
    document.getElementById("challengeCompleted").textContent =
        data.completedDates.length * 3;
    document.getElementById("challengeStreak").textContent = calculateStreak(data);

    document.getElementById("dailyProgressBar").style.width = `${percentage}%`;
    document.getElementById("dailyProgressText").textContent =
        `${progress} of 3 missions completed`;

    document.getElementById("dailyProgressMessage").textContent =
        progress === 3
            ? "Fantastic! You completed today's challenge. Come back tomorrow!"
            : "Keep going! Complete your missions to earn points.";

    document.getElementById("missionDate").textContent =
        new Date().toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric"
        });
}

// ------------------------------------------
// 12. WEEKLY PROGRESS
// ------------------------------------------

function displayWeeklyProgress() {
    const container = document.getElementById("weekDays");
    if (!container) return;

    const data = getChallengeData();
    const completedDates = new Set(data.completedDates);
    const today = new Date();

    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        days.push({
            date: formatDate(date),
            label: date.toLocaleDateString(undefined, { weekday: "short" })
        });
    }

    const completedCount = days.filter(day =>
        completedDates.has(day.date)
    ).length;

    container.innerHTML = days.map(day => `
        <div class="week-day ${completedDates.has(day.date) ? "done" : ""}">
            ${escapeHTML(day.label)}
            <div>${completedDates.has(day.date) ? "✓" : "·"}</div>
        </div>
    `).join("");

    document.getElementById("weeklyProgressText").textContent =
        `${completedCount} of 7 days completed this week.`;
}

// ------------------------------------------
// 13. REWARD SHOP
// ------------------------------------------

function displayRewards() {
    const container = document.getElementById("rewardShop");
    if (!container) return;

    const data = getChallengeData();

    container.innerHTML = rewardOptions.map(reward => {
        const claimed = data.claimedRewards.includes(reward.id);
        const canAfford = data.points >= reward.points;

        return `
            <article class="reward-card">
                <div class="reward-icon">${reward.icon}</div>
                <h3>${escapeHTML(reward.name)}</h3>
                <p>${escapeHTML(reward.description)}</p>
                <p><strong>${reward.points} Points</strong></p>
                <button
                    type="button"
                    data-reward="${escapeHTML(reward.id)}"
                    ${claimed || !canAfford ? "disabled" : ""}
                >
                    ${claimed ? "Claimed ✓" : canAfford ? "Redeem Reward" : "Not Enough Points"}
                </button>
            </article>
        `;
    }).join("");

    container.querySelectorAll("[data-reward]").forEach(button => {
        button.addEventListener("click", () => {
            redeemReward(button.dataset.reward);
        });
    });
}

function redeemReward(rewardId) {
    const reward = rewardOptions.find(item => item.id === rewardId);
    if (!reward) return;

    const data = getChallengeData();

    if (data.claimedRewards.includes(rewardId)) {
        showMessage("rewardMessage", "You have already claimed this reward.", "error");
        return;
    }

    if (data.points < reward.points) {
        showMessage("rewardMessage", "You need more points to unlock this reward.", "error");
        return;
    }

    data.points -= reward.points;
    data.claimedRewards.push(rewardId);

    if (!saveChallengeData(data)) {
        showMessage("rewardMessage", "Could not save your reward. Check browser storage.", "error");
        return;
    }

    showMessage(
        "rewardMessage",
        `🎉 Congratulations! You unlocked ${reward.name}!`,
        "success"
    );

    displayChallenge();
}

// ------------------------------------------
// 14. ACHIEVEMENTS
// ------------------------------------------

function displayAchievements() {
    const container = document.getElementById("achievementList");
    if (!container) return;

    const data = getChallengeData();

    const achievements = [
        {
            name: "First Mission",
            icon: "🌱",
            unlocked: Object.values(data.daily).some(day => day.length >= 1)
        },
        {
            name: "Daily Hero",
            icon: "⭐",
            unlocked: data.completedDates.length >= 1
        },
        {
            name: "3-Day Streak",
            icon: "🔥",
            unlocked: calculateStreak(data) >= 3
        },
        {
            name: "Water Champion",
            icon: "🏆",
            unlocked: data.completedDates.length >= 7
        }
    ];

    container.innerHTML = achievements.map(achievement => `
        <div class="achievement-item ${achievement.unlocked ? "" : "locked"}">
            <span>${achievement.icon}</span>
            <strong>${escapeHTML(achievement.name)}</strong>
            <small>${achievement.unlocked ? "Unlocked ✓" : "Locked"}</small>
        </div>
    `).join("");
}

// ------------------------------------------
// 15. INITIALIZE CHALLENGE
// ------------------------------------------

function displayChallenge() {
    displayMissions();
    displayChallengeProgress();
    displayWeeklyProgress();
    displayRewards();
    displayAchievements();
}

// ------------------------------------------
// 16. INITIALIZE APPLICATION
// ------------------------------------------

function initializeApp() {
    displayReports();
    updateDashboard();
    displayChallenge();
}

initializeApp();
