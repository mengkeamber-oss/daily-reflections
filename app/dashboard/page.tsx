'use client';

import { useEffect, useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Calendar, MessageSquare, TrendingUp, LogOut } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    todayEntries: 0,
    monthEntries: 0,
    activeDays: 0,
    avgMood: 0,
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClientComponentClient();
  const router = useRouter();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const today = new Date().toISOString().split('T')[0];
      const thisMonth = new Date().toISOString().slice(0, 7);

      // Get today's entries
      const { data: todayEntries } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('entry_date', today);

      // Get this month's entries
      const { data: monthEntries } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .gte('entry_date', `${thisMonth}-01`)
        .lte('entry_date', `${thisMonth}-31`);

      const entries = monthEntries || [];
      const moods = entries.filter(e => e.mood).map(e => e.mood!);
      const avgMood = moods.length > 0
        ? Math.round((moods.reduce((a, b) => a + b, 0) / moods.length) * 10) / 10
        : 0;

      setStats({
        todayEntries: todayEntries?.length || 0,
        monthEntries: entries.length,
        activeDays: new Set(entries.map(e => e.entry_date)).size,
        avgMood: avgMood,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">每日反思</h1>
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <LogOut className="h-5 w-5" />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="今日记录"
            value={stats.todayEntries.toString()}
            icon={BookOpen}
            color="blue"
          />
          <StatCard
            title="本月记录"
            value={stats.monthEntries.toString()}
            icon={TrendingUp}
            color="green"
          />
          <StatCard
            title="活跃天数"
            value={stats.activeDays.toString()}
            icon={Calendar}
            color="purple"
          />
          <StatCard
            title="平均心情"
            value={stats.avgMood.toFixed(1)}
            icon={MessageSquare}
            color="orange"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Link
            href="/entries/new"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="bg-primary-100 rounded-lg p-3">
                <BookOpen className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">创建记录</h3>
                <p className="text-sm text-gray-600">记录今天的想法</p>
              </div>
            </div>
          </Link>

          <Link
            href="/entries"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 rounded-lg p-3">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">浏览记录</h3>
                <p className="text-sm text-gray-600">查看所有记录</p>
              </div>
            </div>
          </Link>

          <Link
            href="/chat"
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="bg-purple-100 rounded-lg p-3">
                <MessageSquare className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">智能问答</h3>
                <p className="text-sm text-gray-600">基于记录提问</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Getting Started */}
        {stats.monthEntries === 0 && (
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">欢迎使用每日反思！</h3>
            <p className="text-blue-700 mb-4">
              开始记录你的想法和学习心得吧。每天都可以创建多条记录，
              过期的记录会自动归档，只能查看不能编辑。
            </p>
            <Link
              href="/entries/new"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              创建第一条记录
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`${colors[color as keyof typeof colors]} rounded-lg p-3`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );
}
