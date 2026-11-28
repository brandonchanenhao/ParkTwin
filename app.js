(function () {
  const vehicleRegistry = {
    "UTM-0001": {
      stickerId: "UTM-0001",
      plate: "JG 1234 J",
      owner: "Ali",
      matricOrStaff: "A25CS001",
      contact: "012-345 6789",
      vehicle: "Registered UTM Vehicle"
    },
    "UTM-8842": {
      stickerId: "UTM-2026-8842",
      plate: "JXX 4921",
      owner: "Ahmad Daniel Bin Roslan",
      matricOrStaff: "A25CS0000 (Student)",
      contact: "012-345 6789",
      vehicle: "Perodua Myvi (White)"
    }
  };

  function getActiveStickerKey() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("sticker");
    if (!raw) return "UTM-8842";
    return raw.replace(/^#/, "").trim().toUpperCase() || "UTM-8842";
  }

  const activeStickerKey = getActiveStickerKey();
  const activeDriver = vehicleRegistry[activeStickerKey] || {
    stickerId: activeStickerKey,
    plate: "Not on file",
    owner: "Registered UTM Driver",
    matricOrStaff: "Verified UTM Member",
    contact: "Hidden",
    vehicle: "Registered UTM Vehicle"
  };

  let nextTicketNumber = 1025;

  const initialTickets = [
    {
      id: "#PT-1024",
      time: "20:32",
      reportedAt: "28 Nov 2026, 20:32",
      shortLocation: "KTR (Block K13)",
      fullLocation: "Kolej Tun Razak (KTR) — Near Block K13",
      reason: "Blocking narrow road / lane",
      status: "Pending",
      driver: {
        stickerId: "UTM-2026-8842",
        plate: "JXX 4921",
        owner: "Ahmad Daniel Bin Roslan",
        matricOrStaff: "A25CS0000 (Student)",
        contact: "012-345 6789",
        vehicle: "Perodua Myvi (White)"
      },
      actionTaken: "",
      remarks: ""
    },
    {
      id: "#PT-1023",
      time: "18:19",
      reportedAt: "28 Nov 2026, 18:19",
      shortLocation: "KTR Parking Zone",
      fullLocation: "Kolej Tun Razak (KTR) — KTR Parking Zone",
      reason: "Occupying two parking bays",
      status: "Pending",
      driver: {
        stickerId: "UTM-2026-4190",
        plate: "VBG 3082",
        owner: "Nurul Aina Binti Hassan",
        matricOrStaff: "A24EC0112 (Student)",
        contact: "013-774 2219",
        vehicle: "Proton Saga (Silver)"
      },
      actionTaken: "",
      remarks: ""
    },
    {
      id: "#PT-1022",
      time: "18:03",
      reportedAt: "28 Nov 2026, 18:03",
      shortLocation: "Arked Meranti",
      fullLocation: "Arked Meranti — Main Loading Bay",
      reason: "Double parking",
      status: "Resolved",
      driver: {
        stickerId: "UTM-2026-1105",
        plate: "JQU 7741",
        owner: "Lim Wei Jie",
        matricOrStaff: "S19842 (Staff)",
        contact: "019-821 4403",
        vehicle: "Honda City (Grey)"
      },
      actionTaken: "Automated Alert Sent",
      remarks: "Vehicle moved 10 minutes after alert."
    }
  ];

  // Baseline dashboard counts as specified (4 Pending, 8 Resolved, 12 Total)
  let basePendingOffset = 2; // 2 additional pending tickets not in the 3-row sample list
  let baseResolvedOffset = 7; // 7 additional resolved tickets not in the 3-row sample list

  let activeView = "resident";
  let currentFilter = "All";
  let selectedTicketId = "#PT-1024";

  // Elements: View Switcher
  const switchResidentBtn = document.getElementById("switch-resident");
  const switchSecurityBtn = document.getElementById("switch-security");
  const viewResident = document.getElementById("view-resident");
  const viewSecurity = document.getElementById("view-security");

  // Elements: Resident View (1A & 1B)
  const screen1A = document.getElementById("screen-1a");
  const screen1B = document.getElementById("screen-1b");
  const reportForm = document.getElementById("report-form");
  const reasonRadios = document.querySelectorAll('input[name="reason"]');
  const otherReasonWrap = document.getElementById("other-reason-wrap");
  const otherReasonInput = document.getElementById("other-reason-input");
  const locationZoneSelect = document.getElementById("location-zone");
  const locationSpotInput = document.getElementById("location-spot");
  const uploadDropzone = document.getElementById("upload-dropzone");
  const uploadPreview = document.getElementById("upload-preview");
  const removePhotoBtn = document.getElementById("remove-photo-btn");
  const confirmHeadingEl = document.getElementById("confirm-heading");
  const confirmTicketIdEl = document.getElementById("confirm-ticket-id");
  const confirmReasonEl = document.getElementById("confirm-reason");
  const confirmLocationEl = document.getElementById("confirm-location");
  const submitAnotherBtn = document.getElementById("submit-another-btn");
  const vehicleStickerIdEl = document.getElementById("vehicle-sticker-id");

  // Elements: Security View (2A & 2B)
  const screen2A = document.getElementById("screen-2a");
  const screen2B = document.getElementById("screen-2b");
  const metricPendingEl = document.getElementById("metric-pending");
  const metricResolvedEl = document.getElementById("metric-resolved");
  const metricTotalEl = document.getElementById("metric-total");
  const tabAll = document.getElementById("tab-all");
  const tabPending = document.getElementById("tab-pending");
  const tabResolved = document.getElementById("tab-resolved");
  const filterTabs = [tabAll, tabPending, tabResolved];
  const ticketTableBody = document.getElementById("ticket-table-body");
  const ticketCardList = document.getElementById("ticket-card-list");

  const backToListBtn = document.getElementById("back-to-list-btn");
  const inspectTicketTitle = document.getElementById("inspect-ticket-title");
  const inspectStatusBadge = document.getElementById("inspect-status-badge");
  const inspectSticker = document.getElementById("inspect-sticker");
  const inspectPlate = document.getElementById("inspect-plate");
  const inspectOwner = document.getElementById("inspect-owner");
  const inspectId = document.getElementById("inspect-id");
  const inspectContact = document.getElementById("inspect-contact");
  const inspectVehicle = document.getElementById("inspect-vehicle");
  const inspectViolation = document.getElementById("inspect-violation");
  const inspectLocation = document.getElementById("inspect-location");
  const inspectReportedAt = document.getElementById("inspect-reported-at");
  const actionTakenSelect = document.getElementById("action-taken-select");
  const remarksInput = document.getElementById("remarks-input");
  const setPendingBtn = document.getElementById("set-pending-btn");
  const markResolvedBtn = document.getElementById("mark-resolved-btn");

  // Modal Elements
  const enlargePhotoBtn = document.getElementById("enlarge-photo-btn");
  const photoModal = document.getElementById("photo-modal");
  const closeModalBtn = document.getElementById("close-modal-btn");

  function setActiveView(view) {
    activeView = view;
    const isResident = view === "resident";

    viewResident.hidden = !isResident;
    viewSecurity.hidden = isResident;

    switchResidentBtn.classList.toggle("is-active", isResident);
    switchResidentBtn.setAttribute("aria-selected", String(isResident));
    switchSecurityBtn.classList.toggle("is-active", !isResident);
    switchSecurityBtn.setAttribute("aria-selected", String(!isResident));

    if (!isResident) {
      renderDashboard();
    }
  }

  switchResidentBtn.addEventListener("click", function () {
    setActiveView("resident");
  });

  switchSecurityBtn.addEventListener("click", function () {
    setActiveView("security");
  });

  // Resident Screen 1A: Reason "Other" toggle
  function syncOtherReasonVisibility() {
    const selected = document.querySelector('input[name="reason"]:checked');
    const isOther = selected && selected.value === "Other";
    otherReasonWrap.hidden = !isOther;
    if (!isOther) {
      otherReasonInput.value = "";
    }
  }

  reasonRadios.forEach(function (radio) {
    radio.addEventListener("change", syncOtherReasonVisibility);
  });

  // Resident Screen 1A: Static Photo Evidence toggle
  uploadDropzone.addEventListener("click", function () {
    uploadDropzone.hidden = true;
    uploadPreview.hidden = false;
  });

  removePhotoBtn.addEventListener("click", function () {
    uploadPreview.hidden = true;
    uploadDropzone.hidden = false;
  });

  // Resident Screen 1A -> 1B Submit
  reportForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const selectedRadio = document.querySelector('input[name="reason"]:checked');
    let reasonText = selectedRadio ? selectedRadio.value : "Blocking narrow road / lane";
    if (reasonText === "Other") {
      const customReason = otherReasonInput.value.trim();
      reasonText = customReason || "Other";
    }

    const zoneText = locationZoneSelect.value;
    const spotText = locationSpotInput.value.trim() || "Near Block K13";
    const combinedLocation = zoneText + " — " + spotText;

    const ticketId = activeStickerKey === "UTM-8842" && nextTicketNumber === 1025
      ? "#PT-1024"
      : "#PT-" + nextTicketNumber++;

    if (ticketId !== "#PT-1024") {
      initialTickets.unshift({
        id: ticketId,
        time: "20:35",
        reportedAt: "28 Nov 2026, 20:35",
        shortLocation: zoneText + " (" + spotText + ")",
        fullLocation: combinedLocation,
        reason: reasonText,
        status: "Pending",
        driver: activeDriver,
        actionTaken: "",
        remarks: ""
      });
    }

    confirmHeadingEl.textContent = "Report Submitted (Ticket " + ticketId + ")";
    confirmTicketIdEl.textContent = ticketId;
    confirmReasonEl.textContent = reasonText;
    confirmLocationEl.textContent = combinedLocation;

    screen1A.hidden = true;
    screen1B.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });
  });

  // Resident Screen 1B -> 1A Reset
  submitAnotherBtn.addEventListener("click", function () {
    reportForm.reset();
    const defaultRadio = document.querySelector('input[name="reason"][value="Blocking narrow road / lane"]');
    if (defaultRadio) {
      defaultRadio.checked = true;
    }
    syncOtherReasonVisibility();
    uploadPreview.hidden = true;
    uploadDropzone.hidden = false;

    screen1B.hidden = true;
    screen1A.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });
  });

  // Security Portal: Metrics & Tabs
  function getCounts() {
    const visiblePending = initialTickets.filter(function (t) { return t.status === "Pending"; }).length;
    const visibleResolved = initialTickets.filter(function (t) { return t.status === "Resolved"; }).length;
    const pending = visiblePending + basePendingOffset;
    const resolved = visibleResolved + baseResolvedOffset;
    return {
      pending: pending,
      resolved: resolved,
      total: pending + resolved
    };
  }

  function renderStatusTag(status) {
    const cls = status === "Resolved" ? "status-tag status-tag--resolved" : "status-tag";
    return '<span class="' + cls + '">' + status + "</span>";
  }

  function renderDashboard() {
    const counts = getCounts();
    metricPendingEl.textContent = String(counts.pending);
    metricResolvedEl.textContent = String(counts.resolved);
    metricTotalEl.textContent = String(counts.total);

    tabAll.textContent = "All Tickets (" + counts.total + ")";
    tabPending.textContent = "Pending (" + counts.pending + ")";
    tabResolved.textContent = "Resolved (" + counts.resolved + ")";

    const filtered = initialTickets.filter(function (ticket) {
      if (currentFilter === "All") return true;
      return ticket.status === currentFilter;
    });

    // Desktop table rows
    ticketTableBody.innerHTML = filtered.map(function (ticket) {
      return (
        "<tr>" +
        "<td><strong>" + ticket.id + "</strong></td>" +
        "<td>" + ticket.time + "</td>" +
        "<td>" + ticket.shortLocation + "</td>" +
        "<td>" + ticket.reason + "</td>" +
        "<td>" + renderStatusTag(ticket.status) + "</td>" +
        '<td><button type="button" class="inspect-btn" data-ticket-id="' + ticket.id + '">[Inspect]</button></td>' +
        "</tr>"
      );
    }).join("");

    // Mobile stacked cards
    ticketCardList.innerHTML = filtered.map(function (ticket) {
      return (
        '<article class="ticket-card">' +
        '<div class="ticket-card-top">' +
        '<span class="ticket-card-id">' + ticket.id + "</span>" +
        renderStatusTag(ticket.status) +
        "</div>" +
        '<div class="ticket-card-meta">' + ticket.time + " — " + ticket.shortLocation + "</div>" +
        '<div class="ticket-card-reason">' + ticket.reason + "</div>" +
        '<div class="ticket-card-footer">' +
        '<button type="button" class="inspect-btn" data-ticket-id="' + ticket.id + '">[Inspect]</button>' +
        "</div>" +
        "</article>"
      );
    }).join("");
  }

  filterTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      currentFilter = tab.getAttribute("data-filter");
      filterTabs.forEach(function (item) {
        const isMatch = item === tab;
        item.classList.toggle("is-active", isMatch);
        item.setAttribute("aria-selected", String(isMatch));
      });
      renderDashboard();
    });
  });

  function openInspection(ticketId) {
    const ticket = initialTickets.find(function (t) { return t.id === ticketId; });
    if (!ticket) return;
    selectedTicketId = ticket.id;

    inspectTicketTitle.textContent = "Ticket " + ticket.id;
    updateInspectionStatusBadge(ticket.status);

    inspectSticker.textContent = ticket.driver.stickerId;
    inspectPlate.textContent = ticket.driver.plate;
    inspectOwner.textContent = ticket.driver.owner;
    inspectId.textContent = ticket.driver.matricOrStaff;
    inspectContact.textContent = ticket.driver.contact;
    inspectVehicle.textContent = ticket.driver.vehicle;

    inspectViolation.textContent = ticket.reason;
    inspectLocation.textContent = ticket.fullLocation;
    inspectReportedAt.textContent = ticket.reportedAt;

    actionTakenSelect.value = ticket.actionTaken;
    remarksInput.value = ticket.remarks;

    screen2A.hidden = true;
    screen2B.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function updateInspectionStatusBadge(status) {
    inspectStatusBadge.textContent = status;
    inspectStatusBadge.classList.toggle("status-tag--resolved", status === "Resolved");
  }

  // Event delegation for [Inspect] buttons
  screen2A.addEventListener("click", function (event) {
    const btn = event.target.closest(".inspect-btn");
    if (!btn) return;
    const ticketId = btn.getAttribute("data-ticket-id");
    openInspection(ticketId);
  });

  backToListBtn.addEventListener("click", function () {
    screen2B.hidden = true;
    screen2A.hidden = false;
    renderDashboard();
    window.scrollTo({ top: 0, behavior: "auto" });
  });

  function setSelectedTicketStatus(newStatus) {
    const ticket = initialTickets.find(function (t) { return t.id === selectedTicketId; });
    if (!ticket) return;
    ticket.status = newStatus;
    ticket.actionTaken = actionTakenSelect.value;
    ticket.remarks = remarksInput.value.trim();
    updateInspectionStatusBadge(newStatus);
    renderDashboard();
  }

  setPendingBtn.addEventListener("click", function () {
    setSelectedTicketStatus("Pending");
  });

  markResolvedBtn.addEventListener("click", function () {
    const ticket = initialTickets.find(function (t) { return t.id === selectedTicketId; });
    if (!ticket) return;
    const nextStatus = ticket.status === "Resolved" ? "Pending" : "Resolved";
    setSelectedTicketStatus(nextStatus);
  });

  // Photo evidence modal
  enlargePhotoBtn.addEventListener("click", function () {
    if (typeof photoModal.showModal === "function") {
      photoModal.showModal();
    }
  });

  closeModalBtn.addEventListener("click", function () {
    if (typeof photoModal.close === "function") {
      photoModal.close();
    }
  });

  photoModal.addEventListener("click", function (event) {
    if (event.target === photoModal) {
      photoModal.close();
    }
  });

  // Initial render
  if (vehicleStickerIdEl) {
    vehicleStickerIdEl.textContent = "#" + activeStickerKey;
  }
  syncOtherReasonVisibility();
  renderDashboard();
})();
