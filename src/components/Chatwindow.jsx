import Message from './Message';
import { useState } from 'react';
import './Chatwindow.css';

function Chatwindow(){
    const [messages, setMessages] = useState([
        { text: 'hello', sender: 'user' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const sendMessage = async () => {
        if (input.trim() === '') return;
        const userMsg = { text: input, sender: 'user' };
        setMessages(previousMessages => [...previousMessages, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch("http://localhost:5000/api", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: input }),
            });

            const data = await response.json();
            const aiMsg = { text: data.reply || data.error || 'No response', sender: 'bot' };
            setMessages(previousMessages => [...previousMessages, aiMsg]);
        } catch (err) {
            const errorMsg = { text: 'Error: could not get response', sender: 'bot' };
            setMessages(previousMessages => [...previousMessages, errorMsg]);
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="chatwindow">
            <div className="messages">
                {messages.map((msg, index) => (
                    <div key={index} className={`message-wrapper ${msg.sender === 'user' ? 'user' : 'bot'}`}>
                        <Message text={msg.text} sender={msg.sender} />
                    </div>
                ))}
                {loading && <div>AI is generating...</div>}
            </div>

            <div className="button-input">
                <input
                    type="text"
                    placeholder="Type your message here..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {if (e.key === 'Enter') sendMessage()}} />
                <button onClick={sendMessage}>Send</button>
            </div>
        </div>
    );
}

export default Chatwindow;