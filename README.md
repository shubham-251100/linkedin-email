# LinkedIn Email Scraper Extension

A Chrome extension that searches LinkedIn posts and automatically captures email addresses as you scroll through the content.

## Features

- **Search LinkedIn Posts**: Enter keywords to search for specific LinkedIn posts
- **Time Filters**: Filter posts by time period (24 hours, 2 days, 3 days, or 7 days)
- **Auto-Scroll**: Automatically scroll through posts and expand "see more" content
- **Automatic Email Capture**: Extracts email addresses from posts as you scroll
- **Real-time Updates**: Email list updates automatically as new addresses are found
- **Export Options**: Export captured emails to CSV or copy to clipboard
- **Clean Interface**: User-friendly popup with clear status updates
- **Duplicate Filtering**: Automatically removes duplicate email addresses

## Installation

1. **Download the Extension Files**
   - Download all files in the `linkedin-email-scraper` folder

2. **Open Chrome Extensions Page**
   - Open Google Chrome
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" using the toggle in the top-right corner

3. **Load the Extension**
   - Click "Load unpacked"
   - Select the `linkedin-email-scraper` folder
   - The extension icon should appear in your Chrome toolbar

## Usage

1. **Navigate to LinkedIn**
   - Go to [https://www.linkedin.com](https://www.linkedin.com)
   - Make sure you're logged in

2. **Open the Extension**
   - Click the extension icon in your Chrome toolbar
   - The popup window will appear

3. **Configure Search Settings**
   - Enter your search keywords (e.g., "software engineer", "marketing manager")
   - Select a time filter (optional):
     - Any time (default)
     - Last 24 hours
     - Last 2 days
     - Last 3 days
     - Last 7 days
   - Enable "Auto-Scroll" if you want automatic scrolling (recommended for hands-free scraping)

4. **Start Scraping**
   - Click "Search & Start Scraping"
   - The extension will navigate to LinkedIn search results
   - If auto-scroll is enabled, the page will automatically scroll and expand posts

5. **Monitor Progress**
   - Watch the email count increase in real-time
   - The status bar shows your current activity
   - If auto-scrolling, you'll see a pulsing indicator

6. **Control Auto-Scroll**
   - Click "Stop Auto-Scroll" to stop automatic scrolling (scraping continues)
   - You can then scroll manually while emails are still being captured
   - Click "Stop Scraping" to stop everything

7. **Export Results**
   - Click "Export CSV" to download emails as a CSV file
   - Click "Copy All" to copy emails to clipboard
   - Click "Clear All" to reset the captured emails

## How It Works

1. **Search Navigation**: The extension navigates to LinkedIn's content search with your keywords and time filter
2. **Auto-Scroll (Optional)**: Automatically scrolls the page and clicks "see more" buttons to expand truncated posts
3. **Content Monitoring**: Uses MutationObserver to watch for new posts as they load while scrolling
4. **Email Extraction**: Applies regex pattern matching to find email addresses in post text
5. **Validation**: Filters out common false positives and invalid email formats
6. **Storage**: Saves unique emails to Chrome's local storage
7. **Real-time Updates**: Updates the popup display as new emails are found

## Email Validation

The extension includes smart filtering to avoid false positives:
- Excludes noreply@, no-reply@ addresses
- Filters out example.com and test.com domains
- Removes file extensions (.png, .jpg, .pdf, etc.)
- Validates proper email format and domain structure

## File Structure

```
linkedin-email-scraper/
├── manifest.json       # Extension configuration
├── popup.html         # Popup interface
├── popup.css          # Popup styling
├── popup.js           # Popup logic
├── content.js         # Content script for LinkedIn pages
├── icon16.png         # Extension icon (16x16)
├── icon48.png         # Extension icon (48x48)
├── icon128.png        # Extension icon (128x128)
└── README.md          # This file
```

## Privacy & Security

- **Local Storage Only**: All captured emails are stored locally in your browser
- **No External Servers**: No data is sent to external servers
- **LinkedIn Only**: Extension only runs on linkedin.com pages
- **Manual Control**: You control when to start and stop scraping

## Limitations

- Only works on LinkedIn pages where you're logged in
- Email addresses must be visible in post text
- Cannot extract emails from images or PDFs
- Respects LinkedIn's DOM structure (may need updates if LinkedIn changes their layout)

## Troubleshooting

**Extension not working?**
- Make sure you're on linkedin.com
- Try refreshing the LinkedIn page
- Check that the extension is enabled in chrome://extensions/

**No emails being captured?**
- Ensure you're scrolling through posts that contain emails
- Some posts may not have visible email addresses
- Try different search terms
- Enable auto-scroll for more thorough coverage

**Auto-scroll not working?**
- Make sure you enabled the auto-scroll checkbox before clicking search
- The page needs to fully load before auto-scroll starts (waits 2 seconds)
- If it stops, you may have reached the end of results
- Try a broader search or different time filter

**Auto-scroll too fast or slow?**
- The current speed is 800 pixels every 2 seconds
- You can manually scroll at any time even with auto-scroll enabled
- Click "Stop Auto-Scroll" to take manual control

**Time filter not working?**
- LinkedIn's API uses "past-24h" and "past-week" filters
- "2 days" and "3 days" map to "past-week" (LinkedIn limitation)
- Results may include posts slightly outside the exact timeframe

**"Please refresh the LinkedIn page" error?**
- Refresh the LinkedIn page and try again
- The content script may not have loaded properly

## Legal Disclaimer

This tool is for educational purposes. Users are responsible for:
- Complying with LinkedIn's Terms of Service
- Respecting data privacy laws (GDPR, CCPA, etc.)
- Obtaining proper consent before using collected data
- Following anti-spam regulations

The developer assumes no liability for misuse of this extension.

## Support

For issues or questions, please check that:
1. You're using the latest version of Chrome
2. You're logged into LinkedIn
3. You have a stable internet connection
4. LinkedIn's layout hasn't changed significantly

## Version History

**v1.1** - Current release
- Added time filter options (24h, 2d, 3d, 7d)
- Implemented auto-scroll functionality
- Auto-expansion of "see more" buttons
- Separate stop buttons for scraping and auto-scroll
- Visual indicator for auto-scroll status
- Improved user control and flexibility

**v1.0** - Initial release
- Search functionality
- Automatic email capture
- CSV export
- Clipboard copy
- Real-time updates
