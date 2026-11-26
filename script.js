/* =========================================
   DREAMBOARD — WEBORA STUDIO
   MAIN JAVASCRIPT
========================================= */


/* =========================================
   1. SELECT HTML ELEMENTS
========================================= */

const goalForm = document.getElementById("goalForm");
const goalInput = document.getElementById("goalInput");
const goalCategory = document.getElementById("goalCategory");
const goalPriority = document.getElementById("goalPriority");

const goalsList = document.getElementById("goalsList");
const emptyState = document.getElementById("emptyState");

const totalGoalsElement = document.getElementById("totalGoals");
const completedGoalsElement = document.getElementById("completedGoals");
const activeGoalsElement = document.getElementById("activeGoals");

const progressPercentageElement = document.getElementById("progressPercentage");
const circlePercentageElement = document.getElementById("circlePercentage");

const miniProgressFill = document.getElementById("miniProgressFill");
const progressCircle = document.getElementById("progressCircle");

const goalCounter = document.getElementById("goalCounter");

const legendCompleted = document.getElementById("legendCompleted");
const legendActive = document.getElementById("legendActive");

const currentDateElement = document.getElementById("currentDate");

const filterButtons = document.querySelectorAll(".filter-button");
const roomButtons = document.querySelectorAll(".room-button");

const themeToggle = document.getElementById("themeToggle");


/* =========================================
   2. APPLICATION DATA
========================================= */

let goals = [];

let currentFilter = "all";

let editingGoalId = null;


/* =========================================
   3. LOAD SAVED GOALS
========================================= */

function loadGoals() {

    try {

        const savedGoals = localStorage.getItem("dreamGoals");

        if (savedGoals) {

            const parsedGoals = JSON.parse(savedGoals);

            if (Array.isArray(parsedGoals)) {
                goals = parsedGoals;
            }

        }

    } catch (error) {

        console.error("Unable to load saved goals:", error);

        goals = [];

    }

}


/* =========================================
   4. SAVE GOALS
========================================= */

function saveGoals() {

    try {

        localStorage.setItem(
            "dreamGoals",
            JSON.stringify(goals)
        );

    } catch (error) {

        console.error("Unable to save goals:", error);

        alert("Your goals could not be saved in this browser.");

    }

}


/* =========================================
   5. GENERATE UNIQUE ID
========================================= */

function generateId() {

    return Date.now().toString() +
        Math.random().toString(36).substring(2, 9);

}


/* =========================================
   6. GET CATEGORY NAME
========================================= */

function getCategoryName(category) {

    const categories = {

        career: "My Career",

        business: "My Business",

        dreams: "My Dreams",

        growth: "My Growth"

    };

    return categories[category] || "My Dreams";

}


/* =========================================
   7. GET PRIORITY NAME
========================================= */

function getPriorityName(priority) {

    const priorities = {

        high: "High Priority",

        medium: "Medium Priority",

        low: "Low Priority"

    };

    return priorities[priority] || "Medium Priority";

}


/* =========================================
   8. ADD NEW GOAL
========================================= */

function addGoal(event) {

    event.preventDefault();

    const title = goalInput.value.trim();

    const category = goalCategory.value;

    const priority = goalPriority.value;

    if (title === "") {

        alert("Please enter a goal.");

        return;

    }

    if (editingGoalId !== null) {

        updateGoal(editingGoalId, title, category, priority);

        return;

    }

    const newGoal = {

        id: generateId(),

        title: title,

        category: category,

        priority: priority,

        completed: false,

        createdAt: new Date().toISOString()

    };

    goals.unshift(newGoal);

    saveGoals();

    renderGoals();

    updateStatistics();

    goalForm.reset();

    goalInput.focus();

}


/* =========================================
   9. EDIT GOAL
========================================= */

function editGoal(id) {

    const goal = goals.find(item => item.id === id);

    if (!goal) {
        return;
    }

    goalInput.value = goal.title;

    goalCategory.value = goal.category;

    goalPriority.value = goal.priority;

    editingGoalId = id;

    const submitButton = goalForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.innerHTML = "<span>✓</span> Save Changes";

    goalInput.focus();

    goalForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


/* =========================================
   10. UPDATE GOAL
========================================= */

function updateGoal(id, title, category, priority) {

    const goal = goals.find(item => item.id === id);

    if (!goal) {
        return;
    }

    goal.title = title;

    goal.category = category;

    goal.priority = priority;

    editingGoalId = null;

    const submitButton = goalForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.innerHTML = "<span>+</span> Add Goal";

    saveGoals();

    renderGoals();

    updateStatistics();

    goalForm.reset();

}


/* =========================================
   11. CANCEL EDITING
========================================= */

function cancelEditing() {

    editingGoalId = null;

    goalForm.reset();

    const submitButton = goalForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.innerHTML = "<span>+</span> Add Goal";

}


/* =========================================
   12. DELETE GOAL
========================================= */

function deleteGoal(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this goal?"
    );

    if (!confirmed) {
        return;
    }

    goals = goals.filter(goal => goal.id !== id);

    if (editingGoalId === id) {

        cancelEditing();

    }

    saveGoals();

    renderGoals();

    updateStatistics();

}


