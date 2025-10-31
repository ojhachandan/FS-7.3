// chat-frontend/src/App.js
import React from 'react';
import ChatApp from './ChatApp';
import './App.css'; 

function App() {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-around', padding: '20px' }}>
      {/* Alice's Chat Box */}
      <ChatApp boxTitle="Alice" />
      
      {/* Bob's Chat Box */}
      <ChatApp boxTitle="Bob" />
    </div>
  );
}

export default App;