# Chat Demo App

A standalone React application demonstrating a chat interface with Thesys component rendering.

## Features

- Chat interface with hardcoded messages
- Thesys component rendering using `@thesysai/genui-sdk`
- Sticky input box at the bottom
- Active Sources badge
- Top bar with "New Chat" button
- Full message history with timestamps

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`)

## Build

To build for production:
```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
chat-demo-app/
├── src/
│   ├── features/
│   │   └── chat/
│   │       ├── components/
│   │       │   ├── chat-message-renderer.jsx
│   │       │   ├── message.jsx
│   │       │   ├── thesys-c1-view.jsx
│   │       │   └── thesys-message-renderer.jsx
│   │       └── pages/
│   │           └── simple-chat-demo.jsx
│   ├── components/
│   │   └── ui/
│   │       ├── button.jsx
│   │       ├── select.jsx
│   │       └── switch.jsx
│   ├── lib/
│   │   └── utils.js
│   ├── utils/
│   │   └── functions.js
│   ├── assets/
│   │   └── icons/
│   │       └── sources-black.svg
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## Technologies Used

- React 19
- Vite
- Tailwind CSS
- @thesysai/genui-sdk
- Radix UI components
- Lucide React icons

## Thesys Configuration

The Thesys C1Component requires an API URL for proper rendering and theming. To configure it:

1. Create a `.env` file in the root directory:
   ```bash
   VITE_THESYS_API_URL=your_thesys_api_url_here
   ```

2. The component will automatically use the API URL from the environment variable. If not set, it defaults to an empty string (which may cause color/rendering issues).

**Note:** The API URL is required for:
- Proper color theming
- Component rendering
- Advanced features like PDF export and chart pinning

Example `.env` file:
```
VITE_THESYS_API_URL=https://api.thesys.ai
```

After setting the environment variable, restart the development server:
```bash
npm run dev
```
# chat-demo-app
