import Message from './Message';
import { useEffect, useState } from 'react';
import './Chatwindow.css';

function Chatwindow({ selectedConversation }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const getChats = async () => {
            if (!selectedConversation) {
                return;
            }

            // try {
            //     const response = await fetch(`/api/conversations/${chatId}/messages`);
            //     const data = await response.json();
            //     if (data.success) {
            //         setMessages(data.messages || []);
            //     }
            // } catch (err) {
            //     console.error('Error fetching chats:', err);
            // }
        };
        getChats();
    }, [selectedConversation]);

    const sendMessage = async () => {
        if (input.trim() === '' || !selectedConversation) {
            return;
        }

        const userMsg = { text: input, sender: 'user' };
        setMessages((previousMessages) => [...previousMessages, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch(`/api/conversations/${selectedConversation}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    Message: input,
                    conversationId: selectedConversation 
                }),
            });
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            const aiMsg = { text: data.reply || data.error || 'No response', sender: 'bot' };
            setMessages((previousMessages) => [...previousMessages, aiMsg]);
        } catch (err) {
            console.error('Error sending message:', err);
            const errorMsg = { text: 'Error: could not get response', sender: 'bot' };
            setMessages((previousMessages) => [...previousMessages, errorMsg]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatwindow">
            <div className="messages">
                {!selectedConversation ? (
                    <p>Please select a conversation to start chatting.</p>
                ) : (
                    messages.map((msg, index) => (
                        <div key={index} className={`message-wrapper ${msg.sender === 'user' ? 'user' : 'bot'}`}>
                            <Message text={msg.text} sender={msg.sender} />
                        </div>
                    ))
                )}
                {loading && <div>AI is generating...</div>}
            </div>

            <div className="button-input">
                <input
                    type="text"
                    placeholder={selectedConversation ? 'Type your message here...' : 'Select a conversation first'}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') sendMessage();
                    }}
                    disabled={!selectedConversation}
                />
                <button onClick={sendMessage} disabled={!selectedConversation}>Send</button>
            </div>
        </div>
    );
}

export default Chatwindow;
