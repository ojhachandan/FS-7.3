// src/ChatApp.js
import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

// The URL of the Socket.io server
const SOCKET_SERVER_URL = "http://localhost:5000";

// Initialize socket outside the component to persist across renders
const socket = io(SOCKET_SERVER_URL);

function ChatApp({ boxTitle }) {
    const [user, setUser] = useState(boxTitle);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const messagesEndRef = useRef(null); // Ref for auto-scrolling

    // Auto-scroll to the bottom of the chat window
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        // 1. Event Listener for receiving message history (on connect)
        socket.on('history', (history) => {
            setMessages(history);
        });

        // 2. Event Listener for receiving a new message from the server
        socket.on('receiveMessage', (message) => {
            setMessages((prevMessages) => [...prevMessages, message]);
        });

        // Cleanup function for when the component unmounts
        return () => {
            socket.off('history');
            socket.off('receiveMessage');
        };
    }, []);

    // Scroll to bottom whenever messages array changes
    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (message.trim() && user.trim()) {
            const data = { user: user.trim(), message: message.trim() };
            
            // Emit the message to the server
            socket.emit('sendMessage', data);
            
            setMessage(''); // Clear the input field
        }
    };

    return (
        <div style={styles.chatBox}>
            <h2 style={styles.header}>Real-Time Chat</h2>
            
            {/* User Name Input */}
            <input
                type="text"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                placeholder="Enter your name"
                style={styles.userInput}
            />

            {/* Message Display Area */}
            <div style={styles.messageArea}>
                {messages.map((msg, index) => (
                    <p key={index} style={styles.messageText}>
                        <span style={styles.userStamp}>{msg.user} [{msg.time}]:</span> {msg.message}
                    </p>
                ))}
                <div ref={messagesEndRef} /> {/* Scroll target */}
            </div>

            {/* Message Input and Send Button */}
            <form onSubmit={handleSendMessage} style={styles.inputForm}>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
                    style={styles.messageInput}
                />
                <button type="submit" style={styles.sendButton}>
                    Send
                </button>
            </form>
        </div>
    );
}

// Basic Inline Styles to Match Expected Output
const styles = {
    chatBox: {
        border: '1px solid black',
        padding: '20px',
        width: '45%',
        minWidth: '350px',
        backgroundColor: 'white'
    },
    header: {
        textAlign: 'center',
        marginBottom: '20px'
    },
    userInput: {
        width: '98%',
        padding: '5px',
        marginBottom: '15px'
    },
    messageArea: {
        height: '250px',
        border: '1px solid #ccc',
        padding: '10px',
        overflowY: 'scroll',
        marginBottom: '10px',
        whiteSpace: 'pre-wrap'
    },
    messageText: {
        margin: '2px 0',
        fontSize: '14px'
    },
    userStamp: {
        fontWeight: 'bold'
    },
    messageInput: {
        width: '98%',
        height: '40px',
        padding: '5px',
        marginBottom: '10px',
        resize: 'none'
    },
    inputForm: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end'
    },
    sendButton: {
        padding: '8px 20px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
    }
};

export default ChatApp;