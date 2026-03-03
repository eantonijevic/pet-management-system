import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adoptionService } from '../services/adoptionService';
import { AdoptionRequestList, AdoptionHistoryList } from '../components/adoption';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Button from '../components/common/Button';
import { Heart, Inbox, Send, AlertCircle } from 'lucide-react';

const Adoptions = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('received');
  const [receivedRequests, setReceivedRequests] = useState(null);
  const [myRequests, setMyRequests] = useState(null);
  const [history, setHistory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showCompleted, setShowCompleted] = useState(user?.role !== 'VETERINARIAN');
  const [dismissedRequests, setDismissedRequests] = useState(() => {
    // Load dismissed requests from localStorage
    const saved = localStorage.getItem('dismissedAdoptionRequests');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const isVeterinarian = user?.role === 'VETERINARIAN';

  // Save dismissed requests to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('dismissedAdoptionRequests', JSON.stringify([...dismissedRequests]));
  }, [dismissedRequests]);

  useEffect(() => {
    if (activeTab === 'received') {
      fetchReceivedRequests();
    } else if (activeTab === 'my-requests' && !isVeterinarian) {
      fetchMyRequests();
    } else if (activeTab === 'history') {
      if (isVeterinarian) {
        // For vets, history uses the same data as received (filtered)
        // So we fetch received requests if not already loaded
        if (!receivedRequests) {
          fetchReceivedRequests();
        }
      } else {
        fetchHistory();
      }
    }
  }, [activeTab]);

  const fetchReceivedRequests = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await adoptionService.getReceivedRequests();
      setReceivedRequests(data);
    } catch (err) {
      setError('Failed to load received requests');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMyRequests = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await adoptionService.getMyRequests();
      setMyRequests(data);
    } catch (err) {
      setError('Failed to load my requests');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchHistory = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await adoptionService.getMyAdoptions();
      setHistory(data);
    } catch (err) {
      setError('Failed to load adoption history');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    if (!window.confirm('Are you sure you want to accept this adoption request?')) {
      return;
    }

    try {
      await adoptionService.acceptRequest(requestId);
      fetchReceivedRequests(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to accept request');
    }
  };

  const handleReject = (requestId) => {
    setSelectedRequestId(requestId);
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    try {
      await adoptionService.rejectRequest(selectedRequestId, rejectReason);
      setRejectModalOpen(false);
      setRejectReason('');
      setSelectedRequestId(null);
      fetchReceivedRequests(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject request');
    }
  };

  const handleDismiss = (requestId) => {
    setDismissedRequests(prev => new Set([...prev, requestId]));
  };

  const filterRequests = (requests) => {
    if (!requests || !requests.content) return requests;
    
    let filtered = requests.content;
    
    // Filter out dismissed requests
    filtered = filtered.filter(req => !dismissedRequests.has(req.id));
    
    // Filter based on showCompleted toggle
    if (!showCompleted) {
      filtered = filtered.filter(req => req.status === 'PENDING');
    }
    
    return {
      ...requests,
      content: filtered,
      totalElements: filtered.length
    };
  };

  // Get filtered counts for badges
  const filteredReceivedRequests = filterRequests(receivedRequests);
  const filteredMyRequests = filterRequests(myRequests);

  // For vets, filter history to show only completed requests (accepted/rejected)
  const getHistoryData = () => {
    if (isVeterinarian && receivedRequests) {
      const completedRequests = receivedRequests.content?.filter(
        req => req.status === 'ACCEPTED' || req.status === 'REJECTED'
      ) || [];
      return {
        ...receivedRequests,
        content: completedRequests,
        totalElements: completedRequests.length
      };
    }
    return history;
  };

  const tabs = isVeterinarian ? [
    {
      id: 'received',
      label: 'Pending Requests',
      icon: Inbox,
      count: (() => {
        const pendingCount = filteredReceivedRequests?.content?.filter(req => req.status === 'PENDING').length;
        return pendingCount > 0 ? pendingCount : undefined;
      })()
    },
    {
      id: 'history',
      label: 'Request History',
      icon: Heart
      // No count for history - items can't be dismissed
    }
  ] : [
    {
      id: 'received',
      label: 'Received',
      icon: Inbox,
      count: filteredReceivedRequests?.totalElements > 0 ? filteredReceivedRequests?.totalElements : undefined
    },
    {
      id: 'my-requests',
      label: 'My Requests',
      icon: Send,
      count: filteredMyRequests?.totalElements > 0 ? filteredMyRequests?.totalElements : undefined
    },
    {
      id: 'history',
      label: 'Adoption History',
      icon: Heart
      // No count for history - items can't be dismissed
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title={isVeterinarian ? "Clinic Adoptions" : "My Adoptions"}
        description={isVeterinarian 
          ? "Manage adoption requests for your clinic's flyers and view request history"
          : "Review adoption requests on your flyers, track requests you've made, and view adoption history"
        }
      />

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        <div className="p-6">
          {activeTab === 'received' && (
            <AdoptionRequestList
              requests={filteredReceivedRequests}
              onAccept={handleAccept}
              onReject={handleReject}
              onDismiss={handleDismiss}
              isVeterinarian={isVeterinarian}
              showActions={true}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'my-requests' && (
            <AdoptionRequestList
              requests={filteredMyRequests}
              onAccept={null}
              onReject={null}
              onDismiss={handleDismiss}
              isVeterinarian={false}
              showActions={false}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'history' && (
            isVeterinarian ? (
              <AdoptionRequestList
                requests={getHistoryData()}
                onAccept={null}
                onReject={null}
                onDismiss={null}
                isVeterinarian={isVeterinarian}
                showActions={false}
                isLoading={isLoading}
              />
            ) : (
              <AdoptionHistoryList
                adoptions={history}
                isLoading={isLoading}
              />
            )
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Reject Adoption Request</h3>
            <textarea
              className="w-full border border-gray-300 rounded-lg p-3 mb-4"
              rows="4"
              placeholder="Please provide a reason for rejection..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex gap-3">
              <button
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                onClick={() => {
                  setRejectModalOpen(false);
                  setRejectReason('');
                  setSelectedRequestId(null);
                }}
              >
                Cancel
              </button>
              <button
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                onClick={confirmReject}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Adoptions;
