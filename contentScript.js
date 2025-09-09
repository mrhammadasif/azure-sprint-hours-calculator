// This script runs on the webpage itself.
let myResults = {
  remaining: {
    total: 0,
    days: 0,
    remainder: 0
  },
  completed: {
    total: 0,
    days: 0,
    remainder: 0
  }
};

// Listen for a message from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getResults") {
    calculateRemainingWork();
    calculateCompletedWork();
    sendResponse(myResults);
  }
});

function calculateCompletedWork() {
  const HEADER_TEXT = "Completed Work";
  let totalHours = 0;
  let columnIndex = -1;

  // Find all table headers
  const headers = document.querySelectorAll('th, [role="columnheader"]');

  // Find the index of the "Completed Work" column
  for (let i = 0; i < headers.length; i++) {
    if (headers[i].textContent.trim() === HEADER_TEXT) {
      columnIndex = i;
      break;
    }
  }

  if (columnIndex === -1) {
    // If column not found, set all results to 0 or an error state
    myResults.completed = { total: 0, days: 0, remainder: 0 };
    return;
  }

  // Find all rows in the table body (assuming a table structure)
  const rows = document.querySelectorAll('tr, [role="row"]');

  rows.forEach(row => {
    if(row.getAttribute("aria-level") == "1") return;
    // Find all cells in the current row
    const cells = row.querySelectorAll('td, [role="cell"]');
    if (cells.length > columnIndex) {
      const cellText = cells[columnIndex].textContent.trim();
      const hours = parseFloat(cellText, 10);
      if (!isNaN(hours)) {
        totalHours += hours;
      }
    }
  });

  const hoursPerDay = 8;

  myResults.completed.total = totalHours;
  myResults.completed.days = Math.floor(totalHours / hoursPerDay);
  myResults.completed.remainder = totalHours % 8;
}

function calculateRemainingWork() {
  const HEADER_TEXT = "Remaining Work";
  let totalHours = 0;
  let columnIndex = -1;

  // Find all table headers
  const headers = document.querySelectorAll('th, [role="columnheader"]');

  // Find the index of the "Completed Work" column
  for (let i = 0; i < headers.length; i++) {
    if (headers[i].textContent.trim() === HEADER_TEXT) {
      columnIndex = i;
      break;
    }
  }

  if (columnIndex === -1) {
    // If column not found, set all results to 0 or an error state
    myResults.remaining = { total: 0, days: 0, remainder: 0 };
    return;
  }

  // Find all rows in the table body (assuming a table structure)
  const rows = document.querySelectorAll('tr, [role="row"]');

  rows.forEach(row => {
    if(row.getAttribute("aria-level") == "1") return;
    // Find all cells in the current row
    const cells = row.querySelectorAll('td, [role="cell"]');
    if (cells.length > columnIndex) {
      const cellText = cells[columnIndex].textContent.trim();
      const hours = parseFloat(cellText, 10);
      if (!isNaN(hours)) {
        totalHours += hours;
      }
    }
  });

  const hoursPerDay = 8;

  myResults.remaining.total = totalHours;
  myResults.remaining.days = Math.floor(totalHours / hoursPerDay);
  myResults.completed.remainder = totalHours % 8;
}
