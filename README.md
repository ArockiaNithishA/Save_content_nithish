# Conversation Saver Chrome Extension

A Chrome extension that allows you to save conversations from ChatGPT, Gemini, LinkedIn posts, and any text from websites. All content is stored in Supabase and can be viewed in a side panel.

## Features

- **ChatGPT Integration**: Save entire conversations (question + answer) with green "Save" buttons
- **Gemini Integration**: Save Gemini AI responses with green "Save" buttons  
- **LinkedIn Integration**: Save LinkedIn posts with green "Save" buttons in the action bar
- **Universal Text Saving**: Save any selected text from any website using right-click context menu "Save to Canvas"
- **Side Panel**: View all saved content organized by source (ChatGPT, Gemini, LinkedIn, Text)
- **Cloud Storage**: All data stored in Supabase database for persistence across devices
- **Auto-refresh**: Side panel automatically updates when new content is saved

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm
- Chrome browser
- Supabase account

### Supabase Database Setup

1. **Create Supabase Account**
   - Go to [supabase.com](https://supabase.com)
   - Sign up for a free account
   - Create a new project

2. **Create Database Table**
   - Go to your Supabase project dashboard
   - Navigate to "SQL Editor" in the sidebar
   - Copy and paste the contents of `database/create_table.sql` file
   - Click "Run" to execute the SQL script
   - This will create the `saved_conversations` table with all required columns

3. **Get API Credentials**
   - Go to "Settings" → "API" in your Supabase dashboard
   - Copy the "Project URL" and "anon public" key
   - You'll need these for the `.env` file

4. **Configure Row Level Security (Optional)**
   - Go to "Authentication" → "Policies"
   - Disable RLS for testing, or set up policies as needed

### Project Setup

1. **Clone/Download the project**
   ```bash
   cd LLM-2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   - Create a `.env` file in the root directory
   - Add your Supabase credentials:
     ```env
     VITE_SUPABASE_URL=your_supabase_project_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```
   - Replace with your actual Supabase URL and key from step 3 above

4. **Build the extension**
   ```bash
   npm run build
   ```

5. **Load extension in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project
   - The extension is now installed!

## Usage

### ChatGPT
1. Visit [chatgpt.com](https://chatgpt.com)
2. Ask any question and wait for the response
3. Click the green "Save" button that appears after the AI response
4. Both your question and the AI's answer will be saved

### Gemini
1. Visit [gemini.google.com](https://gemini.google.com)
2. Ask any question and wait for the response
3. Click the green "Save" button that appears on the response
4. The conversation will be saved

### LinkedIn
1. Visit [linkedin.com](https://linkedin.com)
2. Browse your feed
3. Click the green "Save" button in the action bar of any post
4. The post content and author will be saved

### Any Website (Text Saving)
1. Visit any website
2. Select/highlight any text
3. Right-click on the selected text
4. Click "Save to Canvas" from the context menu
5. The selected text will be saved with the source URL

### Viewing Saved Content
1. Click the extension icon in Chrome's toolbar
2. The side panel will open showing all saved content
3. Use filter tabs to view specific types:
   - **All**: All saved content
   - **ChatGPT**: Only ChatGPT conversations
   - **Gemini**: Only Gemini conversations  
   - **LinkedIn**: Only LinkedIn posts
   - **Text**: Only saved text snippets
4. Click the trash icon to delete any saved item
5. Click "View Original" to go back to the source URL

## Project Structure

```
LLM-2/
├── public/                     # Static files (used directly by extension)
│   ├── background.js          # Background service worker
│   ├── content-chatgpt.js     # ChatGPT content script
│   ├── content-gemini.js      # Gemini content script
│   ├── content-linkedin.js    # LinkedIn content script
│   ├── content-universal.js   # Universal text saving script
│   ├── content.css           # Styles for save buttons
│   ├── manifest.json         # Extension manifest
│   └── icon*.png            # Extension icons
├── src/                      # React source files (need building)
│   ├── components/
│   │   ├── ConversationCard.tsx  # Individual saved item display
│   │   └── EmptyState.tsx        # Empty state component
│   ├── App.tsx              # Main side panel UI
│   ├── types.ts             # TypeScript types
│   └── main.tsx             # React entry point
├── database/               # Database migration files
│   └── create_table.sql    # SQL script to create the table
├── dist/                   # Built extension files (load this in Chrome)
├── .env                    # Supabase configuration
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Database Schema

The extension uses Supabase with a `saved_conversations` table:

| Column | Type | Description |
|--------|------|-------------|
| id | int8 (Primary Key) | Auto-incrementing unique identifier |
| conversation_id | text | Unique ID for each saved item |
| type | text | Content type (chatgpt, gemini, linkedin, text) |
| source | text | Source description (e.g., "ChatGPT", "LinkedIn") |
| current_message | text | Main content of the saved item |
| turns | jsonb | JSON array of conversation turns |
| url | text | Source URL where content was saved from |
| title | text | Display title for the saved item |
| timestamp | timestamptz | When the original content was created |
| saved_at | timestamptz | When the item was saved to database |

## Development

### Available Scripts
```bash
npm install          # Install dependencies
npm run build        # Build for production
npm run dev          # Development mode (if needed)
npm run typecheck    # TypeScript checking
npm run lint         # Code linting
```

### Making Changes

**For content scripts** (public/ folder):
1. Edit the file directly
2. Reload extension in Chrome (no build needed)

**For side panel UI** (src/ folder):
1. Edit the React components
2. Run `npm run build`
3. Reload extension in Chrome

## Supported Websites

- **ChatGPT**: chatgpt.com, chat.openai.com
- **Gemini**: gemini.google.com  
- **LinkedIn**: linkedin.com, *.linkedin.com
- **Universal**: All other websites (for text saving)

## Troubleshooting

### Extension not loading
- Make sure you selected the `dist` folder, not the root folder
- Check that Developer mode is enabled in Chrome extensions

### Save buttons not appearing
- Refresh the webpage after installing/reloading the extension
- Check browser console for any error messages

### Side panel not updating
- The panel auto-refreshes when new content is saved
- Manually refresh by closing and reopening the side panel

### Build errors
- Ensure Node.js v16+ is installed
- Delete `node_modules` and run `npm install` again
- Check that all dependencies are properly installed

## Notes

- The extension only works on the specified websites for conversation saving
- Text saving works on all websites via right-click context menu
- All data is stored in the cloud (Supabase) for persistence
- The extension respects website content policies and only saves user-selected content

## Version

Current version: 1.0.0

## Support

For issues or questions, check the browser console for error messages and ensure all setup steps were followed correctly.