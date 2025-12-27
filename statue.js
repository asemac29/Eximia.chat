/*
  Eximia Synergy - Status System
  Features:
  - Upload text/image/video status
  - Auto-expire after 24 hours
  - Display active statuses
  - Paid boost support (flag-based)
*/

// API base
const API_URL = "http://localhost:5000/api/status";

// DOM elements
const statusInput = document.getElementById("statusText");
const mediaInput = document.getElementById("statusMedia");
const statusList = document.getElementById("statusList");

// Auth token
const token = localStorage.getItem("token");

/* ---------------------------
   POST STATUS
---------------------------- */
async function postStatus(boost = false) {
  const formData = new FormData();
  formData.append("text", statusInput.value);
  formData.append("boosted", boost);

  if (mediaInput.files.length > 0) {
    formData.append("media", mediaInput.files[0]);
  }

  const res = await fetch(API_URL + "/create", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  });

  const data = await res.json();

  if (res.ok) {
    statusInput.value = "";
    mediaInput.value = "";
    loadStatuses();
  } else {
    alert(data.error || "Failed to post status");
  }
}

/* ---------------------------
   LOAD ACTIVE STATUSES
---------------------------- */
async function loadStatuses() {
  statusList.innerHTML = "";

  const res = await fetch(API_URL + "/active", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const statuses = await res.json();

  statuses.forEach(status => {
    const div = document.createElement("div");
    div.className = "status-item";

    if (status.text) {
      const p = document.createElement("p");
      p.textContent = status.text;
      div.appendChild(p);
    }

    if (status.media) {
      if (status.mediaType === "image") {
        const img = document.createElement("img");
        img.src = status.media;
        div.appendChild(img);
      }

      if (status.mediaType === "video") {
        const video = document.createElement("video");
        video.src = status.media;
        video.controls = true;
        div.appendChild(video);
      }
    }

    if (status.boosted) {
      const badge = document.createElement("span");
      badge.className = "boost-badge";
      badge.textContent = "BOOSTED";
      div.appendChild(badge);
    }

    statusList.appendChild(div);
  });
}

/* ---------------------------
   AUTO LOAD ON PAGE OPEN
---------------------------- */
loadStatuses();

/* ---------------------------
   OPTIONAL: REAL-TIME UPDATES
---------------------------- */
// If using Socket.IO
// socket.on("newStatus", loadStatuses);
