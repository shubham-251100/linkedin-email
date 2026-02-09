// Get DOM elements
const searchInput = document.getElementById('searchInput');
const timeFilter = document.getElementById('timeFilter');
const autoScrollToggle = document.getElementById('autoScrollToggle');
const searchBtn = document.getElementById('searchBtn');
const stopBtn = document.getElementById('stopBtn');
const stopScrollBtn = document.getElementById('stopScrollBtn');
const clearBtn = document.getElementById('clearBtn');
const exportBtn = document.getElementById('exportBtn');
const copyBtn = document.getElementById('copyBtn');
const status = document.getElementById('status');
const emailList = document.getElementById('emailList');
const emailCount = document.getElementById('emailCount');
const autoScrollStatus = document.getElementById('autoScrollStatus');

let isScrapingActive = false;
let isAutoScrolling = false;

// Load saved emails on popup open
loadEmails();

// Search button click handler
searchBtn.addEventListener('click', async () => {
  const searchTerm = searchInput.value.trim();
  const selectedTimeFilter = timeFilter.value;
  const autoScrollEnabled = autoScrollToggle.checked;
  
  if (!searchTerm) {
    updateStatus('Please enter a search term', 'error');
    return;
  }

  try {
    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Check if we're on LinkedIn
    if (!tab.url.includes('linkedin.com')) {
      updateStatus('Please navigate to LinkedIn first', 'error');
      return;
    }

    // Send message to content script to start searching
    chrome.tabs.sendMessage(tab.id, {
      action: 'startSearch',
      searchTerm: searchTerm,
      timeFilter: selectedTimeFilter,
      autoScroll: autoScrollEnabled
    }, (response) => {
      if (chrome.runtime.lastError) {
        updateStatus('Error: Please refresh the LinkedIn page and try again', 'error');
        return;
      }
      
      if (response && response.success) {
        isScrapingActive = true;
        isAutoScrolling = autoScrollEnabled;
        searchBtn.disabled = true;
        stopBtn.disabled = false;
        
        if (autoScrollEnabled) {
          stopScrollBtn.style.display = 'block';
          autoScrollStatus.style.display = 'block';
        }
        
        const timeFilterText = getTimeFilterText(selectedTimeFilter);
        updateStatus(`Searching for "${searchTerm}" ${timeFilterText} and monitoring for emails...`, 'active');
      }
    });
  } catch (error) {
    updateStatus('Error: ' + error.message, 'error');
  }
});

// Stop button click handler
stopBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.tabs.sendMessage(tab.id, {
      action: 'stopScraping'
    });
    
    isScrapingActive = false;
    isAutoScrolling = false;
    searchBtn.disabled = false;
    stopBtn.disabled = true;
    stopScrollBtn.style.display = 'none';
    autoScrollStatus.style.display = 'none';
    updateStatus('Scraping stopped', 'info');
  } catch (error) {
    console.error('Error stopping scraping:', error);
  }
});

// Stop scroll button click handler
stopScrollBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.tabs.sendMessage(tab.id, {
      action: 'stopAutoScroll'
    });
    
    isAutoScrolling = false;
    stopScrollBtn.style.display = 'none';
    autoScrollStatus.style.display = 'none';
    updateStatus('Auto-scroll stopped. Scraping continues...', 'info');
  } catch (error) {
    console.error('Error stopping auto-scroll:', error);
  }
});

// Clear button click handler
clearBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to clear all captured emails?')) {
    chrome.storage.local.set({ emails: [] }, () => {
      loadEmails();
      updateStatus('All emails cleared', 'info');
    });
  }
});

// Export button click handler
exportBtn.addEventListener('click', () => {
  chrome.storage.local.get(['emails'], (result) => {
    const emails = result.emails || [];
    
    if (emails.length === 0) {
      updateStatus('No emails to export', 'error');
      return;
    }

    // Create CSV content
    const csvContent = 'Email Address\n' + emails.join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `linkedin-emails-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    updateStatus(`Exported ${emails.length} emails to CSV`, 'success');
  });
});

// Copy button click handler
copyBtn.addEventListener('click', () => {
  chrome.storage.local.get(['emails'], (result) => {
    const emails = result.emails || [];
    
    if (emails.length === 0) {
      updateStatus('No emails to copy', 'error');
      return;
    }

    // Copy to clipboard
    const emailText = emails.join('\n');
    navigator.clipboard.writeText(emailText).then(() => {
      updateStatus(`Copied ${emails.length} emails to clipboard`, 'success');
    }).catch(err => {
      updateStatus('Failed to copy to clipboard', 'error');
    });
  });
});

// Load and display emails from storage
function loadEmails() {
  chrome.storage.local.get(['emails'], (result) => {
    const emails = result.emails || [];
    displayEmails(emails);
  });
}

// Display emails in the list
function displayEmails(emails) {
  emailCount.textContent = emails.length;
  
  if (emails.length === 0) {
    emailList.innerHTML = '<p class="placeholder">No emails captured yet. Start scrolling through posts!</p>';
    return;
  }

  emailList.innerHTML = emails.map(email => 
    `<div class="email-item">${escapeHtml(email)}</div>`
  ).join('');
}

// Update status message
function updateStatus(message, type = 'info') {
  status.textContent = message;
  const statusSection = status.parentElement;
  
  // Remove existing classes
  statusSection.classList.remove('status-error', 'status-success', 'status-active');
  
  // Add appropriate class based on type
  if (type === 'error') {
    statusSection.style.background = '#ffebee';
    statusSection.style.borderLeftColor = '#d32f2f';
  } else if (type === 'success') {
    statusSection.style.background = '#e8f5e9';
    statusSection.style.borderLeftColor = '#4caf50';
  } else if (type === 'active') {
    statusSection.style.background = '#e7f3ff';
    statusSection.style.borderLeftColor = '#0a66c2';
  } else {
    statusSection.style.background = '#fff3cd';
    statusSection.style.borderLeftColor = '#ffc107';
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Get human-readable time filter text
function getTimeFilterText(filter) {
  const filterMap = {
    'anytime': '',
    '24h': '(last 24 hours)',
    '2d': '(last 2 days)',
    '3d': '(last 3 days)',
    '7d': '(last 7 days)'
  };
  return filterMap[filter] || '';
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'emailsUpdated') {
    loadEmails();
    updateStatus(`Found ${request.count} unique emails`, 'success');
  }
});

// Auto-refresh emails every 2 seconds when scraping is active
setInterval(() => {
  if (isScrapingActive) {
    loadEmails();
  }
}, 2000);
