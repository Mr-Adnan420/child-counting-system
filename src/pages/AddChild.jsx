import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { addChild } from '../utils/firestoreService';
import ChildForm from '../components/children/ChildForm';
import { FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function AddChild() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(data) {
    setLoading(true);
    try {
      await addChild(currentUser.uid, data);
      toast.success('Child record added');
      navigate('/children');
    } catch {
      toast.error('Failed to add record');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div>
        <Link to="/children" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
          <FiArrowLeft className="w-4 h-4" /> Back to list
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Add Child Record</h1>
      </div>
      <div className="card">
        <ChildForm onSubmit={handleSubmit} loading={loading} submitLabel="Add Record" />
      </div>
    </div>
  );
}
