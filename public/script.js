
const form = document.getElementById("itemForm");
const itemList = document.getElementById("itemList");
const message = document.getElementById("message");

// Display all items
async function loadItems() {
    try {
        const response = await fetch("/api/items/all");
        const items = await response.json();
        // Update dashboard statistics
document.getElementById("totalItems").textContent = items.length;

document.getElementById("lostItems").textContent =
    items.filter(item => item.status === "Lost").length;

document.getElementById("foundItems").textContent =
    items.filter(item => item.status === "Found").length;

        itemList.innerHTML = "";

        items.forEach(item => {
            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <p>Category: ${item.category}</p>
                <p>Location: ${item.location}</p>
                <p>Status: ${item.status}</p>
<p>Contact: ${item.contact}</p>

${item.status === "Found" ? `
    <button onclick="claimItem('${item._id}')">
        Claim This Item
    </button>
` : ""}

<hr>
            `;

            itemList.appendChild(div);
        });

    } catch (error) {
        itemList.innerHTML = "Unable to load items.";
    }
}

// Submit a new item
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const item = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        category: document.getElementById("category").value,
        location: document.getElementById("location").value,
        status: document.getElementById("status").value,
        contact: document.getElementById("contact").value
    };

    try {
        const response = await fetch("/api/items", {
            method: "POST",
           
headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("token")
},

            body: JSON.stringify(item)
        });

        const result = await response.json();

        if (response.ok) {
            message.textContent = "Item submitted successfully!";
            form.reset();
            loadItems();
        } else {
            message.textContent = result.message || "Submission failed.";
        }

    } catch (error) {
        message.textContent = "Unable to submit item.";
    }
});

// Search items
async function searchItems() {
    const keyword = document.getElementById("searchInput").value;
    const category = document.getElementById("categoryFilter").value;
const status = document.getElementById("statusFilter").value;
const sort = document.getElementById("sortFilter").value;

    try {
        const response = await fetch(
            `/api/items/search?keyword=${encodeURIComponent(keyword)}&category=${encodeURIComponent(category)}&status=${encodeURIComponent(status)}&sort=${sort}`
        );

        const items = await response.json();

        itemList.innerHTML = "";

        if (items.length === 0) {
            itemList.innerHTML = "<p>No items found.</p>";
            return;
        }

        items.forEach(item => {
            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <p>Category: ${item.category}</p>
                <p>Location: ${item.location}</p>
                <p>Status: ${item.status}</p>
                <p>Contact: ${item.contact}</p>

                ${item.status === "Found" ? `
                    <button onclick="claimItem('${item._id}')">
                         Claim This Item
                    </button>
            ` : ""}

            <hr>
            `;

            itemList.appendChild(div);
        });

    } catch (error) {
        itemList.innerHTML = "<p>Search failed.</p>";
    }
}

// Load items when page opens
loadItems();
// Logout function
function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    alert("You have logged out successfully!");

    window.location.href = "/";
}

const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const user = {
        name: document.getElementById("regName").value,
        email: document.getElementById("regEmail").value,
        password: document.getElementById("regPassword").value
    };

    try {
        const response = await fetch("/api/users/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(user)
        });

        const result = await response.json();

        document.getElementById("authMessage").textContent =
            result.message;

        if (response.ok) {
            registerForm.reset();
        }

    } catch (error) {
        document.getElementById("authMessage").textContent =
            "Registration failed!";
    }
});

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const user = {
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
    };

    try {
        const response = await fetch("/api/users/login", {
            method: "POST",
           headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("token")
},
            body: JSON.stringify(user)
        });

        const result = await response.json();

        document.getElementById("authMessage").textContent =
            result.message;

        if (response.ok) {
            localStorage.setItem("token", result.token);
            localStorage.setItem("user", JSON.stringify(result.user));

            loginForm.reset();
        }

    } catch (error) {
        document.getElementById("authMessage").textContent =
            "Login failed!";
    }
});

