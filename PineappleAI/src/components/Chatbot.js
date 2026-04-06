import React, { useState, useRef, useEffect } from "react";
import "../styles/Chatbot.css";
import botIcon from "../assets/icons/chatbot.png"; 
import downArrow from "../assets/icons/arrow_down_circle_line.png"; 

// FAQ Data
const companyFAQ = [
  {
    intent: "greeting",
    examples: ["hi", "hello", "hey"],
    answer: "Hello 👋! Welcome to PineappleAI. How can I assist you today?",
  },
  {
    intent: "about",
    examples: ["what is pineappleai", "about your company", "who are you"],
    answer:
      "PineappleAI creates smart, user-friendly AI solutions. Founded in 2024, we help businesses grow faster, smarter, and stronger.",
  },
  {
    intent: "services",
    examples: ["services", "what services", "solutions"],
    answer:
      "We provide Web Development, App Development, UI/UX Design, AI/ML Development, QA Testing, Hosting, E-Commerce Solutions, and IT Consulting.",
  },
  {
    intent: "contact",
    examples: ["contact", "phone", "email"],
    answer:
      "📞 +94 77 8800205 | 📧 ceo@pineapplei.cloud | 📍 Jaffna, Sri Lanka",
  },
  {
    intent: "goodbye",
    examples: ["bye", "goodbye", "see you"],
    answer: "Goodbye 👋! Thanks for chatting with PineappleAI.",
  },
];

// Match user input
const findFAQResponse = (text) => {
  const lower = text.toLowerCase();
  for (let faq of companyFAQ) {
    for (let ex of faq.examples) {
      if (lower.includes(ex)) {
        return faq.answer;
      }
    }
  }
  return null;
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const chatEndRef = useRef(null);
  const chatBodyRef = useRef(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Add default greeting message when chat opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const greetingMessage = {
        text: "Hello 👋! Welcome to PineappleAI. How can I assist you today?",
        sender: "bot"
      };
      setMessages([greetingMessage]);
    }
  }, [isOpen, messages.length]);

  const toggleChat = () => setIsOpen(!isOpen);
  const closeChat = () => setIsOpen(false);

  const isSendDisabled = !input.trim();

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMessage = { text: trimmed, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);

    const botReply =
      findFAQResponse(trimmed) ||
      "🤔 Sorry, I’m not sure about that. You can contact us at 📧 ceo@pineapplei.cloud or 📞 +94 77 8800205.";
    setTimeout(() => {
      setMessages((prev) => [...prev, { text: botReply, sender: "bot" }]);
    }, 600);

    setInput("");
  };

  const handleScroll = () => {
    const { scrollTop, scrollHeight, clientHeight } = chatBodyRef.current;
    if (scrollHeight - scrollTop > clientHeight + 50) {
      setShowScrollBtn(true);
    } else {
      setShowScrollBtn(false);
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="chatbot-container">
      {/* Floating Icon (Always visible) */}
      <div className="chatbot-icon" onClick={toggleChat}>
        <img src={botIcon} alt="chatbot" className="animated-icon" />
      </div>

      {/* Chat Window with Overlay */}
      {isOpen && (
        <div className="chat-overlay" onClick={closeChat}>
          <div
            className="chat-window"
            onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
          >
            {/* Header */}
            <div className="chat-header">
              <h2>Chat with PineappleAI</h2>
              <button className="close-btn" onClick={closeChat} title="Close chat">
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="chat-body" ref={chatBodyRef} onScroll={handleScroll}>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`chat-bubble ${msg.sender === "user" ? "user" : "bot"}`}
                >
                  {msg.text}
                </div>
              ))}
              <div ref={chatEndRef} />

              {showScrollBtn && (
                <button className="scroll-btn" onClick={scrollToBottom}>
                  <img src={downArrow} alt="scroll down" />
                </button>
              )}
            </div>

            {/* Footer */}
            <div className="chat-footer">
              <input
                type="text"
                placeholder="Enter your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !isSendDisabled) {
                    sendMessage();
                  }
                }}
              />
              <button
                className="send-btn"
                onClick={sendMessage}
                disabled={isSendDisabled}
              ></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
