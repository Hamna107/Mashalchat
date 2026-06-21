import Message from './Message';
import { useState } from 'react';
import './Chatwindow.css';

function Chatwindow(){
    const [messages, setMessages] = useState([
        { text: 'hello', sender: 'user' }
    ]);
    const [input, setInput] = useState('');

    const sendMessage = () => {
        if (input.trim() === '') return;
        setMessages([
            ...messages,
            { text: input, sender: 'user' }
        ]);
        setInput('');
    };

    return (
        <div className="chatwindow">
            <div className="messages">
                {messages.map((msg, index) => (
                    <div key={index} className={`message-wrapper ${msg.sender === 'user' ? 'user' : 'bot'}`}>
                        <Message text={msg.text} sender={msg.sender} />
                    </div>
                ))}
            </div>

            <div className="button-input">
                <input
                    type="text"
                    placeholder="Type your message here..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button onClick={sendMessage}>Send</button>
            </div>
        </div>
    );
}

export default Chatwindow;