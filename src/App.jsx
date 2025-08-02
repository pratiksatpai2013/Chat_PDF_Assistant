import { useState } from 'react';
import FileUpload from './components/FileUpload';
import ChatWindow from './components/ChatWindow';
import { uploadPdf, sendMessage } from './src/api/chatApi.js'; // We'll use these later

const App = () => {
  const [isPdfUploaded, setIsPdfUploaded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  // A unique ID for this chat session, generated on upload
  const [sessionId, setSessionId] = useState(null);

  const handleUploadSuccess = async (fileName) => {
    // In a real app, you would call your API here
    // For now, we just switch the view and set a fake session ID
    setMessages([
      { text: `PDF "${fileName}" uploaded. You can now ask questions.`, sender: 'bot' },
    ]);
    setSessionId(`session_${Date.now()}`); // Create a simple session ID
    setIsPdfUploaded(true);

    /*
    // REAL API CALL EXAMPLE:
    try {
      const response = await uploadPdf(fileObject); // You'd need to get the file object
      setSessionId(response.data.session_id); // Assuming backend returns a session_id
      setIsPdfUploaded(true);
      setMessages([{ text: `PDF uploaded. Ask away!`, sender: 'bot' }]);
    } catch (error) {
      console.error("Upload failed:", error);
      // Handle error display
    }
    */
  };

  const handleSendMessage = async (message) => {
    // Add user's message to the chat immediately
    const newMessages = [...messages, { text: message, sender: 'user' }];
    setMessages(newMessages);
    setIsLoading(true);

    // Simulate API call to the backend
    console.log(`Sending message: "${message}" for session: ${sessionId}`);
    setTimeout(() => {
        const botResponse = `This is a mocked response to your question: "${message}"`;
        setMessages([...newMessages, { text: botResponse, sender: 'bot' }]);
        setIsLoading(false);
    }, 2000);


    /*
    // REAL API CALL EXAMPLE:
    try {
      const response = await sendMessage(message, sessionId);
      const botMessage = response.data.answer; // Assuming this is the response structure
      setMessages([...newMessages, { text: botMessage, sender: 'bot' }]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages([...newMessages, { text: "Sorry, I couldn't get a response.", sender: 'bot' }]);
    } finally {
      setIsLoading(false);
    }
    */
  };

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-3xl h-[80vh] mx-auto">
        <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">Chat With PDF 📄</h1>
        {!isPdfUploaded ? (
          <FileUpload onUploadSuccess={handleUploadSuccess} />
        ) : (
          <ChatWindow
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        )}
      </div>
    </div>
  );
};

export default App;