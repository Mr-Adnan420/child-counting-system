import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { subscribeToChildren, updateChild } from '../utils/firestoreService';
import ChildForm from '../components/children/ChildForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function EditChild() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = subscribeToChildren(currentUser.uid, (data) => {
      const found = data.find((c) => c.id === id);
      setChild(found || null);
      setLoading(false);
    });
    return unsub;
  }, [currentUser.uid, id]);

  async function handleSubmit(data) {
    setSaving(true);
    try {
      await updateChild(id, data);
      toast.success('Record updated');
      navigate('/children');
    } catch {
      toast.error('Failed to update record');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingSpinner size="lg" text="Loading record..." />;

  if (!child) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Record not found</p>
        <Link to="/children" className="btn-primary inline-block mt-3 text-sm">
          Back to List
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div>
        <Link to="/children" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
          <FiArrowLeft className="w-4 h-4" /> Back to list
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Record</h1>
      </div>
      <div className="card">
        <ChildForm
          initialData={child}
          onSubmit={handleSubmit}
          loading={saving}
          submitLabel="Update Record"
        />
      </div>
    </div>
  );
}
