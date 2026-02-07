/**
 * Farmer Dashboard Component
 * Main dashboard for farmers showing overview, quick actions, and recent activities
 * 
 * @component
 * @module components/Dashboard/FarmerDashboard
 */

import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../hooks/useAuth';
import { Home, FileText, Bell, TrendingUp, Calendar } from 'lucide-react';

/**
 * FarmerDashboard - Main dashboard component displaying farmer overview
 * 
 * Features:
 * - Real-time statistics (applications, schemes available)
 * - Quick action buttons
 * - Recent applications list
 * - Notifications feed
 * 
 * @returns {JSX.Element} Dashboard UI
 */
const FarmerDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    availableSchemes: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user?.uid) return;

    console.log('[Dashboard] Initializing dashboard for user:', user.uid);

    // Subscribe to real-time application updates
    const applicationsQuery = query(
      collection(db, 'applications'),
      where('farmerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribeApplications = onSnapshot(applicationsQuery, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      setRecentApplications(apps);

      // Calculate statistics
      const pending = apps.filter(app => ['submitted', 'under_review'].includes(app.status)).length;
      const approved = apps.filter(app => app.status === 'approved').length;

      setStats(prev => ({
        ...prev,
        totalApplications: apps.length,
        pendingApplications: pending,
        approvedApplications: approved,
      }));

      console.log('[Dashboard] Applications updated:', apps.length);
    });

    // Subscribe to notifications
    const notificationsQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      where('isRead', '==', false),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribeNotifications = onSnapshot(notificationsQuery, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      setNotifications(notifs);
      console.log('[Dashboard] Notifications updated:', notifs.length);
    });

    // Get available schemes count
    const schemesQuery = query(
      collection(db, 'schemes'),
      where('status', '==', 'active'),
      limit(100)
    );

    const unsubscribeSchemes = onSnapshot(schemesQuery, (snapshot) => {
      setStats(prev => ({
        ...prev,
        availableSchemes: snapshot.size,
      }));
      setLoading(false);
      console.log('[Dashboard] Active schemes:', snapshot.size);
    });

    // Cleanup subscriptions
    return () => {
      unsubscribeApplications();
      unsubscribeNotifications();
      unsubscribeSchemes();
    };
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3">
          <Home className="w-8 h-8" />
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.fullName}!</h1>
            <p className="text-primary-100 mt-1">
              Manage your applications and explore government schemes
            </p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<FileText className="w-6 h-6" />}
          title="Total Applications"
          value={stats.totalApplications}
          color="blue"
        />
        <StatCard
          icon={<Calendar className="w-6 h-6" />}
          title="Pending Review"
          value={stats.pendingApplications}
          color="yellow"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Approved"
          value={stats.approvedApplications}
          color="green"
        />
        <StatCard
          icon={<Bell className="w-6 h-6" />}
          title="Available Schemes"
          value={stats.availableSchemes}
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ActionButton
            title="Browse Schemes"
            description="Find government schemes you're eligible for"
            href="/schemes"
            color="primary"
          />
          <ActionButton
            title="Search Crops"
            description="Get information on crops and cultivation"
            href="/crops"
            color="secondary"
          />
          <ActionButton
            title="Track Applications"
            description="View status of your submitted applications"
            href="/applications"
            color="tertiary"
          />
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Applications</h2>
        {recentApplications.length > 0 ? (
          <div className="space-y-3">
            {recentApplications.map((app) => (
              <ApplicationItem key={app.id} application={app} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            No applications yet. Start by exploring available schemes!
          </p>
        )}
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Recent Notifications</h2>
          <div className="space-y-3">
            {notifications.map((notif) => (
              <NotificationItem key={notif.id} notification={notif} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// Sub-components
// ==========================================

/**
 * StatCard - Statistics display card
 */
const StatCard = ({ icon, title, value, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="card">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
};

/**
 * ActionButton - Quick action button
 */
const ActionButton = ({ title, description, href, color }) => {
  const colorClasses = {
    primary: 'border-primary-200 hover:border-primary-400 hover:bg-primary-50',
    secondary: 'border-secondary-200 hover:border-secondary-400 hover:bg-secondary-50',
    tertiary: 'border-gray-200 hover:border-gray-400 hover:bg-gray-50',
  };

  return (
    <a
      href={href}
      className={`block p-4 border-2 rounded-lg transition-all duration-200 ${colorClasses[color]}`}
    >
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </a>
  );
};

/**
 * ApplicationItem - Single application item in list
 */
const ApplicationItem = ({ application }) => {
  const statusColors = {
    draft: 'badge-info',
    submitted: 'badge-warning',
    under_review: 'badge-warning',
    approved: 'badge-success',
    rejected: 'badge-danger',
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="flex-1">
        <h4 className="font-medium text-gray-900">{application.schemeDetails?.title}</h4>
        <p className="text-sm text-gray-600 mt-1">
          Applied on {formatDate(application.createdAt)}
        </p>
      </div>
      <span className={statusColors[application.status]}>
        {application.status.replace('_', ' ').toUpperCase()}
      </span>
    </div>
  );
};

/**
 * NotificationItem - Single notification item
 */
const NotificationItem = ({ notification }) => {
  return (
    <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
      <Bell className="w-5 h-5 text-blue-600 mt-0.5" />
      <div className="flex-1">
        <h4 className="font-medium text-gray-900">{notification.title}</h4>
        <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
      </div>
    </div>
  );
};

export default FarmerDashboard;
