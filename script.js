
const form = document.getElementById("learningForm");
const learningList = document.getElementById("learningList");
const search = document.getElementById("search");
const totalCount = document.getElementById("totalCount");

let db;

// Create browser database
const request = indexedDB.open("MyLearningDatabase", 1);

request.onupgradeneeded = function(event) {
    db = event.target.result;

    db.createObjectStore("learnings", {
        keyPath: "id",
        autoIncrement: true
    });
};

request.onsuccess = function(event) {
    db = event.target.result;
    displayLearnings();
};

request.onerror = function() {
    alert("Database could not be opened.");
};

// Save learning
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value;
    const category = document.getElementById("category").value;
    const content = document.getElementById("content").value;
    const files = Array.from(
        document.getElementById("files").files
    );

    const learning = {
        title: title,
        category: category,
        content: content,
        files: files,
        date: new Date().toLocaleDateString()
    };

    const transaction = db.transaction(
        ["learnings"], "readwrite"
    );

    transaction.objectStore("learnings").add(learning);

    transaction.oncomplete = function() {
        alert("Learning saved successfully!");

        form.reset();
        displayLearnings();
    };

    transaction.onerror = function() {
        alert("Unable to save learning.");
    };
});

// Display saved learnings
function displayLearnings() {

    const transaction = db.transaction(
        ["learnings"], "readonly"
    );

    const store = transaction.objectStore("learnings");

    const request = store.getAll();

    request.onsuccess = function() {

        const learnings = request.result;

        learningList.innerHTML = "";

        totalCount.textContent =
            learnings.length + " Learnings Saved";

        const keyword = search.value.toLowerCase();

        const filtered = learnings.filter(item =>
            item.title.toLowerCase().includes(keyword) ||
            item.category.toLowerCase().includes(keyword) ||
            item.content.toLowerCase().includes(keyword)
        );

        if (filtered.length === 0) {
            learningList.textContent =
                "No learning content found.";
            return;
        }

        filtered.reverse().forEach(item => {

            const card = document.createElement("div");
            card.className = "learning-card";

            const heading = document.createElement("h3");
            heading.textContent = item.title;

            const category = document.createElement("div");
            category.className = "category";
            category.textContent = item.category;

            const date = document.createElement("small");
            date.textContent = "Saved: " + item.date;

            const content = document.createElement("p");
            content.textContent = item.content;

            card.appendChild(heading);
            card.appendChild(category);
            card.appendChild(date);
            card.appendChild(content);

            // Show attached files
            item.files.forEach(file => {

                const url = URL.createObjectURL(file);

                const link = document.createElement("a");
                link.href = url;
                link.download = file.name;
                link.textContent = "📎 " + file.name;

                if (file.type.startsWith("image/") ||
                    file.type === "application/pdf") {

                    link.target = "_blank";
                    link.rel = "noopener";
                    link.removeAttribute("download");
                }

                card.appendChild(link);

            });

            // Delete button
            const deleteBtn = document.createElement("button");

            deleteBtn.textContent = "Delete Learning";
            deleteBtn.className = "delete-btn";

            deleteBtn.onclick = function() {
                deleteLearning(item.id);
            };

            card.appendChild(deleteBtn);

            learningList.appendChild(card);

        });

    };
}

// Search learning
search.addEventListener("input", displayLearnings);

// Delete learning
function deleteLearning(id) {

    if (!confirm("Are you sure you want to delete this learning?")) {
        return;
    }

    const transaction = db.transaction(
        ["learnings"], "readwrite"
    );

    transaction.objectStore("learnings").delete(id);

    transaction.oncomplete = function() {
        displayLearnings();
    };
}
