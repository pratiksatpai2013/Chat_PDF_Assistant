import { useState } from 'react';
import { FiUploadCloud } from 'react-icons/fi';

const FileUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Please select a valid PDF file.');
      setFile(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError('');

    // This is where you would call your API
    // For now, we'll simulate a successful upload
    console.log('Uploading file:', file.name);
    setTimeout(() => {
      setIsUploading(false);
      onUploadSuccess(file.name); // Pass the filename to the parent
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-400 rounded-lg bg-gray-50">
      <FiUploadCloud className="w-16 h-16 text-gray-400 mb-4" />
      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />
      {file && <p className="mt-2 text-gray-600">Selected: {file.name}</p>}
      {error && <p className="mt-2 text-red-500">{error}</p>}
      <button
        onClick={handleUpload}
        disabled={!file || isUploading}
        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-blue-700"
      >
        {isUploading ? 'Uploading...' : 'Upload & Start Chat'}
      </button>
    </div>
  );
};

export default FileUpload;