// Load items reported by the logged-in student
async function loadMyItems() {
    const myItemList = document.getElementById("myItemList");

    const token = localStorage.getItem("token");

    if (!token) {
        myItemList.innerHTML = "<p>Please login first.</p>";
        return;
    }

    try {
        const response = await fetch("/api/items/my-items", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const items = await response.json();

        myItemList.innerHTML = "";

        if (!response.ok) {
            myItemList.innerHTML = "<p>" + items.message + "</p>";
            return;
        }

        if (items.length === 0) {
            myItemList.innerHTML = "<p>You have not reported any items yet.</p>";
            return;
        }

        items.forEach(item => {
            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <p>Category: ${item.category}</p>
                <p>Location: ${item.location}</p>
                <p>Status: ${item.status}</p>
                <hr>
            `;

            myItemList.appendChild(div);
        });

    } catch (error) {
        myItemList.innerHTML = "<p>Unable to load your items.</p>";
    }
}
// Submit a claim from the website
async function claimItem(itemId) {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        return;
    }

    const message = prompt(
        "Why does this item belong to you?"
    );

    if (!message) {
        return;
    }

    try {
        const response = await fetch("/api/claims", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                itemId: itemId,
                message: message
            })
        });

        const result = await response.json();

        alert(result.message);

    } catch (error) {
        alert("Unable to submit claim.");
    }
}
// Load claims submitted by logged-in student
async function loadMyClaims() {

    const myClaimList = document.getElementById("myClaimList");

    const token = localStorage.getItem("token");

    if (!token) {
        myClaimList.innerHTML = "<p>Please login first.</p>";
        return;
    }

    try {
        const response = await fetch("/api/claims/my-claims", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const claims = await response.json();

        myClaimList.innerHTML = "";

        if (!response.ok) {
            myClaimList.innerHTML = "<p>" + claims.message + "</p>";
            return;
        }

        if (claims.length === 0) {
            myClaimList.innerHTML = "<p>You have not submitted any claims.</p>";
            return;
        }

        claims.forEach(claim => {

            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${claim.itemId ? claim.itemId.title : "Item unavailable"}</h3>
                <p>Message: ${claim.message}</p>
                <p>Status: ${claim.status}</p>
                <hr>
            `;

            myClaimList.appendChild(div);
        });

    } catch (error) {
        myClaimList.innerHTML = "<p>Unable to load claims.</p>";
    }
}
// Load all student claims (Admin only)
async function loadAllClaims() {

    const adminClaimList = document.getElementById("adminClaimList");

    const token = localStorage.getItem("token");

    if (!token) {
        adminClaimList.innerHTML = "<p>Please login first.</p>";
        return;
    }

    try {
        const response = await fetch("/api/claims/all", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const claims = await response.json();

        adminClaimList.innerHTML = "";

        if (!response.ok) {
            adminClaimList.innerHTML = "<p>" + claims.message + "</p>";
            return;
        }

        if (claims.length === 0) {
            adminClaimList.innerHTML = "<p>No claims available.</p>";
            return;
        }

        claims.forEach(claim => {

            const div = document.createElement("div");

            div.innerHTML = `
                <h3>${claim.itemId ? claim.itemId.title : "Item unavailable"}</h3>
                <p>Student: ${claim.studentEmail}</p>
                <p>Message: ${claim.message}</p>
                <p>Status: ${claim.status}</p>

                <button onclick="updateClaimStatus('${claim._id}', 'Approved')">
                    Approve
                </button>

                <button onclick="updateClaimStatus('${claim._id}', 'Rejected')">
                    Reject
                </button>

                <hr>
            `;

            adminClaimList.appendChild(div);
        });

    } catch (error) {
        adminClaimList.innerHTML = "<p>Unable to load claims.</p>";
    }
}
// Update claim status from Admin Dashboard
async function updateClaimStatus(claimId, status) {

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(
            `/api/claims/${claimId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    status: status
                })
            }
        );

        const result = await response.json();

        alert(result.message);

        if (response.ok) {
            loadAllClaims();
        }

    } catch (error) {
        alert("Unable to update claim status.");
    }
}
// Show Admin Dashboard only to admins
const adminSection = document.getElementById("adminClaims");

const loggedInUser = JSON.parse(
    localStorage.getItem("user") || "null"
);

if (adminSection) {
    if (loggedInUser && loggedInUser.role === "admin") {
        adminSection.style.display = "block";
    } else {
        adminSection.style.display = "none";
    }
}
