
import './App.css'
import Chatwindow from './components/Chatwindow'
import Sidebar from './components/Sidebar'
import { useState, useEffect, useCallback } from 'react';

function App() {
  const [conversation, setConversation] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  
  const getConversation = useCallback(async () => {
    try {
      const response = await fetch('/api/conversations');
      const data = await response.json();
      if (data.success) {
        const conversations = data.conversations || [];
        setConversation(conversations);
        if (conversations.length > 0) {
          setSelectedConversation(conversations[0]._id);
        } else {
          const fallbackConversation = { _id: 'local-chat', title: 'New Conversation' };
          setConversation([fallbackConversation]);
          setSelectedConversation(fallbackConversation._id);
        }
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      const fallbackConversation = { _id: 'local-chat', title: 'New Conversation' };
      setConversation([fallbackConversation]);
      setSelectedConversation(fallbackConversation._id);
    }  
  }, []);

  const createNewChat = async() => {
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (data.success) {
        setConversation((prevConversations) => [...prevConversations, data.conversation]);
        setSelectedConversation(data.conversation._id);
      } else {
        console.error('Error creating new conversation:', data.error);
        const fallbackConversation = { _id: `local-${Date.now()}`, title: 'New Conversation' };
        setConversation((prevConversations) => [...prevConversations, fallbackConversation]);
        setSelectedConversation(fallbackConversation._id);
      }
    } catch (error) {
      console.error('Error creating conversation:', error);
      const fallbackConversation = { _id: `local-${Date.now()}`, title: 'New Conversation' };
      setConversation((prevConversations) => [...prevConversations, fallbackConversation]);
      setSelectedConversation(fallbackConversation._id);
    }
  };
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void getConversation();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [getConversation]);

  return(
    <div className="app-shell">
      {/* <Sidebar createNewChat={createNewChat} /> */}
      <Sidebar conversations={conversation} onSelectConversation={setSelectedConversation}
     selectedConversation={selectedConversation} createNewChat={createNewChat} />
        <Chatwindow selectedConversation={selectedConversation} />
      </div>  
  )
}

export default App
