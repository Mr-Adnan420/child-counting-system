import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { subscribeToChildren, deleteChild } from '../utils/firestoreService';
import { formatDate } from '../utils/helpers';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { FiArrowLeft, FiEdit2, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ViewChild() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    const unsub = subscribeToChildren(currentUser.uid, (data) => {
      const found = data.find((c) => c.id === id);
      setChild(found || null);
      setLoading(false);
    });
    return unsub;
  }, [currentUser.uid, id]);

  async function handleDelete() {
    try {
      await deleteChild(id);
      toast.success('Record deleted');
      navigate('/children');
    } catch {
      toast.error('Failed to delete');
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

  const fields = [
    { label: 'Full Name', value: child.name },
    { label: 'Gender', value: child.gender },
    { label: 'Date of Birth', value: formatDate(child.dob) },
    { label: 'Age (months)', value: child.ageMonths },
    { label: 'Age Category', value: child.ageCategory },
    { label: 'Parent/Guardian', value: child.parentName || '—' },
    { label: 'Location', value: child.location || '—' },
    { label: 'Notes', value: child.notes || '—' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div>
        <Link to="/children" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2">
          <FiArrowLeft className="w-4 h-4" /> Back to list
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{child.name}</h1>
          <div className="flex gap-2">
            <Link to={`/children/${id}/edit`} className="btn-secondary text-sm flex items-center gap-1">
              <FiEdit2 className="w-4 h-4" /> Edit
            </Link>
            <button onClick={() => setShowDelete(true)} className="btn-danger text-sm flex items-center gap-1">
              <FiTrash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((field) => (
            <div key={field.label} className={field.label === 'Notes' ? 'sm:col-span-2' : ''}>
              <dt className="text-xs font-medium text-gray-500 uppercase">{field.label}</dt>
              <dd className="mt-1 text-sm text-gray-900">{field.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ConfirmDialog
        isOpen={showDelete}
        title="Delete Record"
        message="Are you sure you want to delete this child record? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  );
}
