// Content script that runs on LinkedIn pages
let isScrapingActive = false;
let isAutoScrolling = false;
let foundEmails = new Set();
let observer = null;
let autoScrollInterval = null;
let currentScrollPosition = 0;

// Email regex pattern
const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;

// Initialize - load existing emails from storage
chrome.storage.local.get(['emails'], (result) => {
  if (result.emails) {
    foundEmails = new Set(result.emails);
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startSearch') {
    startSearchAndScrape(request.searchTerm, request.timeFilter, request.autoScroll);
    sendResponse({ success: true });
  } else if (request.action === 'stopScraping') {
    stopScraping();
    sendResponse({ success: true });
  } else if (request.action === 'stopAutoScroll') {
    stopAutoScroll();
    sendResponse({ success: true });
  }
  return true;
});

// Start searching for posts and scraping emails
function startSearchAndScrape(searchTerm, timeFilter, autoScroll) {
  isScrapingActive = true;
  isAutoScrolling = autoScroll;
  
  // Build search URL with time filter
  let searchUrl = `https://www.linkedin.com/search/results/content/?keywords=${encodeURIComponent(searchTerm)}`;
  
  // Add date filter parameter
  if (timeFilter && timeFilter !== 'anytime') {
    const datePosted = getDatePostedParam(timeFilter);
    if (datePosted) {
      searchUrl += `&datePosted="${datePosted}"`;
    }
  }
  
  if (window.location.href !== searchUrl) {
    // Store the auto-scroll preference before navigation
    chrome.storage.local.set({ 
      scrapingActive: true,
      autoScrollEnabled: autoScroll 
    });
    window.location.href = searchUrl;
    return;
  }
  
  // Start monitoring for emails
  startEmailMonitoring();
  
  // Start auto-scroll if enabled
  if (autoScroll) {
    startAutoScroll();
  }
}

// Convert time filter to LinkedIn's datePosted parameter
function getDatePostedParam(timeFilter) {
  const filterMap = {
    '24h': 'past-24h',
    '2d': 'past-week',  // LinkedIn doesn't have exact 2-day filter
    '3d': 'past-week',  // Using past-week for 3 days
    '7d': 'past-week'
  };
  return filterMap[timeFilter] || null;
}

// Start monitoring the page for emails
function startEmailMonitoring() {
  if (!isScrapingActive) return;
  
  // Scan existing content
  scanForEmails();
  
  // Set up MutationObserver to watch for new content
  observer = new MutationObserver((mutations) => {
    if (isScrapingActive) {
      scanForEmails();
    }
  });
  
  // Observe the main feed container
  const feedContainer = document.querySelector('main') || document.body;
  
  observer.observe(feedContainer, {
    childList: true,
    subtree: true,
    characterData: true
  });
  
  // Also scan on scroll
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      if (isScrapingActive) {
        scanForEmails();
      }
    }, 300);
  });
  
  console.log('LinkedIn Email Scraper: Monitoring started');
}

// Scan the page for emails
function scanForEmails() {
  // Get all text content from posts
  const postSelectors = [
    '.feed-shared-update-v2__description',
    '.feed-shared-text',
    '.feed-shared-inline-show-more-text',
    '.update-components-text',
    '.comment-text',
    'article',
    '.feed-shared-update-v2',
    '[data-test-id="main-feed-activity-card"]'
  ];
  
  const allElements = [];
  postSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    allElements.push(...elements);
  });
  
  let newEmailsFound = false;
  
  allElements.forEach(element => {
    const text = element.innerText || element.textContent || '';
    const matches = text.match(emailRegex);
    
    if (matches) {
      matches.forEach(email => {
        // Clean up the email
        const cleanEmail = email.toLowerCase().trim();
        
        // Filter out common false positives
        if (isValidEmail(cleanEmail) && !foundEmails.has(cleanEmail)) {
          foundEmails.add(cleanEmail);
          newEmailsFound = true;
          console.log('Found email:', cleanEmail);
        }
      });
    }
  });
  
  // Save to storage if new emails found
  if (newEmailsFound) {
    saveEmails();
  }
}

