// js/issues.js

let currentIssueId = null;

const ISSUE_STATUS_FLOW = {
    "Reported": ["Assigned"],
    "Assigned": ["Inspection Started"],
    "Inspection Started": ["Maintenance In Progress", "Waiting for Parts"],
    "Waiting for Parts": ["Maintenance In Progress"],
    "Maintenance In Progress": ["Resolved"],
    "Resolved": ["Reopened", "Closed"],
    "Reopened": ["Assigned"],
    "Closed": ["Reopened"]
};

const ASSET_STATUS_ON_ISSUE_STATUS = {
    "Assigned": "Issue Reported",
    "Inspection Started": "Under Inspection",
    "Maintenance In Progress": "Under Maintenance",
    "Resolved": "Operational",
    "Reopened": "Issue Reported"
};

function findAssetById(assetId) {
    for (var i = 0; i < appData.assets.length; i++) {
        if (appData.assets[i].id === assetId) {
            return appData.assets[i];
        }
    }
    return null;
}

function findIssueById(issueId) {
    for (var i = 0; i < appData.issues.length; i++) {
        if (appData.issues[i].id === issueId) {
            return appData.issues[i];
        }
    }
    return null;
}

function renderIssueList(filteredIssues) {
    if (!filteredIssues) {
        filteredIssues = appData.issues;
    }
    var list = document.getElementById("issue-list");
    list.innerHTML = "";

    for (var i = 0; i < filteredIssues.length; i++) {
        var issue = filteredIssues[i];
        var asset = findAssetById(issue.assetId);
        var assetName = asset ? asset.name : issue.assetId;

        var criticalFlag = "";
        if (issue.priority === "Critical") {
            criticalFlag = " <span class=\"issue-critical\">\u26A0 CRITICAL</span>";
        }

        var optionsHtml = "<option value=\"" + escapeHtml(issue.status) + "\" selected>" + escapeHtml(issue.status) + "</option>";
        var nextStatuses = ISSUE_STATUS_FLOW[issue.status];
        if (nextStatuses) {
            for (var k = 0; k < nextStatuses.length; k++) {
                optionsHtml += "<option value=\"" + escapeHtml(nextStatuses[k]) + "\">" + escapeHtml(nextStatuses[k]) + "</option>";
            }
        }

        var item = document.createElement("div");
        item.className = "issue-item";
        item.setAttribute("data-issue-id", issue.id);
        item.innerHTML =
            "<h4>" + escapeHtml(issue.title) + " [" + escapeHtml(issue.assetId) + "]" + criticalFlag + "</h4>" +
            "<p>Status: <span class=\"issue-status issue-status-" + issue.status.replace(/ /g, '-') + "\">" + escapeHtml(issue.status) + "</span> | Priority: <span class=\"priority-badge priority-" + issue.priority + "\">" + escapeHtml(issue.priority) + "</span></p>" +
            "<p>Reported by: " + escapeHtml(issue.reportedBy) + "</p>" +
            "<p>Asset: " + escapeHtml(assetName) + "</p>" +
            "<label>Change Status:</label>" +
            "<select class=\"issue-status-select\" data-issue-id=\"" + escapeHtml(issue.id) + "\">" + optionsHtml + "</select>" +
            "<button class=\"btn-add-maintenance btn-outline btn-sm\" data-issue-id=\"" + escapeHtml(issue.id) + "\"><i class=\"fas fa-wrench\"></i> Add Maintenance Note</button>";
        list.appendChild(item);
    }
}

function applyIssueFilters() {
    var statusFilter = document.getElementById("filter-issue-status").value;
    var priorityFilter = document.getElementById("filter-issue-priority").value;

    var filtered = [];
    for (var i = 0; i < appData.issues.length; i++) {
        var issue = appData.issues[i];
        var match = true;

        if (statusFilter && issue.status !== statusFilter) {
            match = false;
        }

        if (match && priorityFilter && issue.priority !== priorityFilter) {
            match = false;
        }

        if (match) {
            filtered.push(issue);
        }
    }

    renderIssueList(filtered);
}

