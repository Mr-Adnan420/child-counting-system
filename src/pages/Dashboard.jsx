import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/useAuth';
import { subscribeToChildren } from '../utils/firestoreService';
import { AGE_CATEGORIES } from '../utils/helpers';
import StatCard from '../components/dashboard/StatCard';
import { GenderPieChart, AgeCategoryBarChart } from '../components/dashboard/Charts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiUsers, FiUser } from 'react-icons/fi';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToChildren(currentUser.uid, (data) => {
      setChildren(data);
      setLoading(false);
    });
    return unsub;
  }, [currentUser.uid]);

  const stats = useMemo(() => {
    const males = children.filter((c) => c.gender === 'Male').length;
    const females = children.filter((c) => c.gender === 'Female').length;

    const genderData = [
      { name: 'Male', value: males },
      { name: 'Female', value: females },
    ].filter((d) => d.value > 0);

    const categoryMap = {};
    AGE_CATEGORIES.forEach((cat) => (categoryMap[cat] = 0));
    children.forEach((c) => {
      if (c.ageCategory && categoryMap[c.ageCategory] !== undefined) {
        categoryMap[c.ageCategory]++;
      }
    });
    const categoryData = AGE_CATEGORIES.map((cat) => ({
      category: cat,
      count: categoryMap[cat],
    }));

    return { total: children.length, males, females, genderData, categoryData };
  }, [children]);

  if (loading) return <LoadingSpinner size="lg" text="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Welcome back, {currentUser.displayName || 'User'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Children"
          value={stats.total}
          icon={FiUsers}
          color="indigo"
        />
        <StatCard
          title="Male"
          value={stats.males}
          icon={FiUser}
          color="blue"
          subtitle={stats.total ? `${((stats.males / stats.total) * 100).toFixed(1)}%` : '0%'}
        />
        <StatCard
          title="Female"
          value={stats.females}
          icon={FiUser}
          color="pink"
          subtitle={stats.total ? `${((stats.females / stats.total) * 100).toFixed(1)}%` : '0%'}
        />
        <StatCard
          title="Age Categories"
          value={stats.categoryData.filter((c) => c.count > 0).length}
          icon={FiUsers}
          color="purple"
          subtitle="Active categories"
        />
      </div>

      {stats.total > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GenderPieChart data={stats.genderData} />
          <AgeCategoryBarChart data={stats.categoryData} />
        </div>
      ) : (
        <div className="card text-center py-12">
          <FiUsers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No records yet. Add your first child record to see analytics.</p>
        </div>
      )}

      {stats.total > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Age Category Breakdown</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {stats.categoryData.map((item) => (
              <div
                key={item.category}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <span className="text-xs text-gray-600">{item.category}</span>
                <span className="text-sm font-bold text-indigo-600">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