/* =========================================
   13. COMPLETE OR UNCOMPLETE GOAL
========================================= */

function toggleGoal(id) {

    const goal = goals.find(item => item.id === id);

    if (!goal) {
        return;
    }

    goal.completed = !goal.completed;

    saveGoals();

    renderGoals();

    updateStatistics();

}


/* =========================================
   14. CREATE GOAL HTML
========================================= */

function createGoalElement(goal) {

    const article = document.createElement("article");

    article.className = goal.completed
        ? "goal-item completed"
        : "goal-item";

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "goal-checkbox";

    checkbox.checked = Boolean(goal.completed);

    checkbox.setAttribute(
        "aria-label",
        "Mark goal as completed"
    );

    checkbox.addEventListener("change", function () {

        toggleGoal(goal.id);

    });


    const information = document.createElement("div");

    information.className = "goal-information";


    const title = document.createElement("h4");

    title.textContent = goal.title;


    const description = document.createElement("p");

    description.textContent = goal.completed
        ? "Completed"
        : "Keep working on this goal";


    const badges = document.createElement("div");

    badges.className = "goal-badges";


    const categoryBadge = document.createElement("span");

    categoryBadge.className = "goal-category-badge";

    categoryBadge.textContent = getCategoryName(goal.category);


    const priorityBadge = document.createElement("span");

    priorityBadge.className =
        "goal-priority-badge " + goal.priority;

    priorityBadge.textContent = getPriorityName(goal.priority);


    badges.appendChild(categoryBadge);

    badges.appendChild(priorityBadge);


    information.appendChild(title);

    information.appendChild(description);

    information.appendChild(badges);


    const actions = document.createElement("div");

    actions.className = "goal-actions";


    const editButton = document.createElement("button");

    editButton.type = "button";

    editButton.className = "goal-action-button";

    editButton.textContent = "✎";

    editButton.title = "Edit goal";

    editButton.setAttribute("aria-label", "Edit goal");

    editButton.addEventListener("click", function () {

        editGoal(goal.id);

    });


    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className = "goal-action-button delete";

    deleteButton.textContent = "×";

    deleteButton.title = "Delete goal";

    deleteButton.setAttribute("aria-label", "Delete goal");

    deleteButton.addEventListener("click", function () {

        deleteGoal(goal.id);

    });


    actions.appendChild(editButton);

    actions.appendChild(deleteButton);


    article.appendChild(checkbox);

    article.appendChild(information);

    article.appendChild(actions);


    return article;

}


/* =========================================
   15. DISPLAY GOALS
========================================= */

function renderGoals() {

    goalsList.innerHTML = "";

    const filteredGoals = goals.filter(goal => {

        if (currentFilter === "active") {

            return !goal.completed;

        }

        if (currentFilter === "completed") {

            return goal.completed;

        }

        return true;

    });


    if (filteredGoals.length === 0) {

        const emptyMessage = document.createElement("div");

        emptyMessage.className = "empty-state";


        const icon = document.createElement("div");

        icon.className = "empty-state-icon";

        icon.textContent = "✧";


        const heading = document.createElement("h4");

        const paragraph = document.createElement("p");


        if (currentFilter === "completed") {

            heading.textContent = "No completed goals yet";

            paragraph.textContent =
                "Complete a goal and it will appear here.";

        } else if (currentFilter === "active") {

            heading.textContent = "No active goals";

            paragraph.textContent =
                "All your goals are completed. Great work!";

        } else {

            heading.textContent = "Your journey starts here";

            paragraph.textContent =
                "Add your first goal and take a step towards your future.";

        }


        emptyMessage.appendChild(icon);

        emptyMessage.appendChild(heading);

        emptyMessage.appendChild(paragraph);


        goalsList.appendChild(emptyMessage);

    } else {

        filteredGoals.forEach(goal => {

            const goalElement = createGoalElement(goal);

            goalsList.appendChild(goalElement);

        });

    }


    updateGoalCounter();

}


