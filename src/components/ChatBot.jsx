import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, Sparkles } from 'lucide-react';

const FRUIT_FACTS = {
  apple: "Apples are high in fiber and Vitamin C. They are great for heart health and digestion! Did you know there are over 7,500 varieties?",
  banana: "Bananas are a great source of potassium and provide a quick energy boost. They're technically berries, while strawberries aren't!",
  orange: "Oranges are famous for Vitamin C. One orange provides about 100% of your daily required intake.",
  broccoli: "While not a fruit, broccoli is a nutritional powerhouse packed with Vitamin K and Vitamin C.",
  strawberry: "Strawberries are the only fruit that wear their seeds on the outside. They're excellent for skin health.",
  mango: "Mangoes are known as the 'king of fruits'. They contain over 20 different vitamins and minerals.",
  carrot: "Carrots are rich in beta-carotene, which your body converts into Vitamin A for healthy eyes.",
  lemon: "Lemons are surprisingly high in Vitamin C and can help prevent kidney stones due to their citric acid content.",
  pineapple: "Pineapples contain bromelain, an enzyme that can help reduce inflammation and aid digestion."
};

const ChatBot = ({ predictions }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I'm FruitVision AI. Upload an image, and I'll tell you all about the fruits I see!", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    // Process bot response
    setTimeout(() => {
      let botResponse = "I'm specialized in fruits! Try asking about apples, bananas, or the results of your latest scan.";
      
      const query = input.toLowerCase();
      const detectedClasses = predictions.map(p => p.class.toLowerCase());

      if (query.includes('detected') || query.includes('image') || query.includes('see') || query.includes('find')) {
        if (predictions.length > 0) {
          const uniqueFruits = Array.from(new Set(detectedClasses));
          botResponse = `In this scan, I've identified: ${uniqueFruits.join(', ')}. Which one would you like to know more about?`;
        } else {
          botResponse = "I haven't detected any fruits yet. Please upload an image for me to analyze!";
        }
      } else if (query.includes('hi') || query.includes('hello')) {
          botResponse = "Hi there! I'm your fruit expert. How can I help you today?";
      } else {
        // Check for specific fruit facts
        let found = false;
        for (const [fruit, fact] of Object.entries(FRUIT_FACTS)) {
          if (query.includes(fruit)) {
            botResponse = fact;
            found = true;
            break;
          }
        }
        if (!found && query.includes('nutrition')) {
            botResponse = "Fruits are essential for a healthy diet, providing vitamins, minerals, and fiber. What specific fruit are you interested in?";
        }
      }

      setMessages(prev => [...prev, { text: botResponse, sender: 'bot' }]);
    }, 600);
  };

  return (
    <>
      <motion.div 
        className="chatbot-trigger"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
      >
        {isOpen ? <X size={30} /> : <MessageSquare size={30} />}
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            className="chatbot-window"
            initial={{ opacity: 0, y: 50, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 50, scale: 0.9, filter: 'blur(10px)' }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          >
            <div className="chat-header">
              <div className="bot-avatar" style={{ background: 'var(--primary)', padding: '8px', borderRadius: '12px' }}>
                <Bot className="text-dark" size={24} style={{ color: '#000' }} />
              </div>
              <div>
                <h3 style={{ margin: 0 }}>FruitVision AI</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Sparkles size={10} /> Online
                </span>
              </div>
            </div>

            <div className="chat-messages" ref={scrollRef}>
              {messages.map((msg, i) => (
                <motion.div 
                  key={i} 
                  className={`message ${msg.sender}`}
                  initial={{ opacity: 0, x: msg.sender === 'bot' ? -10 : 10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  {msg.text}
                </motion.div>
              ))}
            </div>

            <div className="chat-input-area">
              <input 
                type="text" 
                className="chat-input" 
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              />
              <motion.button 
                className="chat-send-btn" 
                onClick={handleSend}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Send size={18} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBot;
