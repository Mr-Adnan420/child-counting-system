import { useState, useMemo } from 'react';
import { calculateAgeInMonths, getAgeCategory } from '../../utils/helpers';

function getInitialFormData(initialData) {
  if (!initialData) {
    return { name: '', gender: '', dob: '', parentName: '', location: '', notes: '' };
  }
  return {
    name: initialData.name || '',
    gender: initialData.gender || '',
    dob: initialData.dob || '',
    parentName: initialData.parentName || '',
    location: initialData.location || '',
    notes: initialData.notes || '',
  };
}

export default function ChildForm({ initialData, onSubmit, loading, submitLabel = 'Save' }) {
  const [formData, setFormData] = useState(() => getInitialFormData(initialData));

  const ageMonths = useMemo(() => calculateAgeInMonths(formData.dob), [formData.dob]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({ ...formData, ageMonths, ageCategory: getAgeCategory(ageMonths) });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Child Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="input-field"
            placeholder="Enter child's name"
            required
          />
        </div>

        <div>
          <label className="label">Gender *</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        <div>
          <label className="label">Date of Birth *</label>
          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            className="input-field"
            max={new Date().toISOString().split('T')[0]}
            required
          />
        </div>

        <div>
          <label className="label">Age (auto-calculated)</label>
          <div className="input-field bg-gray-50 text-gray-600">
            {formData.dob ? (
              <span>
                <strong>{ageMonths}</strong> months — {getAgeCategory(ageMonths)}
              </span>
            ) : (
              <span className="text-gray-400">Enter DOB to calculate</span>
            )}
          </div>
        </div>

        <div>
          <label className="label">Parent/Guardian Name</label>
          <input
            type="text"
            name="parentName"
            value={formData.parentName}
            onChange={handleChange}
            className="input-field"
            placeholder="Parent or guardian name"
          />
        </div>

        <div>
          <label className="label">Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="input-field"
            placeholder="City or area"
          />
        </div>
      </div>

      <div>
        <label className="label">Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          className="input-field"
          rows={3}
          placeholder="Any additional notes..."
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
