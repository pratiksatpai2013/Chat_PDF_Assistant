import { useState, useEffect } from 'react'; 
import { FiSun, FiMoon } from 'react-icons/fi'; 
import FileUpload from './components/FileUpload';
import ChatWindow from './components/ChatWindow';
import PdfViewer from './components/PdfViewer';
//import { uploadPdf, sendMessage } from './api/chatApi.js';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'; // NEW: Import resizing components

const App = () => {

    // --- Dark Mode State ---
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  // --- End Dark Mode State ---

  const [isPdfUploaded, setIsPdfUploaded] = useState(false);
  const [pdfFile, setPdfFile] = useState(null); // BUG FIX: Added missing state for the file
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);

  // Handle successful file upload
  // This function will be called when the file upload is successful
  // It will set the PDF file and update the chat session
  const handleUploadSuccess = (file) => {
    setPdfFile(file); // Save the file object to state
    setIsPdfUploaded(true);
    setSessionId(`session_${Date.now()}`);
    setMessages([
      { text: `PDF "${file.name}" uploaded. You can now ask questions.`, sender: 'bot' },
    ]);

    /*
    // REAL API CALL EXAMPLE FOR UPLOAD:
    const uploadAndStartSession = async (fileToUpload) => {
      try {
        const response = await uploadPdf(fileToUpload);
        setSessionId(response.data.session_id); // Assuming backend returns a session_id
        setPdfFile(fileToUpload);
        setIsPdfUploaded(true);
        setMessages([{ text: `PDF "${fileToUpload.name}" is ready. Ask away!`, sender: 'bot' }]);
      } catch (error) {
        console.error("Upload failed:", error);
        // Maybe reset the UI or show an error message
        setIsPdfUploaded(false);
      }
    };
    uploadAndStartSession(file);
    */
  };

  const handleSendMessage = (message) => {
    const newMessages = [...messages, { text: message, sender: 'user' }];
    setMessages(newMessages);
    setIsLoading(true);

    // Mocked response for frontend testing
    setTimeout(() => {
        const botResponse = `This is a mocked response to your question: "${message}"`;
        setMessages([...newMessages, { text: botResponse, sender: 'bot' }]);
        setIsLoading(false);
    }, 2000);

    /*
    // REAL API CALL EXAMPLE FOR CHAT:
    const getBotResponse = async (userMessage) => {
      try {
        const response = await sendMessage(userMessage, sessionId);
        const botMessage = response.data.answer; // Assuming this is the response structure
        setMessages([...newMessages, { text: botMessage, sender: 'bot' }]);
      } catch (error) {
        console.error("Error sending message:", error);
        setMessages([...newMessages, { text: "Sorry, I couldn't get a response.", sender: 'bot' }]);
      } finally {
        setIsLoading(false);
      }
    };
    getBotResponse(message);
    */
  };

return (
    // Add dark mode class to the main div based on theme state
    <div className={`bg-gray-100 dark:bg-gray-900 min-h-screen flex flex-col items-center p-4 font-inter`}>
      <div className="w-full max-w-7xl relative">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="absolute top-0 right-0 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-600 transition-colors duration-200"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <FiSun size={24} /> : <FiMoon size={24} />}
        </button>

        {/* Heading with App Logo */}
        <div className="flex items-center justify-center mb-6 mt-4"> {/* Flex container for alignment */}
          <img
            // IMPORTANT: Replace this with the public URL of your hosted logo!
            src="https://play-lh.googleusercontent.com/WRl_6Jv1ljYKf3xiy27h3xx-ST7Kntg3mon8J53OBpjdm35jG2Mw80GZ2Qrhlau-YqI7" 
            alt="PDF App Logo"
            className="w-16 h-16 sm:w-20 sm:h-20 mr-4 rounded-full shadow-lg object-contain"
            onError={(e) => {
              e.target.onerror = null; // Prevent infinite loop if fallback also fails
              e.target.src = "https://placehold.co/80x80/CCCCCC/000000?text=Chat"; // Generic fallback
            }}
          />
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-800 dark:text-gray-100">
            Chat With PDF <span className="text-blue-600 dark:text-blue-400">📄</span>
          </h1>
        </div>
      </div>
      <div className="w-full max-w-7xl h-[80vh] mx-auto">
        {!isPdfUploaded ? (
          <FileUpload onUploadSuccess={handleUploadSuccess} />
        ) : (
          // --- CHANGE START ---
          // We replace the old flex div with the PanelGroup component
          <PanelGroup direction="horizontal">
            {/* First Panel for the PDF Viewer */}
            <Panel defaultSize={50} minSize={20}>
              <div className="w-full h-full pr-1"> {/* Added padding to the right for the handle */}
                <PdfViewer file={pdfFile} />
              </div>
            </Panel>

            {/* The draggable resize handle */}
            <PanelResizeHandle className="w-2 bg-gray-200 dark:bg-gray-600 hover:bg-blue-500 active:bg-blue-600 rounded-full transition-colors duration-200" />

            {/* Second Panel for the Chat Window */}
            <Panel defaultSize={50} minSize={20}>
              <div className="w-full h-full pl-1"> {/* Added padding to the left for the handle */}
                <ChatWindow
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isLoading={isLoading}
                />
              </div>
            </Panel>
          </PanelGroup>
          // --- CHANGE END ---
        )}
      </div>
    </div>
  );
};

export default App;