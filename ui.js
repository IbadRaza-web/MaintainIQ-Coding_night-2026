// js/ui.js

function openModal(modalId) {
    document.getElementById(modalId).style.display = "flex";
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = "none";
}

function initModals() {
    var closeButtons = document.querySelectorAll(".modal-close");
    for (var i = 0; i < closeButtons.length; i++) {
        closeButtons[i].addEventListener("click", function() {
            var overlay = this.closest(".modal-overlay");
            if (overlay) {
                overlay.style.display = "none";
            }
        });
    }

    var overlays = document.querySelectorAll(".modal-overlay");
    for (var j = 0; j < overlays.length; j++) {
        overlays[j].addEventListener("click", function(event) {
            if (event.target === event.currentTarget) {
                this.style.display = "none";
            }
        });
    }
}