/* =========================================
   16. UPDATE GOAL COUNTER
========================================= */

function updateGoalCounter() {

    const total = goals.length;

    goalCounter.textContent =
        total + (total === 1 ? " goal" : " goals");

}


/* =========================================
   17. UPDATE STATISTICS
========================================= */

function updateStatistics() {

    const total = goals.length;

    const completed = goals.filter(
        goal => goal.completed
    ).length;

    const active = total - completed;


    let percentage = 0;

    if (total > 0) {

        percentage = Math.round(
            (completed / total) * 100
        );

    }


    totalGoalsElement.textContent = total;

    completedGoalsElement.textContent = completed;

    activeGoalsElement.textContent = active;


    progressPercentageElement.textContent =
        percentage + "%";

    circlePercentageElement.textContent =
        percentage + "%";


    miniProgressFill.style.width =
        percentage + "%";


    const degrees = percentage * 3.6;

    progressCircle.style.background =
        `conic-gradient(
            #9270ff 0deg,
            #d16cff ${degrees}deg,
            rgba(255,255,255,0.07) ${degrees}deg
        )`;


    legendCompleted.textContent = completed;

    legendActive.textContent = active;

}


/* =========================================
   18. FILTER GOALS
========================================= */

function filterGoals(filter) {

    currentFilter = filter;

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === filter
        );

    });

    renderGoals();

}


/* =========================================
   19. UPDATE CURRENT DATE
========================================= */

function updateCurrentDate() {

    if (!currentDateElement) {
        return;
    }

    const today = new Date();

    currentDateElement.textContent =
        today.toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

}


/* =========================================
   20. FORM EVENT
========================================= */

goalForm.addEventListener("submit", addGoal);


/* =========================================
   21. FILTER BUTTON EVENTS
========================================= */

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        filterGoals(this.dataset.filter);

    });

});


/* =========================================
   22. INITIALIZE APPLICATION
========================================= */

function initializeDreamBoard() {

    loadGoals();

    renderGoals();

    updateStatistics();

    updateCurrentDate();

}


initializeDreamBoard();
/* =========================================
   23. FUTURE ROOMS DATA
========================================= */

const roomsData = {

    career: {
        title: "My Career",
        description: "Plan your professional future.",
        storageKey: "dreamCareer"
    },

    business: {
        title: "My Business",
        description: "Build your business ideas.",
        storageKey: "dreamBusiness"
    },

    dreams: {
        title: "My Dreams",
        description: "Keep your biggest dreams alive.",
        storageKey: "dreamPersonal"
    },

    growth: {
        title: "My Growth",
        description: "Invest in your personal development.",
        storageKey: "dreamGrowth"
    }

};


/* =========================================
   24. ROOM ELEMENT
========================================= */

let activeRoom = null;

let roomDetailElement = null;


/* =========================================
   25. LOAD ROOM DATA
========================================= */

function loadRoomData(roomName) {

    const room = roomsData[roomName];

    if (!room) {
        return [];
    }

    try {

        const savedData = localStorage.getItem(
            room.storageKey
        );

        if (!savedData) {
            return [];
        }

        const parsedData = JSON.parse(savedData);

        return Array.isArray(parsedData)
            ? parsedData
            : [];

    } catch (error) {

        console.error("Unable to load room data:", error);

        return [];

    }

}


/* =========================================
   26. SAVE ROOM DATA
========================================= */

function saveRoomData(roomName, data) {

    const room = roomsData[roomName];

    if (!room) {
        return;
    }

    try {

        localStorage.setItem(
            room.storageKey,
            JSON.stringify(data)
        );

    } catch (error) {

        console.error("Unable to save room data:", error);

        alert("Unable to save this information.");

    }

}


/* =========================================
   27. CREATE ROOM CONTAINER
========================================= */

function createRoomContainer() {

    if (roomDetailElement) {
        return;
    }

    roomDetailElement = document.createElement("section");

    roomDetailElement.className = "room-detail";

    roomDetailElement.id = "roomDetail";

    roomDetailElement.hidden = true;

    const roomsGrid = document.querySelector(".rooms-grid");

    if (roomsGrid) {

        roomsGrid.insertAdjacentElement(
            "afterend",
            roomDetailElement
        );

    }

}


/* =========================================
   28. OPEN A ROOM
========================================= */

