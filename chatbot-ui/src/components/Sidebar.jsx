
import './Sidebar.css';

function Sidebar({ createNewChat, conversations = [], selectedConversation, onSelectConversation }) {
    return (
        <aside className="sidebar">
            <h1 className="new-chat">Sidebar</h1>
            <button className="new-chat-button" onClick={createNewChat}>New Chat</button>
            {conversations.map((conversation) => (
                <div
                    key={conversation._id}
                    className={`sidebar-item ${selectedConversation === conversation._id ? 'selected' : ''}`}
                    onClick={() => onSelectConversation(conversation._id)}
                >
                    {conversation.title || 'Untitled'}
                </div>
            ))}
        </aside>
    );
}

export default Sidebar;
