import React, { useState } from "react";
import { LogOut, Send, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useContext } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axios";

const ChatWithDean = () => {
  const { user, logout, chatMessages, setChatMessages } = useContext(AuthContext);
  const navigate = useNavigate();
  const [messages, setMessages] = useState(chatMessages.length > 0 ? chatMessages : [
    { sender: "dean", text: "Welcome, how can I help you today?" },
  ]);
  const [newMessage, setNewMessage] = useState("");

  const handleSend = async () => {
    const trimmedMessage = newMessage.trim();
    if (!trimmedMessage) return;

    const studentMessage = { sender: "student", text: trimmedMessage };
    const nextMessages = [...messages, studentMessage];
    setMessages(nextMessages);
    setChatMessages(nextMessages);
    setNewMessage("");

    try {
      const res = await api.post('/chat/message', { message: trimmedMessage });
      const deanResponse = { sender: "dean", text: res.data.response };
      const updatedMessages = [...nextMessages, deanResponse];
      setMessages(updatedMessages);
      setChatMessages(updatedMessages);
    } catch (error) {
      console.error('Error sending message:', error);
      const fallbackMessages = [...nextMessages, { sender: "dean", text: "Sorry, I'm unable to respond right now." }];
      setMessages(fallbackMessages);
      setChatMessages(fallbackMessages);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="student" />

      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <MessageCircle size={20} /> Chat with Dean
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">ID: {user?.studentId}</span>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-lg hover:bg-red-500"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

  {/* Chat Section */}
  <main className="page-main flex-1 flex flex-col p-6 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.sender === "student" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`px-4 py-2 rounded-2xl max-w-xs shadow-sm ${
                  msg.sender === "student"
                    ? "bg-rose-300/80 text-black"
                    : "bg-rose-300/80 text-black"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>
      </main>

  {/* Input */}
  <footer className="page-footer p-4 bg-gray-800 flex gap-2">
        <input
          type="text"
          placeholder="Type your message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none"
        />
        <button
          onClick={handleSend}
          className="flex items-center gap-2 bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-500"
        >
          <Send size={18} /> Send
        </button>
      </footer>
    </div>
  );
};

export default ChatWithDean;
