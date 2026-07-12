// js/assets.js

let currentAssetId = null;

function escapeHtml(text) {
    if (!text) return "";
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

function renderAssetList(filteredAssets) {
    if (!filteredAssets) {
        filteredAssets = appData.assets;
    }
    var list = document.getElementById("asset-list");
    list.innerHTML = "";
    for (var i = 0; i < filteredAssets.length; i++) {
        var asset = filteredAssets[i];
        var card = document.createElement("div");
        card.className = "asset-card";
        card.setAttribute("data-asset-id", asset.id);
        card.innerHTML =
            "<h3>" + escapeHtml(asset.name) + "</h3>" +
            "<p>Code: " + escapeHtml(asset.id) + "</p>" +
            "<p>Category: " + escapeHtml(asset.category) + "</p>" +
            "<p>Location: " + escapeHtml(asset.location) + "</p>" +
            "<span class=\"status-badge status-" + asset.status.replace(/ /g, '-') + "\">" + escapeHtml(asset.status) + "</span>" +
            "<button class=\"btn-view-details btn-outline btn-sm\" data-asset-id=\"" + escapeHtml(asset.id) + "\"><i class=\"fas fa-eye\"></i> View Details</button>";
        list.appendChild(card);
    }
}

function renderAssetHistory(assetId) {
    var timeline = document.getElementById("history-timeline");
    var asset = null;
    for (var i = 0; i < appData.assets.length; i++) {
        if (appData.assets[i].id === assetId) {
            asset = appData.assets[i];
            break;
        }
    }
    if (!asset) {
        timeline.innerHTML = "";
        return;
    }
    timeline.innerHTML = "";

    var sortedHistory = asset.history.slice().sort(function(a, b) {
        return new Date(b.date) - new Date(a.date);
    });

    for (var j = 0; j < sortedHistory.length; j++) {
        var entry = sortedHistory[j];
        var item = document.createElement("div");
        item.className = "history-item";

        var dateStr = new Date(entry.date).toLocaleString();
        var issueLink = "";
        if (entry.relatedIssueId) {
            issueLink = "<span class=\"history-issue-link\">Issue: " + escapeHtml(entry.relatedIssueId) + "</span>";
        }

        item.innerHTML =
            "<span class=\"history-date\">" + escapeHtml(dateStr) + "</span>" +
            "<span class=\"history-actor\">" + escapeHtml(entry.actor) + "</span>" +
            "<div class=\"history-action\">" + escapeHtml(entry.action) + "</div>" +
            issueLink;

        timeline.appendChild(item);
    }
}

function openAssetDetails(assetId) {
    var asset = null;
    for (var i = 0; i < appData.assets.length; i++) {
        if (appData.assets[i].id === assetId) {
            asset = appData.assets[i];
            break;
        }
    }

    var notFound = document.getElementById("asset-not-found-message");
    var modalBody = document.getElementById("details-modal-body");

    if (!asset) {
        notFound.style.display = "block";
        modalBody.style.display = "none";
        openModal("details-modal");
        return;
    }

    notFound.style.display = "none";
    modalBody.style.display = "";

    currentAssetId = assetId;

    var techDisplay = asset.assignedTechnician ? asset.assignedTechnician : "Unassigned";
    var lastService = asset.lastServiceDate ? asset.lastServiceDate : "N/A";
    var nextService = asset.nextServiceDate ? asset.nextServiceDate : "N/A";

    document.getElementById("asset-info-summary").innerHTML =
        "<h3>" + escapeHtml(asset.name) + "</h3>" +
        "<div class=\"info-grid\">" +
            "<div class=\"info-item\"><label>Asset Code</label><span>" + escapeHtml(asset.id) + "</span></div>" +
            "<div class=\"info-item\"><label>Category</label><span>" + escapeHtml(asset.category) + "</span></div>" +
            "<div class=\"info-item\"><label>Location</label><span>" + escapeHtml(asset.location) + "</span></div>" +
            "<div class=\"info-item\"><label>Condition</label><span>" + escapeHtml(asset.condition) + "</span></div>" +
            "<div class=\"info-item\"><label>Status</label><span class=\"status-badge status-" + asset.status.replace(/ /g, '-') + "\">" + escapeHtml(asset.status) + "</span></div>" +
            "<div class=\"info-item\"><label>Assigned Technician</label><span>" + escapeHtml(techDisplay) + "</span></div>" +
            "<div class=\"info-item\"><label>Last Service</label><span>" + escapeHtml(lastService) + "</span></div>" +
            "<div class=\"info-item\"><label>Next Service</label><span>" + escapeHtml(nextService) + "</span></div>" +
        "</div>";

    generateAssetQR(assetId);
    renderAssetHistory(assetId);
    openModal("details-modal");
}

function applyAssetFilters() {
    var searchText = document.getElementById("asset-search").value.trim().toLowerCase();
    var statusFilter = document.getElementById("filter-status").value;
    var categoryFilter = document.getElementById("filter-category").value;
    var locationFilter = document.getElementById("filter-location").value;

    var filtered = [];
    for (var i = 0; i < appData.assets.length; i++) {
        var asset = appData.assets[i];
        var match = true;

        if (searchText) {
            if (asset.name.toLowerCase().indexOf(searchText) === -1 && asset.id.toLowerCase().indexOf(searchText) === -1) {
                match = false;
            }
        }

        if (match && statusFilter) {
            if (asset.status.toLowerCase().indexOf(statusFilter.toLowerCase()) === -1) {
                match = false;
            }
        }

        if (match && categoryFilter) {
            if (asset.category.toLowerCase().indexOf(categoryFilter.toLowerCase()) === -1) {
                match = false;
            }
        }

        if (match && locationFilter) {
            if (asset.location.toLowerCase().indexOf(locationFilter.toLowerCase()) === -1) {
                match = false;
            }
        }

        if (match) {
            filtered.push(asset);
        }
    }

    renderAssetList(filtered);
}

// ============================================
// PUBLIC ASSET PAGE
// ============================================

function renderPublicView(assetId) {
    var asset = null;
    for (var i = 0; i < appData.assets.length; i++) {
        if (appData.assets[i].id === assetId) {
            asset = appData.assets[i];
            break;
        }
    }

    var container = document.getElementById("public-view");
    var mainApp = document.getElementById("app-layout");

    if (!asset) {
        document.getElementById("public-asset-name").textContent = "Asset Not Found";
        document.getElementById("public-asset-code").textContent = assetId || "Unknown";
        document.getElementById("public-asset-category").textContent = "N/A";
        document.getElementById("public-asset-location").textContent = "N/A";
        document.getElementById("public-asset-condition").textContent = "N/A";
        document.getElementById("public-asset-last-service").textContent = "N/A";
        document.getElementById("public-asset-next-service").textContent = "N/A";
        var statusBadge = document.getElementById("public-asset-status");
        statusBadge.textContent = "Unknown";
        statusBadge.className = "status-badge status-Retired";
        document.getElementById("public-recent-history").innerHTML = "<p class=\"public-no-history\">No data available for this asset.</p>";
        container.style.display = "block";
        if (mainApp) mainApp.style.display = "none";
        return;
    }

    // Populate safe fields only
    document.getElementById("public-asset-name").textContent = asset.name || "Unnamed Asset";
    document.getElementById("public-asset-code").textContent = asset.id || "N/A";
    document.getElementById("public-asset-category").textContent = asset.category || "N/A";
    document.getElementById("public-asset-location").textContent = asset.location || "N/A";
    document.getElementById("public-asset-condition").textContent = asset.condition || "N/A";
    document.getElementById("public-asset-last-service").textContent = asset.lastServiceDate || "N/A";
    document.getElementById("public-asset-next-service").textContent = asset.nextServiceDate || "N/A";

    // Status badge
    var statusBadge = document.getElementById("public-asset-status");
    var status = asset.status || "Operational";
    statusBadge.textContent = status;
    statusBadge.className = "status-badge status-" + status.replace(/ /g, "-");

    // Recent history (last 5 entries, safe only — no private details)
    var historyContainer = document.getElementById("public-recent-history");
    historyContainer.innerHTML = "";

    if (asset.history && asset.history.length > 0) {
        var recent = asset.history.slice().sort(function(a, b) {
            return new Date(b.date) - new Date(a.date);
        }).slice(0, 5);

        for (var j = 0; j < recent.length; j++) {
            var entry = recent[j];
            var div = document.createElement("div");
            div.className = "history-item";
            var date = new Date(entry.date).toLocaleString();
            div.innerHTML =
                "<span class=\"history-date\">" + escapeHtml(date) + "</span>" +
                "<span class=\"history-actor\">" + escapeHtml(entry.actor || "System") + "</span>" +
                "<div class=\"history-action\">" + escapeHtml(entry.action || "") + "</div>";
            historyContainer.appendChild(div);
        }
    } else {
        historyContainer.innerHTML = "<p class=\"public-no-history\">No recent activity to display.</p>";
    }

    // Store current public asset ID for report button
    window.currentPublicAssetId = asset.id;

    // Show public view, hide main app
    container.style.display = "block";
    if (mainApp) mainApp.style.display = "none";

    // Close any open modals
    var overlays = document.querySelectorAll(".modal-overlay");
    for (var k = 0; k < overlays.length; k++) {
        if (overlays[k].style.display === "flex") {
            overlays[k].style.display = "none";
        }
    }
}

function initAssets() {
    // Asset list — event delegation for View Details
    document.getElementById("asset-list").addEventListener("click", function(event) {
        if (event.target.classList.contains("btn-view-details")) {
            var assetId = event.target.getAttribute("data-asset-id");
            openAssetDetails(assetId);
        }
    });

    // Add Asset button
    document.getElementById("btn-add-asset").addEventListener("click", function() {
        openModal("add-asset-modal");
    });

    // Asset form submission
    document.getElementById("asset-form").addEventListener("submit", function(event) {
        event.preventDefault();
        var code = document.getElementById("asset-code").value.trim();
        var name = document.getElementById("asset-name").value.trim();
        var category = document.getElementById("asset-category").value.trim();
        var location = document.getElementById("asset-location").value.trim();
        var condition = document.getElementById("asset-condition").value;

        if (!code || !name) {
            alert("Asset code and name are required.");
            return;
        }

        for (var i = 0; i < appData.assets.length; i++) {
            if (appData.assets[i].id === code) {
                alert("Asset code already exists. Please use a unique code.");
                return;
            }
        }

        var newAsset = {
            id: code,
            name: name,
            category: category,
            location: location,
            condition: condition,
            status: "Operational",
            lastServiceDate: "",
            nextServiceDate: "",
            assignedTechnician: null,
            createdAt: new Date().toISOString(),
            history: []
        };

        appData.assets.push(newAsset);
        saveData();
        addHistoryEntry(code, "Asset registered");
        renderAssetList();
        this.reset();
        closeModal("add-asset-modal");
    });

    // Asset filters
    document.getElementById("asset-search").addEventListener("input", applyAssetFilters);
    document.getElementById("filter-status").addEventListener("change", applyAssetFilters);
    document.getElementById("filter-category").addEventListener("change", applyAssetFilters);
    document.getElementById("filter-location").addEventListener("change", applyAssetFilters);
}

// ============================================
// PUBLIC VIEW EVENT HANDLERS
// ============================================

document.addEventListener("DOMContentLoaded", function() {
    // Public back button
    var backBtn = document.getElementById("public-back-btn");
    if (backBtn) {
        backBtn.addEventListener("click", function() {
            document.getElementById("public-view").style.display = "none";
            var mainApp = document.getElementById("app-layout");
            if (mainApp) mainApp.style.display = "flex";
            if (typeof refreshAllViews === "function") {
                refreshAllViews();
            }
        });
    }

    // Public report issue button
    var publicReportBtn = document.getElementById("public-report-issue-btn");
    if (publicReportBtn) {
        publicReportBtn.addEventListener("click", function() {
            if (window.currentPublicAssetId) {
                currentAssetId = window.currentPublicAssetId;
                if (typeof openModal === "function") {
                    openModal("report-issue-modal");
                }
            } else {
                alert("No asset selected. Please try again.");
            }
        });
    }
});