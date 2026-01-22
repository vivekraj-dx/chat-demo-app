import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import SimpleChatDemo from './features/chat/pages/simple-chat-demo';
import "@crayonai/react-ui/styles/index.css";

function App() {
  return (
    <div className="h-screen w-screen overflow-hidden">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SimpleChatDemo />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
