// js/data.js

function getSeedData() {
    return {
        assets: [
            {
                id: "AST-001",
                name: "Classroom Projector 01",
                category: "Electronics",
                location: "Room 101",
                condition: "Good",
                status: "Operational",
                lastServiceDate: "2026-05-15",
                nextServiceDate: "2026-11-15",
                assignedTechnician: null,
                createdAt: "2026-01-10T09:00:00.000Z",
                history: []
            },
            {
                id: "AST-002",
                name: "Lab Microscope",
                category: "Lab Equipment",
                location: "Science Lab",
                condition: "Fair",
                status: "Issue Reported",
                lastServiceDate: "2026-04-20",
                nextServiceDate: "2026-10-20",
                assignedTechnician: null,
                createdAt: "2026-01-10T09:05:00.000Z",
                history: []
            },
            {
                id: "AST-003",
                name: "Office AC Unit",
                category: "HVAC",
                location: "Office Area",
                condition: "Fair",
                status: "Under Maintenance",
                lastServiceDate: "2026-06-01",
                nextServiceDate: "2026-12-01",
                assignedTechnician: "Ahmed Khan",
                createdAt: "2026-01-12T10:00:00.000Z",
                history: []
            },
            {
                id: "AST-004",
                name: "Water Cooler - Floor 2",
                category: "Appliance",
                location: "Floor 2 Pantry",
                condition: "Good",
                status: "Operational",
                lastServiceDate: "2026-03-10",
                nextServiceDate: "2026-09-10",
                assignedTechnician: null,
                createdAt: "2026-02-01T08:30:00.000Z",
                history: []
            },
            {
                id: "AST-005",
                name: "Reception Printer",
                category: "Electronics",
                location: "Reception",
                condition: "Poor",
                status: "Out of Service",
                lastServiceDate: "2026-02-28",
                nextServiceDate: "2026-08-28",
                assignedTechnician: null,
                createdAt: "2026-02-01T08:45:00.000Z",
                history: []
            }
        ],
        issues: [
            {
                id: "ISS-001",
                assetId: "AST-001",
                title: "Display flickering",
                description: "The projector display flickers intermittently and sometimes fails to detect the HDMI input source.",
                category: "Display",
                status: "Reported",
                priority: "Medium",
                reportedBy: "Admin",
                reportedAt: "2026-07-01T14:30:00.000Z",
                assignedTo: null,
                maintenanceNotes: []
            },
            {
                id: "ISS-002",
                assetId: "AST-002",
                title: "Lens blurry",
                description: "The microscope lens produces a blurry image even after adjusting the focus knob through its full range.",
                category: "Optics",
                status: "Assigned",
                priority: "Low",
                reportedBy: "Lab Assistant",
                reportedAt: "2026-07-02T10:15:00.000Z",
                assignedTo: "Sara Tariq",
                maintenanceNotes: []
            },
            {
                id: "ISS-003",
                assetId: "AST-003",
                title: "Not cooling",
                description: "The AC unit runs but does not cool the room. Airflow is normal but temperature remains high.",
                category: "Cooling",
                status: "Maintenance In Progress",
                priority: "High",
                reportedBy: "Office Staff",
                reportedAt: "2026-07-03T09:00:00.000Z",
                assignedTo: "Ahmed Khan",
                maintenanceNotes: []
            }
        ]
    };
}

function loadData() {
    var stored = localStorage.getItem("maintainiq_data");
    if (stored) {
        return JSON.parse(stored);
    }
    var seed = getSeedData();
    localStorage.setItem("maintainiq_data", JSON.stringify(seed));
    return seed;
}

function saveData() {
    localStorage.setItem("maintainiq_data", JSON.stringify(appData));
}

let appData = loadData();