// js/main.js

// ============================================
// RENDER SCHEDULED MAINTENANCE
// ============================================

function renderScheduledMaintenance() {
    var container = document.getElementById("maintenance-list");
    if (!container) return;
    container.innerHTML = "";

    var now = new Date();
    var thirtyDaysLater = new Date(now);
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

    var sorted = appData.assets.slice().sort(function(a, b) {
        if (!a.nextServiceDate) return 1;
        if (!b.nextServiceDate) return -1;
        return new Date(a.nextServiceDate) - new Date(b.nextServiceDate);
    });

    var hasScheduled = false;

    for (var i = 0; i < sorted.length; i++) {
        var asset = sorted[i];
        if (!asset.nextServiceDate) continue;

        var nextDate = new Date(asset.nextServiceDate);
        var isOverdue = nextDate < now;
        var isUpcoming = nextDate >= now && nextDate <= thirtyDaysLater;

        var item = document.createElement("div");
        item.className = "maintenance-item";
        if (isOverdue) item.classList.add("overdue");
        if (isUpcoming) item.classList.add("upcoming");

        var statusText = isOverdue ? "OVERDUE" : (isUpcoming ? "Upcoming" : "Scheduled");

        item.innerHTML =
            '<div class="maintenance-info">' +
                '<h4>' + escapeHtml(asset.name) + '</h4>' +
                '<p>Code: ' + escapeHtml(asset.id) + ' | Location: ' + escapeHtml(asset.location) + '</p>' +
            '</div>' +
            '<div>' +
                '<span style="font-weight: 500;">' + escapeHtml(asset.nextServiceDate) + '</span>' +
                '<span style="margin-left: 12px; font-size: 0.8rem; font-weight: 600; color: ' + (isOverdue ? '#e74c3c' : (isUpcoming ? '#f39c12' : '#7f8c8d')) + ';">' + statusText + '</span>' +
            '</div>';
        container.appendChild(item);
        hasScheduled = true;
    }

    if (!hasScheduled) {
        container.innerHTML = '<p style="color: #7f8c8d; padding: 20px; text-align: center;">No scheduled maintenance dates set.</p>';
    }
}

// ============================================
// RENDER TECHNICIANS
// ============================================

function renderTechnicians() {
    var container = document.getElementById("technicians-list");
    if (!container) return;
    container.innerHTML = "";

    var techMap = {};
    for (var i = 0; i < appData.assets.length; i++) {
        var asset = appData.assets[i];
        if (asset.assignedTechnician) {
            if (!techMap[asset.assignedTechnician]) {
                techMap[asset.assignedTechnician] = {
                    name: asset.assignedTechnician,
                    assets: [],
                    issues: []
                };
            }
            techMap[asset.assignedTechnician].assets.push(asset.id);
        }
    }

    for (var j = 0; j < appData.issues.length; j++) {
        var issue = appData.issues[j];
        if (issue.assignedTo && techMap[issue.assignedTo]) {
            techMap[issue.assignedTo].issues.push(issue.id);
        }
    }

    var techNames = Object.keys(techMap);

    if (techNames.length === 0) {
        container.innerHTML = '<p style="color: #7f8c8d; padding: 20px; text-align: center;">No technicians assigned. Add technicians by editing assets.</p>';
        return;
    }

    for (var k = 0; k < techNames.length; k++) {
        var name = techNames[k];
        var data = techMap[name];
        var card = document.createElement("div");
        card.className = "technician-card";
        card.innerHTML =
            '<h4><i class="fas fa-user"></i> ' + escapeHtml(name) + '</h4>' +
            '<div class="tech-stats">' +
                '<span>' + data.assets.length + ' Assets</span>' +
                '<span>' + data.issues.length + ' Issues</span>' +
            '</div>' +
            '<p style="font-size: 0.8rem; margin-top: 8px; color: #7f8c8d;">Assigned to: ' + escapeHtml(data.assets.join(", ")) + '</p>';
        container.appendChild(card);
    }
}

// ============================================
// RENDER ANALYTICS
// ============================================

