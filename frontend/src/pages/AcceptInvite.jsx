import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { CheckCircle, XCircle } from 'lucide-react';

const AcceptInvite = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('projectId');
  const email = searchParams.get('email');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [message, setMessage] = useState('');

  const handleAccept = async () => {
    setStatus('loading');
    try {
      await api.post(`/projects/${projectId}/join`, { email });
      setStatus('success');
      setTimeout(() => {
        navigate(`/project/${projectId}`);
      }, 2000);
    } catch (error) {
      console.error("Failed to join project", error);
      setStatus('error');
      setMessage(error.response?.data?.message || "Failed to join project.");
    }
  };

  if (!projectId || !email) {
      return <div className="p-10 text-center text-red-600">Invalid invitation link.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Project Invitation</h1>
        
        {status === 'idle' && (
            <>
                <p className="text-gray-600 mb-6">
                    You have been invited to join a project on ShebaBoard as <strong>{email}</strong>.
                </p>
                <button 
                    onClick={handleAccept}
                    className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-medium transition-colors"
                >
                    Accept Invitation
                </button>
            </>
        )}

        {status === 'loading' && (
            <div className="text-blue-600">Processing...</div>
        )}

        {status === 'success' && (
            <div className="flex flex-col items-center text-green-600">
                <CheckCircle size={48} className="mb-2" />
                <p className="font-medium">Successfully joined!</p>
                <p className="text-sm text-gray-500 mt-2">Redirecting to project...</p>
            </div>
        )}

        {status === 'error' && (
            <div className="flex flex-col items-center text-red-600">
                <XCircle size={48} className="mb-2" />
                <p className="font-medium">Error</p>
                <p className="text-sm text-gray-600 mt-2">{message}</p>
                <button 
                    onClick={() => navigate('/')}
                    className="mt-4 text-blue-600 hover:underline text-sm"
                >
                    Go to Home
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default AcceptInvite;