// js/qr.js

window.currentAssetPublicUrl = "";

function generateAssetQR(assetId) {
    var container = document.getElementById("qr-code-container");
    if (!container) return;

    container.innerHTML = "";

    // Build PUBLIC URL (not admin URL)
    var publicUrl = window.location.origin + window.location.pathname + "?asset=" + assetId;

    // Store for button handlers
    window.currentAssetPublicUrl = publicUrl;

    // Generate QR code using the library
    if (typeof QRCode !== "undefined") {
        new QRCode(container, {
            text: publicUrl,
            width: 150,
            height: 150
        });
    } else {
        container.innerHTML = "<p style=\"color: red;\">QR library not loaded. Please check your internet connection.</p>";
    }
}

// Copy Link button
var copyLinkBtn = document.getElementById("btn-copy-link");
if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", function() {
        if (window.currentAssetPublicUrl) {
            navigator.clipboard.writeText(window.currentAssetPublicUrl).then(function() {
                alert("Link copied!");
            }).catch(function() {
                alert("Failed to copy link.");
            });
        } else {
            alert("No asset selected. Please view an asset first.");
        }
    });
}

// Open Asset Page button — uses public URL
var openPageBtn = document.getElementById("btn-open-asset-page");
if (openPageBtn) {
    openPageBtn.addEventListener("click", function() {
        if (window.currentAssetPublicUrl) {
            window.open(window.currentAssetPublicUrl, "_blank");
        } else {
            alert("No asset selected. Please view an asset first.");
        }
    });
}

// Download QR button
var downloadBtn = document.getElementById("btn-download-qr");
if (downloadBtn) {
    downloadBtn.addEventListener("click", function() {
        var container = document.getElementById("qr-code-container");
        var canvas = container ? container.querySelector("canvas") : null;
        var img = container ? container.querySelector("img") : null;

        var dataUrl = null;
        if (canvas) {
            dataUrl = canvas.toDataURL("image/png");
        } else if (img) {
            dataUrl = img.src;
        }

        if (dataUrl) {
            var link = document.createElement("a");
            var assetId = currentAssetId || "unknown";
            link.download = "asset-" + assetId + "-qr.png";
            link.href = dataUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            alert("QR code not found. Please generate the QR code first.");
        }
    });
}

function initQRActions() {
    // All QR button handlers are defined above at script load time.
    // This function exists to be called from main.js for initialization consistency.
}