function renderAnalytics() {
    var totalAssets = appData.assets.length;
    var totalIssues = appData.issues.length;

    var openIssues = 0;
    var resolvedIssues = 0;
    var assetStatusCounts = {};
    var issuePriorityCounts = {};

    for (var i = 0; i < appData.issues.length; i++) {
        var issue = appData.issues[i];
        if (issue.status === "Resolved" || issue.status === "Closed") {
            resolvedIssues++;
        } else {
            openIssues++;
        }
        if (!issuePriorityCounts[issue.priority]) {
            issuePriorityCounts[issue.priority] = 0;
        }
        issuePriorityCounts[issue.priority]++;
    }

    for (var j = 0; j < appData.assets.length; j++) {
        var asset = appData.assets[j];
        if (!assetStatusCounts[asset.status]) {
            assetStatusCounts[asset.status] = 0;
        }
        assetStatusCounts[asset.status]++;
    }

    var statTotalAssets = document.getElementById("stat-total-assets");
    if (statTotalAssets) {
        var numEl = statTotalAssets.querySelector(".stat-number");
        if (numEl) numEl.textContent = totalAssets;
    }
    var statTotalIssues = document.getElementById("stat-total-issues");
    if (statTotalIssues) {
        var numEl2 = statTotalIssues.querySelector(".stat-number");
        if (numEl2) numEl2.textContent = totalIssues;
    }
    var statOpenIssues = document.getElementById("stat-open-issues");
    if (statOpenIssues) {
        var numEl3 = statOpenIssues.querySelector(".stat-number");
        if (numEl3) numEl3.textContent = openIssues;
    }
    var statResolvedIssues = document.getElementById("stat-resolved-issues");
    if (statResolvedIssues) {
        var numEl4 = statResolvedIssues.querySelector(".stat-number");
        if (numEl4) numEl4.textContent = resolvedIssues;
    }

    var statusColors = {
        "Operational": "#27ae60",
        "Issue Reported": "#f39c12",
        "Under Inspection": "#2980b9",
        "Under Maintenance": "#8e44ad",
        "Out of Service": "#e74c3c",
        "Retired": "#95a5a6"
    };
    renderBarChart("asset-status-chart", assetStatusCounts, statusColors);

    var priorityColors = {
        "Low": "#95a5a6",
        "Medium": "#f39c12",
        "High": "#e67e22",
        "Critical": "#e74c3c"
    };
    renderBarChart("issue-priority-chart", issuePriorityCounts, priorityColors);
}

function renderBarChart(containerId, data, colors) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";

    var keys = Object.keys(data);
    var maxVal = 0;
    for (var i = 0; i < keys.length; i++) {
        if (data[keys[i]] > maxVal) maxVal = data[keys[i]];
    }
    if (maxVal === 0) maxVal = 1;

    var chart = document.createElement("div");
    chart.className = "chart-bar-container";

    for (var j = 0; j < keys.length; j++) {
        var key = keys[j];
        var value = data[key];
        var pct = (value / maxVal) * 100;
        if (pct < 5 && value > 0) pct = 5;

        var color = colors[key] || "#3498db";

        var row = document.createElement("div");
        row.className = "chart-bar-row";
        row.innerHTML =
            '<span class="chart-bar-label">' + escapeHtml(key) + '</span>' +
            '<div class="chart-bar-track">' +
                '<div class="chart-bar-fill" style="width: ' + pct + '%; background: ' + color + ';"></div>' +
            '</div>' +
            '<span class="chart-bar-value">' + value + '</span>';
        chart.appendChild(row);
    }

    container.appendChild(chart);
}

// ============================================
// RENDER NOTIFICATIONS
// ============================================

function renderNotifications() {
    var container = document.getElementById("notifications-list");
    if (!container) return;
    container.innerHTML = "";

    var allHistory = [];
    for (var i = 0; i < appData.assets.length; i++) {
        var asset = appData.assets[i];
        for (var j = 0; j < asset.history.length; j++) {
            var entry = asset.history[j];
            allHistory.push({
                date: entry.date,
                actor: entry.actor || "System",
                action: entry.action || "",
                assetName: asset.name,
                assetId: asset.id
            });
        }
    }

    allHistory.sort(function(a, b) {
        return new Date(b.date) - new Date(a.date);
    });

    var display = allHistory.slice(0, 20);

    if (display.length === 0) {
        container.innerHTML = '<p style="color: #7f8c8d; padding: 20px; text-align: center;">No notifications yet. Activity will appear here as you use the system.</p>';
        return;
    }

    for (var k = 0; k < display.length; k++) {
        var item = display[k];
        var div = document.createElement("div");
        div.className = "notification-item";
        var date = new Date(item.date).toLocaleString();
        div.innerHTML =
            '<span class="notif-icon"><i class="fas fa-bell"></i></span>' +
            '<div class="notif-content">' +
                '<p><strong>' + escapeHtml(item.actor) + '</strong> ' + escapeHtml(item.action) + '</p>' +
                '<span style="font-size: 0.8rem; color: #7f8c8d;">' + escapeHtml(item.assetName) + ' (' + escapeHtml(item.assetId) + ')</span>' +
            '</div>' +
            '<span class="notif-time">' + escapeHtml(date) + '</span>';
        container.appendChild(div);
    }
}

// ============================================
// RENDER SETTINGS
// ============================================