// Validate email to filter false positives
function isValidEmail(email) {
  // Filter out common false positives
  const invalidPatterns = [
    /^noreply@/i,
    /^no-reply@/i,
    /example\.com$/i,
    /test\.com$/i,
    /\.png$/i,
    /\.jpg$/i,
    /\.jpeg$/i,
    /\.gif$/i,
    /\.pdf$/i
  ];
  
  for (let pattern of invalidPatterns) {
    if (pattern.test(email)) {
      return false;
    }
  }
  
  // Must have valid TLD
  const parts = email.split('@');
  if (parts.length !== 2) return false;
  
  const domain = parts[1];
  const domainParts = domain.split('.');
  
  if (domainParts.length < 2) return false;
  if (domainParts[domainParts.length - 1].length < 2) return false;
  
  return true;
}

// Save emails to Chrome storage
function saveEmails() {
  const emailArray = Array.from(foundEmails);
  
  chrome.storage.local.set({ emails: emailArray }, () => {
    // Notify popup of update
    chrome.runtime.sendMessage({
      action: 'emailsUpdated',
      count: emailArray.length
    }).catch(() => {
      // Popup might be closed, ignore error
    });
  });
}

// Stop scraping
function stopScraping() {
  isScrapingActive = false;
  stopAutoScroll();
  
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  
  chrome.storage.local.set({ scrapingActive: false, autoScrollEnabled: false });
  console.log('LinkedIn Email Scraper: Monitoring stopped');
}

// Start auto-scrolling
function startAutoScroll() {
  if (!isAutoScrolling) return;
  
  console.log('LinkedIn Email Scraper: Auto-scroll started');
  currentScrollPosition = 0;
  
  // Expand "see more" buttons first
  expandAllPosts();
  
  // Auto-scroll function
  autoScrollInterval = setInterval(() => {
    if (!isAutoScrolling) {
      clearInterval(autoScrollInterval);
      return;
    }
    
    // Expand any new "see more" buttons
    expandAllPosts();
    
    // Scroll down
    const scrollAmount = 800; // pixels to scroll each time
    currentScrollPosition += scrollAmount;
    window.scrollTo({
      top: currentScrollPosition,
      behavior: 'smooth'
    });
    
    // Check if we've reached the bottom
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (currentScrollPosition >= maxScroll) {
      // Wait a bit for new content to load
      setTimeout(() => {
        const newMaxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (newMaxScroll <= maxScroll) {
          // No new content loaded, we're at the end
          console.log('LinkedIn Email Scraper: Reached end of results');
          stopAutoScroll();
        }
      }, 2000);
    }
  }, 2000); // Scroll every 2 seconds
}

// Stop auto-scrolling
function stopAutoScroll() {
  isAutoScrolling = false;
  if (autoScrollInterval) {
    clearInterval(autoScrollInterval);
    autoScrollInterval = null;
  }
  console.log('LinkedIn Email Scraper: Auto-scroll stopped');
}

// Expand all "see more" buttons in posts
function expandAllPosts() {
  const seeMoreSelectors = [
    'button[aria-label*="see more"]',
    'button[aria-label*="See more"]',
    '.feed-shared-inline-show-more-text button',
    '.feed-shared-text__see-more-action',
    '.see-more',
    'button.see-more-button',
    '.feed-shared-update-v2__see-more-button'
  ];
  
  seeMoreSelectors.forEach(selector => {
    const buttons = document.querySelectorAll(selector);
    buttons.forEach(button => {
      try {
        // Only click if visible and not already expanded
        if (button.offsetParent !== null && !button.classList.contains('clicked-by-scraper')) {
          button.classList.add('clicked-by-scraper');
          button.click();
          console.log('Expanded post');
        }
      } catch (e) {
        // Ignore errors
      }
    });
  });
}

// Auto-start if we're already on a search results page
window.addEventListener('load', () => {
  if (window.location.href.includes('/search/results/content/')) {
    // Check if scraping was active before page reload
    chrome.storage.local.get(['scrapingActive', 'autoScrollEnabled'], (result) => {
      if (result.scrapingActive) {
        isScrapingActive = true;
        isAutoScrolling = result.autoScrollEnabled || false;
        
        startEmailMonitoring();
        
        if (isAutoScrolling) {
          // Wait a bit for the page to fully load before starting auto-scroll
          setTimeout(() => {
            startAutoScroll();
          }, 2000);
        }
      }
    });
  }
});

// Save scraping state
window.addEventListener('beforeunload', () => {
  chrome.storage.local.set({ 
    scrapingActive: isScrapingActive,
    autoScrollEnabled: isAutoScrolling
  });
});
