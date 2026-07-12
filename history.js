// js/history.js

function addHistoryEntry(assetId, action, relatedIssueId, actor) {
    if (relatedIssueId === undefined) {
        relatedIssueId = null;
    }
    if (actor === undefined) {
        actor = "System";
    }
    var asset = null;
    for (var i = 0; i < appData.assets.length; i++) {
        if (appData.assets[i].id === assetId) {
            asset = appData.assets[i];
            break;
        }
    }
    if (!asset) {
        return;
    }
    asset.history.push({
        id: "HIST-" + Date.now(),
        date: new Date().toISOString(),
        actor: actor,
        action: action,
        relatedIssueId: relatedIssueId
    });
    saveData();
}