function openRoom(roomName) {

    const room = roomsData[roomName];

    if (!room) {
        return;
    }

    createRoomContainer();

    activeRoom = roomName;

    const savedItems = loadRoomData(roomName);

    roomDetailElement.hidden = false;

    roomDetailElement.innerHTML = "";


    const header = document.createElement("div");

    header.className = "room-detail-header";


    const headingContainer = document.createElement("div");


    const heading = document.createElement("h3");

    heading.textContent = room.title;


    const description = document.createElement("p");

    description.textContent = room.description;

    description.style.color = "var(--text-muted)";

    description.style.fontSize = "11px";

    description.style.marginTop = "6px";


    headingContainer.appendChild(heading);

    headingContainer.appendChild(description);


    const closeButton = document.createElement("button");

    closeButton.type = "button";

    closeButton.className = "room-close-button";

    closeButton.textContent = "×";

    closeButton.setAttribute("aria-label", "Close room");

    closeButton.addEventListener("click", closeRoom);


    header.appendChild(headingContainer);

    header.appendChild(closeButton);


    roomDetailElement.appendChild(header);


    createRoomForm(roomName);

    displayRoomItems(roomName);


    roomDetailElement.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


/* =========================================
   29. CREATE ROOM FORM
========================================= */

function createRoomForm(roomName) {

    const form = document.createElement("form");

    form.className = "room-detail-form";

    form.id = "roomItemForm";


    const titleLabel = document.createElement("label");

    titleLabel.textContent = "What would you like to add?";


    const titleInput = document.createElement("input");

    titleInput.type = "text";

    titleInput.id = "roomItemTitle";

    titleInput.placeholder = "Write your idea here...";

    titleInput.maxLength = 150;

    titleInput.required = true;


    const noteLabel = document.createElement("label");

    noteLabel.textContent = "Additional details";


    const noteInput = document.createElement("textarea");

    noteInput.id = "roomItemNote";

    noteInput.placeholder = "Add more details about your idea...";

    noteInput.maxLength = 1000;


    const submitButton = document.createElement("button");

    submitButton.type = "submit";

    submitButton.textContent = "Save to My Room";


    form.appendChild(titleLabel);

    form.appendChild(titleInput);

    form.appendChild(noteLabel);

    form.appendChild(noteInput);

    form.appendChild(submitButton);


    form.addEventListener("submit", function(event) {

        event.preventDefault();

        addRoomItem(roomName);

    });


    roomDetailElement.appendChild(form);

}


/* =========================================
   30. ADD ITEM TO ROOM
========================================= */

function addRoomItem(roomName) {

    const titleInput = document.getElementById("roomItemTitle");

    const noteInput = document.getElementById("roomItemNote");

    const title = titleInput.value.trim();

    const note = noteInput.value.trim();


    if (!title) {

        alert("Please enter a title.");

        return;

    }


    const items = loadRoomData(roomName);


    const newItem = {

        id: generateId(),

        title: title,

        note: note,

        createdAt: new Date().toISOString()

    };


    items.unshift(newItem);

    saveRoomData(roomName, items);


    displayRoomItems(roomName);


    titleInput.value = "";

    noteInput.value = "";

    titleInput.focus();

}


/* =========================================
   31. DISPLAY ROOM ITEMS
========================================= */

function displayRoomItems(roomName) {

    const items = loadRoomData(roomName);


    const oldList = roomDetailElement.querySelector(
        ".room-items-list"
    );

    if (oldList) {
        oldList.remove();
    }


    const list = document.createElement("div");

    list.className = "room-items-list";

    list.style.marginTop = "25px";

    list.style.display = "flex";

    list.style.flexDirection = "column";

    list.style.gap = "12px";


    const listHeading = document.createElement("h4");

    listHeading.textContent = "My Saved Ideas";

    listHeading.style.fontSize = "15px";

    list.appendChild(listHeading);


    if (items.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent =
            "Your room is empty. Add your first idea above.";

        emptyMessage.style.color = "var(--text-muted)";

        emptyMessage.style.fontSize = "11px";

        list.appendChild(emptyMessage);

    } else {

        items.forEach(item => {

            const card = document.createElement("article");

            card.style.padding = "15px";

            card.style.border = "1px solid var(--border)";

            card.style.borderRadius = "12px";

            card.style.background = "rgba(255,255,255,0.025)";


            const title = document.createElement("h4");

            title.textContent = item.title;

            title.style.fontSize = "13px";


            const note = document.createElement("p");

            note.textContent = item.note || "No additional details.";

            note.style.color = "var(--text-muted)";

            note.style.fontSize = "11px";

            note.style.marginTop = "7px";


            const deleteButton = document.createElement("button");

            deleteButton.type = "button";

            deleteButton.textContent = "Delete";

            deleteButton.style.marginTop = "12px";

            deleteButton.style.padding = "7px 12px";

            deleteButton.style.border = "1px solid var(--border)";

            deleteButton.style.borderRadius = "7px";

            deleteButton.style.background = "transparent";

            deleteButton.style.color = "var(--red)";

            deleteButton.style.fontSize = "10px";


            deleteButton.addEventListener("click", function() {

                deleteRoomItem(roomName, item.id);

            });


            card.appendChild(title);

            card.appendChild(note);

            card.appendChild(deleteButton);


            list.appendChild(card);

        });

    }


    roomDetailElement.appendChild(list);

}


/* =========================================
   32. DELETE ROOM ITEM
========================================= */

function deleteRoomItem(roomName, itemId) {

    const confirmed = confirm(
        "Do you want to delete this idea?"
    );

    if (!confirmed) {
        return;
    }


    let items = loadRoomData(roomName);


    items = items.filter(item => {

        return item.id !== itemId;

    });


    saveRoomData(roomName, items);

    displayRoomItems(roomName);

}


/* =========================================
   33. CLOSE ROOM
========================================= */

function closeRoom() {

    if (!roomDetailElement) {
        return;
    }

    roomDetailElement.hidden = true;

    roomDetailElement.innerHTML = "";

    activeRoom = null;

}


/* =========================================
   34. ROOM BUTTON EVENTS
========================================= */

roomButtons.forEach(button => {

    button.addEventListener("click", function() {

        const roomName = this.dataset.room;

        openRoom(roomName);

    });

});


/* =========================================
   35. THEME TOGGLE
========================================= */

function toggleTheme() {

    const root = document.documentElement;

    const isLight = root.dataset.theme === "light";


    if (isLight) {

        root.dataset.theme = "dark";

        root.style.setProperty(
            "--background",
            "#090817"
        );

        root.style.setProperty(
            "--surface",
            "#15132b"
        );

        root.style.setProperty(
            "--text",
            "#f4f1ff"
        );

        root.style.setProperty(
            "--text-muted",
            "#a49fbd"
        );

        themeToggle.textContent = "☼";

    } else {

        root.dataset.theme = "light";

        root.style.setProperty(
            "--background",
            "#f4f1ff"
        );

        root.style.setProperty(
            "--surface",
            "#ffffff"
        );

        root.style.setProperty(
            "--text",
            "#201a38"
        );

        root.style.setProperty(
            "--text-muted",
            "#716a88"
        );

        themeToggle.textContent = "☾";

    }

}


if (themeToggle) {

    themeToggle.addEventListener(
        "click",
        toggleTheme
    );

}


/* =========================================
   36. NAVIGATION ACTIVE STATE
========================================= */

const navigationLinks = document.querySelectorAll(
    ".nav-link"
);

navigationLinks.forEach(link => {

    link.addEventListener("click", function() {

        navigationLinks.forEach(item => {

            item.classList.remove("active");

        });

        this.classList.add("active");

    });

});


/* =========================================
   37. FINAL APPLICATION CHECK
========================================= */

console.log("DreamBoard is ready!");

console.log("Goals loaded:", goals.length);

console.log("Future rooms initialized:", Object.keys(roomsData).length);
/* =====================================
   DREAMBOARD - 3D PARTICLE HEART
===================================== */

(function startParticleHeart() {

    const heartCanvas = document.getElementById("heartCanvas");

    if (!heartCanvas) return;

    const heartCtx = heartCanvas.getContext("2d");

    if (!heartCtx) return;

    let heartWidth = 0;
    let heartHeight = 0;
    let heartParticles = [];
    let heartRotation = 0;
    let heartAnimationId;

    const HEART_PARTICLE_COUNT = 1800;

    // CREATE HEART PARTICLES

    function createHeartParticles() {

        heartParticles = [];

        for (let i = 0; i < HEART_PARTICLE_COUNT; i++) {

            const angle = Math.random() * Math.PI * 2;

            const heartX =
                16 * Math.pow(Math.sin(angle), 3);

            const heartY =
                13 * Math.cos(angle)
                - 5 * Math.cos(2 * angle)
                - 2 * Math.cos(3 * angle)
                - Math.cos(4 * angle);

            const distance = Math.sqrt(Math.random());

            heartParticles.push({

                x: (heartX / 17) * distance,
                y: (heartY / 17) * distance,

                z: (Math.random() - 0.5) * 1.2,

                size: Math.random() * 1.7 + 0.5,

                brightness: Math.random() * 0.6 + 0.4,

                speed: Math.random() * 0.025 + 0.005,

                phase: Math.random() * Math.PI * 2

            });
        }
    }

    // RESIZE CANVAS

    function resizeHeartCanvas() {

        const rect = heartCanvas.getBoundingClientRect();

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        heartWidth = rect.width;
        heartHeight = rect.height;

        heartCanvas.width = heartWidth * pixelRatio;
        heartCanvas.height = heartHeight * pixelRatio;

        heartCtx.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );
    }

    // DRAW BACKGROUND PARTICLES

    function drawHeartStars(time) {

        for (let i = 0; i < 55; i++) {

            const x = (i * 137.5) % heartWidth;
            const y = (i * 83.7) % heartHeight;

            const opacity =
                0.15 + Math.abs(Math.sin(time * 0.001 + i)) * 0.4;

            heartCtx.beginPath();

            heartCtx.arc(
                x,
                y,
                0.8,
                0,
                Math.PI * 2
            );

            heartCtx.fillStyle =
                `rgba(80, 160, 255, ${opacity})`;

            heartCtx.fill();
        }
    }

    // DRAW THE 3D HEART

    function drawParticleHeart(time) {

        heartCtx.clearRect(
            0,
            0,
            heartWidth,
            heartHeight
        );

        drawHeartStars(time);

        const centerX = heartWidth / 2;
        const centerY = heartHeight / 2 - 15;

        const heartSize = Math.min(
            heartWidth * 0.39,
            175
        );

        const rotation = heartRotation;

        const tilt = -0.12;

        const renderedParticles = [];

        heartParticles.forEach((particle) => {

            // ROTATION ON Y AXIS

            const rotatedX =
                particle.x * Math.cos(rotation)
                - particle.z * Math.sin(rotation);

            const rotatedZ =
                particle.x * Math.sin(rotation)
                + particle.z * Math.cos(rotation);

            // SLIGHT 3D TILT

            const rotatedY =
                particle.y * Math.cos(tilt)
                - rotatedZ * Math.sin(tilt);

            const depth =
                particle.y * Math.sin(tilt)
                + rotatedZ * Math.cos(tilt);

            const perspective =
                1 / (1 + depth * 0.18);

            const screenX =
                centerX + rotatedX * heartSize * perspective;

            const screenY =
                centerY - rotatedY * heartSize * perspective;

            renderedParticles.push({

                x: screenX,
                y: screenY,

                depth: depth,

                size: particle.size * perspective,

                brightness:
                    particle.brightness *
                    (0.65 + Math.sin(
                        time * particle.speed + particle.phase
                    ) * 0.35)

            });

        });

        // DRAW BACK PARTICLES FIRST

        renderedParticles.sort((a, b) => a.depth - b.depth);

        renderedParticles.forEach((particle) => {

            const glow = particle.brightness;

            heartCtx.beginPath();

            heartCtx.arc(
                particle.x,
                particle.y,
                particle.size,
                0,
                Math.PI * 2
            );

            heartCtx.fillStyle =
                `rgba(65, 155, 255, ${glow})`;

            heartCtx.shadowBlur = 9;
            heartCtx.shadowColor = "#168bff";

            heartCtx.fill();

            // BRIGHT PARTICLE CENTER

            heartCtx.beginPath();

            heartCtx.arc(
                particle.x,
                particle.y,
                particle.size * 0.35,
                0,
                Math.PI * 2
            );

            heartCtx.fillStyle =
                `rgba(225, 245, 255, ${glow})`;

            heartCtx.shadowBlur = 14;
            heartCtx.shadowColor = "#ffffff";

            heartCtx.fill();

        });

        heartCtx.shadowBlur = 0;

        // ROTATION SPEED

        heartRotation += 0.0035;

    }

    // ANIMATION LOOP

    function animateParticleHeart(time) {

        drawParticleHeart(time);

        heartAnimationId =
            requestAnimationFrame(animateParticleHeart);

    }

    // INITIALIZATION

    function initializeParticleHeart() {

        cancelAnimationFrame(heartAnimationId);

        resizeHeartCanvas();

        createHeartParticles();

        animateParticleHeart(0);

    }

    window.addEventListener(
        "resize",
        resizeHeartCanvas
    );

    initializeParticleHeart();

})();
