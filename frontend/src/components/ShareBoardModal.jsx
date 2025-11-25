import React, { useState } from 'react';
import { X, Link, ChevronDown } from 'lucide-react';
import api from '../api/axios';

const ShareBoardModal = ({ isOpen, onClose, members = [], projectId }) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState('members');
  const [email, setEmail] = useState('');
  const [pendingInvites, setPendingInvites] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleShare = async () => {
    if (!email) {
        alert("Please enter an email address.");
        return;
    }

    setIsLoading(true);
    try {
        await api.post(`/projects/${projectId}/invite`, { email });
        setPendingInvites([...pendingInvites, { email, id: Date.now() }]);
        setEmail('');
        alert(`Invitation sent to ${email}`);
    } catch (error) {
        console.error("Failed to send invitation:", error);
        alert("Failed to send invitation. Please try again.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleCopyLink = () => {
      navigator.clipboard.writeText("https://shebaboard.com/b/123456/project-alpha");
      alert("Link copied to clipboard!");
  };

  // Mock data to match screenshot style if real members don't have all fields
  // In a real app, these would come from the backend
  const enrichedMembers = members.map((m, index) => ({
    ...m,
    role: index === 0 ? 'Admin' : 'Member', // Mock logic: first user is admin
    workspaceRole: index === 0 ? 'Workspace admin' : 'Workspace guest',
    handle: `@${m.username.toLowerCase().replace(/\s/g, '')}`,
    initials: m.username.substring(0, 2).toUpperCase(),
    color: index === 0 ? 'bg-red-600' : index === 1 ? 'bg-blue-600' : index === 2 ? 'bg-green-600' : 'bg-gray-600'
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-[600px] max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Share board</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex-1 overflow-y-auto">
            {/* Invite Row */}
            <div className="flex space-x-2 mb-6">
                <input 
                    type="text" 
                    placeholder="Email address or name" 
                    className="flex-1 border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <button 
                    onClick={() => alert("Role selection coming soon")}
                    className="flex items-center px-3 py-2 border rounded bg-gray-50 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                    Member <ChevronDown size={14} className="ml-2" />
                </button>
                <button 
                    onClick={handleShare}
                    disabled={isLoading}
                    className={`px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    {isLoading ? 'Sending...' : 'Share'}
                </button>
            </div>

            {/* Link Sharing */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-start space-x-3">
                    <div className="p-2 bg-gray-100 rounded">
                        <Link size={16} className="text-gray-600" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-800">Anyone with the link can join as a member</p>
                        <div className="flex space-x-2 text-xs mt-0.5">
                            <button onClick={handleCopyLink} className="text-blue-600 hover:underline">Copy link</button>
                            <span className="text-gray-300">•</span>
                            <button onClick={() => alert("Link deleted (simulation)")} className="text-blue-600 hover:underline">Delete link</button>
                        </div>
                    </div>
                </div>
                <button 
                    onClick={() => alert("Permissions settings coming soon")}
                    className="flex items-center px-3 py-2 border rounded text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    Change permissions <ChevronDown size={14} className="ml-2" />
                </button>
            </div>

            {/* Tabs */}
            <div className="flex space-x-6 border-b mb-4">
                <button 
                    className={`pb-2 text-sm font-medium ${activeTab === 'members' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab('members')}
                >
                    Board members <span className="bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full text-xs ml-1">{members.length}</span>
                </button>
                <button 
                    className={`pb-2 text-sm font-medium ${activeTab === 'requests' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab('requests')}
                >
                    Join requests
                </button>
            </div>

            {/* Members List */}
            {activeTab === 'members' && (
                <div className="space-y-4">
                    {/* Pending Invites */}
                    {pendingInvites.map((invite) => (
                        <div key={invite.id} className="flex items-center justify-between opacity-70">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 rounded-full bg-gray-300 text-white flex items-center justify-center font-bold text-xs">
                                    @
                                </div>
                                <div>
                                    <div className="flex items-center">
                                        <span className="text-sm font-medium text-gray-900">{invite.email}</span>
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        Invitation Sent
                                    </div>
                                </div>
                            </div>
                            <button className="text-sm text-gray-500 cursor-default border px-3 py-1.5 rounded bg-gray-50">
                                Invited
                            </button>
                        </div>
                    ))}

                    {enrichedMembers.map((member, index) => (
                        <div key={member.id} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className={`w-8 h-8 rounded-full ${member.color} text-white flex items-center justify-center font-bold text-xs`}>
                                    {member.initials}
                                </div>
                                <div>
                                    <div className="flex items-center">
                                        <span className="text-sm font-medium text-gray-900">{member.username}</span>
                                        {index === 0 && <span className="text-gray-500 text-xs ml-1">(you)</span>}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {member.handle} • {member.workspaceRole}
                                    </div>
                                </div>
                            </div>
                            <button className="flex items-center px-3 py-1.5 border rounded text-sm font-medium text-gray-700 hover:bg-gray-50">
                                {member.role} <ChevronDown size={14} className="ml-2" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ShareBoardModal;