function initIssues() {
    // Status transition dropdown delegation
    document.getElementById("issue-list").addEventListener("change", function(event) {
        if (!event.target.classList.contains("issue-status-select")) {
            return;
        }

        var newStatus = event.target.value;
        var issueId = event.target.getAttribute("data-issue-id");
        var issue = findIssueById(issueId);

        if (!issue) {
            return;
        }

        var allowed = ISSUE_STATUS_FLOW[issue.status];
        if (!allowed || allowed.indexOf(newStatus) === -1) {
            alert("Invalid status transition.");
            renderIssueList();
            return;
        }

        if (newStatus === "Resolved" && issue.maintenanceNotes.length === 0) {
            alert("Cannot resolve an issue without at least one maintenance note.");
            renderIssueList();
            return;
        }

        issue.status = newStatus;

        var assetStatusUpdate = ASSET_STATUS_ON_ISSUE_STATUS[newStatus];
        if (assetStatusUpdate) {
            var asset = findAssetById(issue.assetId);
            if (asset) {
                asset.status = assetStatusUpdate;
            }
        }

        saveData();
        addHistoryEntry(issue.assetId, "Issue status changed to " + newStatus, issue.id);
        renderIssueList();
        renderAssetList();
    });

    // Maintenance button click delegation
    // ONLY opens the modal on a real user click — no auto-open logic here
    document.getElementById("issue-list").addEventListener("click", function(event) {
        if (!event.target.classList.contains("btn-add-maintenance")) {
            return;
        }

        var issueId = event.target.getAttribute("data-issue-id");
        if (!issueId) {
            return;
        }
        currentIssueId = issueId;
        openModal("maintenance-modal");
    });

    // Report Issue button (inside details modal)
    document.getElementById("btn-report-issue").addEventListener("click", function() {
        if (!currentAssetId) {
            return;
        }
        openModal("report-issue-modal");
    });

    // Issue form submission
    document.getElementById("issue-form").addEventListener("submit", function(event) {
        event.preventDefault();

        var title = document.getElementById("issue-title").value.trim();
        var description = document.getElementById("issue-description").value.trim();
        var category = document.getElementById("issue-category").value.trim();
        var priority = document.getElementById("issue-priority").value;
        var reporter = document.getElementById("issue-reporter").value.trim();

        if (!title || !description) {
            alert("Title and description are required.");
            return;
        }

        var newIssueId = "ISS-" + Date.now();

        var newIssue = {
            id: newIssueId,
            assetId: currentAssetId,
            title: title,
            description: description,
            category: category,
            status: "Reported",
            priority: priority,
            reportedBy: reporter,
            reportedAt: new Date().toISOString(),
            assignedTo: null,
            maintenanceNotes: []
        };

        appData.issues.push(newIssue);

        var asset = findAssetById(currentAssetId);
        if (asset) {
            asset.status = "Issue Reported";
        }

        saveData();
        addHistoryEntry(currentAssetId, "Issue reported: " + title, newIssueId);
        renderIssueList();
        renderAssetList();
        this.reset();
        closeModal("report-issue-modal");
    });

    // Maintenance form submission — saves note and CLOSES the modal
    document.getElementById("maintenance-form").addEventListener("submit", function(event) {
        event.preventDefault();

        var noteText = document.getElementById("maintenance-note").value.trim();
        var partsText = document.getElementById("maintenance-parts").value.trim();
        var costValue = document.getElementById("maintenance-cost").value;
        var costNumber = 0;

        if (!noteText) {
            alert("Maintenance note is required.");
            return;
        }

        if (costValue !== "") {
            costNumber = parseFloat(costValue);
            if (isNaN(costNumber)) {
                costNumber = 0;
            }
        }

        if (costNumber < 0) {
            alert("Cost cannot be negative.");
            return;
        }

        var issue = findIssueById(currentIssueId);
        if (!issue) {
            return;
        }

        var noteObj = {
            id: "MN-" + Date.now(),
            note: noteText,
            partsUsed: partsText,
            cost: costNumber,
            addedBy: "Technician",
            addedAt: new Date().toISOString()
        };

        issue.maintenanceNotes.push(noteObj);

        saveData();
        addHistoryEntry(issue.assetId, "Maintenance note added", issue.id);
        renderIssueList();
        this.reset();
        closeModal("maintenance-modal");
    });

    // Issue filter dropdowns
    document.getElementById("filter-issue-status").addEventListener("change", applyIssueFilters);
    document.getElementById("filter-issue-priority").addEventListener("change", applyIssueFilters);
}