function renderSettings() {
    var el1 = document.getElementById("settings-total-assets");
    if (el1) el1.textContent = appData.assets.length;
    var el2 = document.getElementById("settings-total-issues");
    if (el2) el2.textContent = appData.issues.length;

    var lastReset = localStorage.getItem("maintainiq_last_reset");
    var el3 = document.getElementById("settings-last-reset");
    if (el3) el3.textContent = lastReset || "Never";
}

// ============================================
// EXPORT / IMPORT DATA
// ============================================

function exportData() {
    var dataStr = JSON.stringify(appData, null, 2);
    var blob = new Blob([dataStr], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "maintainiq_data_" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function importData(file) {
    var reader = new FileReader();
    reader.onload = function(e) {
        try {
            var data = JSON.parse(e.target.result);
            if (data.assets && data.issues) {
                if (confirm("This will replace ALL current data. Continue?")) {
                    appData.assets = data.assets;
                    appData.issues = data.issues;
                    saveData();
                    refreshAllViews();
                    alert("Data imported successfully!");
                }
            } else {
                alert("Invalid data file. Missing 'assets' or 'issues' array.");
            }
        } catch (err) {
            alert("Error reading file: " + err.message);
        }
    };
    reader.readAsText(file);
}

// ============================================
// REFRESH ALL VIEWS
// ============================================

function refreshAllViews() {
    renderAssetList();
    renderIssueList();
    if (currentAssetId) {
        renderAssetHistory(currentAssetId);
    }
    // Refresh any visible section
    var sections = ["maintenance-section", "technicians-section", "analytics-section", "notifications-section", "settings-section"];
    for (var s = 0; s < sections.length; s++) {
        var sec = document.getElementById(sections[s]);
        if (sec && sec.style.display === "block") {
            var id = sec.id;
            if (id === "maintenance-section") renderScheduledMaintenance();
            else if (id === "technicians-section") renderTechnicians();
            else if (id === "analytics-section") renderAnalytics();
            else if (id === "notifications-section") renderNotifications();
            else if (id === "settings-section") renderSettings();
        }
    }
}

// ============================================
// DOMContentLoaded
// ============================================

document.addEventListener("DOMContentLoaded", function() {
    initModals();

    if (typeof initQRActions === "function") {
        initQRActions();
    }

    initAssets();
    initIssues();

    // ============================================
    // SIDEBAR NAVIGATION — COMPLETE
    // ============================================

    var navItems = document.querySelectorAll(".nav-item");

    for (var i = 0; i < navItems.length; i++) {
        navItems[i].addEventListener("click", function() {
            var view = this.getAttribute("data-view");

            var allNav = document.querySelectorAll(".nav-item");
            for (var j = 0; j < allNav.length; j++) {
                allNav[j].classList.remove("active");
            }
            this.classList.add("active");

            // Hide all sections first
            var sections = [
                "asset-section", "issue-section",
                "maintenance-section", "technicians-section",
                "analytics-section", "notifications-section",
                "settings-section"
            ];
            for (var k = 0; k < sections.length; k++) {
                var sec = document.getElementById(sections[k]);
                if (sec) sec.style.display = "none";
            }

            // Ensure main app is visible (not public view)
            var publicView = document.getElementById("public-view");
            if (publicView) publicView.style.display = "none";
            var mainApp = document.getElementById("app-layout");
            if (mainApp) mainApp.style.display = "flex";

            if (view === "dashboard") {
                document.getElementById("asset-section").style.display = "block";
                document.getElementById("issue-section").style.display = "block";
                refreshAllViews();
                window.scrollTo(0, 0);
            } else if (view === "assets") {
                document.getElementById("asset-section").style.display = "block";
                document.getElementById("asset-section").scrollIntoView({ behavior: "smooth", block: "start" });
            } else if (view === "issues") {
                document.getElementById("issue-section").style.display = "block";
                document.getElementById("issue-section").scrollIntoView({ behavior: "smooth", block: "start" });
            } else if (view === "maintenance") {
                document.getElementById("maintenance-section").style.display = "block";
                renderScheduledMaintenance();
                document.getElementById("maintenance-section").scrollIntoView({ behavior: "smooth", block: "start" });
            } else if (view === "technicians") {
                document.getElementById("technicians-section").style.display = "block";
                renderTechnicians();
                document.getElementById("technicians-section").scrollIntoView({ behavior: "smooth", block: "start" });
            } else if (view === "analytics") {
                document.getElementById("analytics-section").style.display = "block";
                renderAnalytics();
                document.getElementById("analytics-section").scrollIntoView({ behavior: "smooth", block: "start" });
            } else if (view === "notifications") {
                document.getElementById("notifications-section").style.display = "block";
                renderNotifications();
                document.getElementById("notifications-section").scrollIntoView({ behavior: "smooth", block: "start" });
            } else if (view === "settings") {
                document.getElementById("settings-section").style.display = "block";
                renderSettings();
                document.getElementById("settings-section").scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    // Ensure Dashboard is active by default
    var dashboardNav = document.querySelector('.nav-item[data-view="dashboard"]');
    if (dashboardNav) {
        var allNavDef = document.querySelectorAll(".nav-item");
        for (var d = 0; d < allNavDef.length; d++) {
            allNavDef[d].classList.remove("active");
        }
        dashboardNav.classList.add("active");
    }

    // ============================================
    // SIDEBAR RESET BUTTON
    // ============================================
    var sidebarResetBtn = document.getElementById("btn-reset-data-sidebar");
    if (sidebarResetBtn) {
        sidebarResetBtn.addEventListener("click", function() {
            if (confirm("Reset all demo data? This cannot be undone.")) {
                localStorage.removeItem("maintainiq_data");
                localStorage.setItem("maintainiq_last_reset", new Date().toLocaleString());
                appData = loadData();
                saveData();
                refreshAllViews();
                var allNav = document.querySelectorAll(".nav-item");
                for (var j = 0; j < allNav.length; j++) {
                    allNav[j].classList.remove("active");
                }
                var dashboardNav = document.querySelector('.nav-item[data-view="dashboard"]');
                if (dashboardNav) dashboardNav.classList.add("active");

                // Reset visible sections to dashboard
                var sections = [
                    "asset-section", "issue-section",
                    "maintenance-section", "technicians-section",
                    "analytics-section", "notifications-section",
                    "settings-section"
                ];
                for (var k = 0; k < sections.length; k++) {
                    var sec = document.getElementById(sections[k]);
                    if (sec) sec.style.display = "none";
                }
                document.getElementById("asset-section").style.display = "block";
                document.getElementById("issue-section").style.display = "block";
                window.scrollTo(0, 0);
            }
        });
    }

    // ============================================
    // ROLE ACTION BUTTONS (visual demo only)
    // ============================================
    var assignTechBtn = document.getElementById("btn-assign-tech");
    if (assignTechBtn) {
        assignTechBtn.addEventListener("click", function() {
            alert("Assign Technician feature is available in the full version.");
        });
    }

    var scheduleBtn = document.getElementById("btn-schedule-maintenance");
    if (scheduleBtn) {
        scheduleBtn.addEventListener("click", function() {
            alert("Schedule Maintenance feature is available in the full version.");
        });
    }

    var retireBtn = document.getElementById("btn-retire-asset");
    if (retireBtn) {
        retireBtn.addEventListener("click", function() {
            alert("Retire Asset feature is available in the full version.");
        });
    }

    // ============================================
    // SETTINGS BUTTONS
    // ============================================
    var exportBtn = document.getElementById("btn-export-data");
    if (exportBtn) {
        exportBtn.addEventListener("click", exportData);
    }

    var importBtn = document.getElementById("btn-import-data");
    if (importBtn) {
        importBtn.addEventListener("click", function() {
            document.getElementById("import-file-input").click();
        });
    }

    var fileInput = document.getElementById("import-file-input");
    if (fileInput) {
        fileInput.addEventListener("change", function() {
            if (this.files && this.files.length > 0) {
                importData(this.files[0]);
                this.value = "";
            }
        });
    }

    var updateRoleBtn = document.getElementById("btn-update-role");
    if (updateRoleBtn) {
        updateRoleBtn.addEventListener("click", function() {
            var roleSelect = document.getElementById("settings-role-select");
            var role = roleSelect ? roleSelect.value : "Administrator";
            var currentRoleEl = document.getElementById("settings-current-role");
            if (currentRoleEl) currentRoleEl.textContent = role;
            alert("Role updated to: " + role + " (visual demonstration only)");
        });
    }

    var markReadBtn = document.getElementById("btn-mark-read");
    if (markReadBtn) {
        markReadBtn.addEventListener("click", function() {
            alert("All notifications marked as read.");
        });
    }

    // ============================================
    // URL PARAMETER CHECK — PUBLIC VIEW
    // ============================================
    var urlParams = new URLSearchParams(window.location.search);
    var assetParam = urlParams.get("asset");
    if (assetParam) {
        if (typeof renderPublicView === "function") {
            renderPublicView(assetParam);
        }
    }

    // ============================================
    // INITIAL RENDER
    // ============================================
    refreshAllViews();

    // ============================================
    // EMERGENCY: Force-close ALL modals after init
    // ============================================
    var maintenanceModal = document.getElementById("maintenance-modal");
    if (maintenanceModal) {
        maintenanceModal.style.display = "none";
        maintenanceModal.removeAttribute("style");
        maintenanceModal.style.display = "none";
    }

    var allModals = document.querySelectorAll(".modal-overlay");
    for (var m = 0; m < allModals.length; m++) {
        allModals[m].style.display = "none";
    }
});