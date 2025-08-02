import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

// Required configuration for the PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PdfViewer = ({ file }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
  }

  const goToPrevPage = () =>
    setPageNumber(pageNumber - 1 <= 1 ? 1 : pageNumber - 1);

  const goToNextPage = () =>
    setPageNumber(pageNumber + 1 >= numPages ? numPages : pageNumber + 1);

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-md">
      {/* PDF Navigation */}
      <div className="p-2 border-b flex justify-center items-center space-x-4 bg-gray-100 rounded-t-lg">
        <button onClick={goToPrevPage} disabled={pageNumber <= 1} className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50">
          Prev
        </button>
        <span>
          Page {pageNumber} of {numPages}
        </span>
        <button onClick={goToNextPage} disabled={pageNumber >= numPages} className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50">
          Next
        </button>
      </div>

      {/* PDF Document */}
      <div className="flex-1 overflow-auto">
        <Document file={file} onLoadSuccess={onDocumentLoadSuccess}>
          <Page pageNumber={pageNumber} renderTextLayer={false} renderAnnotationLayer={false} />
        </Document>
      </div>
    </div>
  );
};

export default PdfViewer;