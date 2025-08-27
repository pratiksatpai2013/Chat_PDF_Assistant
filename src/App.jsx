import { useState, useEffect, useRef } from 'react'; 
import { FiSun, FiMoon, FiPlusCircle } from 'react-icons/fi';
import { uploadPdf, sendMessage, getDocumentStatus } from './api/chatApi.js';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import FileUpload from './components/FileUpload';
import ChatWindow from './components/ChatWindow';
import PdfViewer from './components/PdfViewer';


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
  const [pdfFile, setPdfFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [documentId, setDocumentId] = useState(null);
  const [docStatus, setDocStatus] = useState('none'); // 'none', 'uploading', 'processing', 'complete', 'failed'
  //const [sessionId, setSessionId] = useState(null);

  const intervalRef = useRef(null);

  // Its only job is to update the docStatus state.
    useEffect(() => {
    const stopPolling = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    if (docStatus === 'processing' && documentId) {
      intervalRef.current = setInterval(async () => {
        try {
          const response = await getDocumentStatus(documentId);
          const status = response.data.status;

          if (status === 'complete') {
            stopPolling();
            setDocStatus('ready'); 
          } else if (status === 'failed') {
            stopPolling();
            setDocStatus('failed');
          }
        } catch (error) {
          console.error("Error polling for status:", error);
          stopPolling();
          setDocStatus('failed');
        }
      }, 3000);
    }

    return stopPolling;
  }, [docStatus, documentId]);

  // New useEffect for polling the document status
  // This effect's only job is to watch for the status to become "ready".
  useEffect(() => {
    if (docStatus === 'ready') {
      // This will only run ONCE when the status changes to "ready"
      setMessages(prev => [...prev, { text: "Your document is ready. Ask me anything!", sender: 'bot' }]);
    } else if (docStatus === 'failed') {
      setMessages(prev => [...prev, { text: "Sorry, an error occurred. Please try again.", sender: 'bot' }]);
    }
  }, [docStatus]);

    // 1. function to reset the application state
  const handleResetApp = () => {
    setIsPdfUploaded(false);
    setPdfFile(null);
    setMessages([]);
    setDocStatus('none');
    setDocumentId(null);
    //setSessionId(null);
  };

/*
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
    
  };
*/

  // Handle successful file upload
  // This function will be called when the file upload is successful
  const handleUploadSuccess = async (file) => {
    // Update upload logic for asynchronous flow
    setIsPdfUploaded(true); // Switch UI immediately
    setPdfFile(file);
    setDocStatus('uploading'); // Set initial status
    setMessages([{ text: `Uploading "${file.name}"...`, sender: 'bot' }]);

    try {
      const response = await uploadPdf(file);
      // Backend should immediately return a document_id
      const newDocId = response.data.task_id;
      setDocumentId(newDocId);
      setDocStatus('processing'); // Move to processing state
      setMessages([{ text: "Upload complete! Now analyzing your document, please wait...", sender: 'bot' }]);
    } catch (error) {
      console.error("Error uploading file:", error);
      setDocStatus('failed');
      setMessages([{ text: "Upload failed. Please try again.", sender: 'bot' }]);
    }
  };

  /*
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
    
  };
*/

  const handleSendMessage = async (message) => {
    const newMessages = [...messages, { text: message, sender: 'user' }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Call the simplified sendMessage function without sessionId
      const response = await sendMessage(message);
      
      const botMessage = response.data.answer;
      setMessages([...newMessages, { text: botMessage, sender: 'bot' }]);

    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = "Sorry, something went wrong. Please try again.";
      setMessages([...newMessages, { text: errorMessage, sender: 'bot' }]);
    } finally {
      setIsLoading(false);
    }
  };

console.log("2. App component is rendering. Current docStatus:", docStatus);

return (
    // Add dark mode class to the main div based on theme state
    <div className={`bg-gray-100 dark:bg-gray-900 min-h-screen flex flex-col items-center p-4 font-inter`}>
      <div className="w-full max-w-7xl relative">
        {/* 2. New button that only shows when a PDF is uploaded */}
        {isPdfUploaded && (
          <button
            onClick={handleResetApp}
            className="absolute top-0 left-0 p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center space-x-2"
            aria-label="Start new chat"
          >
            <FiPlusCircle size={24} />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        )}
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
                  docStatus={docStatus}
                />
              </div>
            </Panel>
          </PanelGroup>
        )}
      </div>
    </div>
  );
};

export default App;