import { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../contexts/useAuth';
import { subscribeToChildren, deleteChild, bulkAddChildren } from '../utils/firestoreService';
import { exportToExcel, exportToPDF, importFromExcel } from '../utils/importExport';
import ChildTable from '../components/children/ChildTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiSearch, FiDownload, FiUpload, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ChildrenList() {
  const { currentUser } = useAuth();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [importing, setImporting] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    const unsub = subscribeToChildren(currentUser.uid, (data) => {
      setChildren(data);
      setLoading(false);
    });
    return unsub;
  }, [currentUser.uid]);

  const filtered = useMemo(() => {
    return children.filter((c) => {
      const matchSearch =
        !search ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        (c.parentName && c.parentName.toLowerCase().includes(search.toLowerCase())) ||
        (c.location && c.location.toLowerCase().includes(search.toLowerCase()));
      const matchGender = !genderFilter || c.gender === genderFilter;
      const matchCategory = !categoryFilter || c.ageCategory === categoryFilter;
      return matchSearch && matchGender && matchCategory;
    });
  }, [children, search, genderFilter, categoryFilter]);

  const categories = useMemo(() => {
    return [...new Set(children.map((c) => c.ageCategory).filter(Boolean))].sort();
  }, [children]);

  async function handleDelete(id) {
    try {
      await deleteChild(id);
      toast.success('Record deleted');
    } catch {
      toast.error('Failed to delete record');
    }
  }

  async function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const data = await importFromExcel(file);
      if (data.length === 0) {
        toast.error('No valid records found in file');
      } else {
        await bulkAddChildren(currentUser.uid, data);
        toast.success(`Imported ${data.length} records`);
      }
    } catch {
      toast.error('Failed to import file');
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  if (loading) return <LoadingSpinner size="lg" text="Loading records..." />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Children Records</h1>
          <p className="text-sm text-gray-500">{children.length} total records</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportToExcel(filtered)}
            className="btn-secondary text-sm flex items-center gap-1.5"
          >
            <FiDownload className="w-4 h-4" /> Excel
          </button>
          <button
            onClick={() => exportToPDF(filtered)}
            className="btn-secondary text-sm flex items-center gap-1.5"
          >
            <FiDownload className="w-4 h-4" /> PDF
          </button>
          <label className="btn-secondary text-sm flex items-center gap-1.5 cursor-pointer">
            <FiUpload className="w-4 h-4" />
            {importing ? 'Importing...' : 'Import'}
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, parent, or location..."
              className="input-field pl-10"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="input-field pl-8 pr-8 min-w-[120px]"
              >
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-field min-w-[140px]"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length !== children.length && (
          <p className="text-xs text-gray-500 mb-3">
            Showing {filtered.length} of {children.length} records
          </p>
        )}

        <ChildTable children={filtered} onDelete={handleDelete} />
      </div>
    </div>
  );
}
