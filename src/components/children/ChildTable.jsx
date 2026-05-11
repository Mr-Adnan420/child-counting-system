import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiEye, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { formatDate } from '../../utils/helpers';
import ConfirmDialog from '../common/ConfirmDialog';

const PAGE_SIZE = 10;

export default function ChildTable({ children, onDelete }) {
  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(0);

  const totalPages = Math.ceil(children.length / PAGE_SIZE);
  const paginated = children.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function handleDelete() {
    if (deleteId) {
      onDelete(deleteId);
      setDeleteId(null);
    }
  }

  if (children.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-sm">No children records found.</p>
        <Link to="/children/add" className="btn-primary inline-block mt-3 text-sm">
          Add First Record
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-3 font-medium text-gray-500 uppercase text-xs">Name</th>
              <th className="text-left py-3 px-3 font-medium text-gray-500 uppercase text-xs">Gender</th>
              <th className="text-left py-3 px-3 font-medium text-gray-500 uppercase text-xs hidden sm:table-cell">DOB</th>
              <th className="text-left py-3 px-3 font-medium text-gray-500 uppercase text-xs">Age (mo)</th>
              <th className="text-left py-3 px-3 font-medium text-gray-500 uppercase text-xs hidden md:table-cell">Category</th>
              <th className="text-left py-3 px-3 font-medium text-gray-500 uppercase text-xs hidden lg:table-cell">Location</th>
              <th className="text-right py-3 px-3 font-medium text-gray-500 uppercase text-xs">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginated.map((child) => (
              <tr key={child.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 px-3 font-medium text-gray-900">{child.name}</td>
                <td className="py-3 px-3">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      child.gender === 'Male'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-pink-100 text-pink-700'
                    }`}
                  >
                    {child.gender}
                  </span>
                </td>
                <td className="py-3 px-3 text-gray-600 hidden sm:table-cell">{formatDate(child.dob)}</td>
                <td className="py-3 px-3 text-gray-600">{child.ageMonths}</td>
                <td className="py-3 px-3 text-gray-600 hidden md:table-cell">{child.ageCategory}</td>
                <td className="py-3 px-3 text-gray-600 hidden lg:table-cell">{child.location || '—'}</td>
                <td className="py-3 px-3">
                  <div className="flex justify-end gap-1">
                    <Link
                      to={`/children/${child.id}`}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50"
                      title="View"
                    >
                      <FiEye className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/children/${child.id}/edit`}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50"
                      title="Edit"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => setDeleteId(child.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, children.length)} of {children.length}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1.5 rounded-lg border border-gray-300 disabled:opacity-40"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="p-1.5 rounded-lg border border-gray-300 disabled:opacity-40"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Delete Record"
        message="Are you sure you want to delete this child record? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </>
  );
}
