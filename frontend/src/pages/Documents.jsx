import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { FileText, Download } from 'lucide-react';
import { format } from 'date-fns';

const Documents = () => {
  const [documents, setDocuments] = useState([]);

  const fetchDocuments = async () => {
    try {
      const res = await api.get('/attachments');
      setDocuments(res.data);
    } catch (err) {
      console.error("Failed to fetch documents", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleDownload = (path, filename) => {
      // Assuming the backend serves static files from /uploads
      // You might need to adjust the URL based on your server setup
      const url = `${path}`;
      window.open(url, '_blank');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Documents</h2>
        <button 
          onClick={fetchDocuments} 
          className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark transition-colors text-sm"
        >
          Refresh
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {documents.length > 0 ? (
            <ul className="divide-y divide-gray-200">
                {documents.map((doc) => (
                    <li key={doc.id}>
                        <div className="block hover:bg-gray-50 cursor-pointer" onClick={() => handleDownload(doc.path, doc.originalName)}>
                            <div className="px-4 py-4 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <FileText className="mr-3 text-gray-400" size={24} />
                                        <p className="text-sm font-medium text-primary truncate">{doc.originalName}</p>
                                    </div>
                                    <div className="ml-2 flex-shrink-0 flex">
                                        <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                            {doc.mimetype ? doc.mimetype.split('/')[1].toUpperCase() : 'FILE'}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-2 sm:flex sm:justify-between">
                                    <div className="sm:flex">
                                        <p className="flex items-center text-sm text-gray-500">
                                            Uploaded by {doc.user ? doc.user.username : 'Unknown'}
                                            {doc.task && <span className="ml-1">in task "{doc.task.title}"</span>}
                                        </p>
                                    </div>
                                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                                        <p>
                                            {format(new Date(doc.createdAt), 'MMM d, yyyy')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        ) : (
            <div className="p-6 text-center text-gray-500">
                No documents found. Upload files to tasks to see them here.
            </div>
        )}
      </div>
    </div>
  );
};

export default Documents;
