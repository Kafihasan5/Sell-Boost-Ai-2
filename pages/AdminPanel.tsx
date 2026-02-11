import React, { useState, useEffect } from 'react';
import { User, Plan, Role } from '../types';
import { getUsers, saveUser, deleteUser } from '../services/db';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

export const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    setUsers(getUsers());
  }, []);

  const handlePlanToggle = (user: User) => {
    const newPlan = user.plan === Plan.FREE ? Plan.PRO : Plan.FREE;
    const updatedUser = { ...user, plan: newPlan };
    saveUser(updatedUser);
    setUsers(getUsers());
  };

  const handleDelete = (userId: string) => {
    if (confirm("Are you sure?")) {
      deleteUser(userId);
      setUsers(getUsers());
    }
  };

  const totalUsage = users.reduce((acc, curr) => 
    acc + (Object.values(curr.usage) as number[]).reduce((a, b) => a + b, 0), 0
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-6">
        <Card className="text-center">
          <h3 className="text-slate-500">মোট ইউজার</h3>
          <p className="text-3xl font-bold">{users.length}</p>
        </Card>
        <Card className="text-center">
          <h3 className="text-slate-500">প্রো সাবস্ক্রাইবার</h3>
          <p className="text-3xl font-bold text-green-600">
            {users.filter(u => u.plan === Plan.PRO).length}
          </p>
        </Card>
        <Card className="text-center">
          <h3 className="text-slate-500">মোট AI রিকোয়েস্ট</h3>
          <p className="text-3xl font-bold text-blue-600">{totalUsage}</p>
        </Card>
      </div>

      <Card title="ইউজার ম্যানেজমেন্ট">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-medium">
              <tr>
                <th className="p-4">নাম</th>
                <th className="p-4">ইমেইল</th>
                <th className="p-4">প্ল্যান</th>
                <th className="p-4">টোটাল ব্যবহার</th>
                <th className="p-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="p-4 font-medium">{user.name}</td>
                  <td className="p-4 text-slate-500">{user.email}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${user.plan === Plan.PRO ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'}`}>
                      {user.plan.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-xs">
                    {(Object.values(user.usage) as number[]).reduce((a, b) => a + b, 0)} Req
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {user.role !== Role.ADMIN && (
                      <>
                        <Button 
                          variant="secondary" 
                          className="!px-2 !py-1 text-xs"
                          onClick={() => handlePlanToggle(user)}
                        >
                          {user.plan === Plan.FREE ? 'Make Pro' : 'Make Free'}
                        </Button>
                        <Button 
                          variant="danger" 
                          className="!px-2 !py-1 text-xs"
                          onClick={() => handleDelete(user.id)}
                        >
                          Del
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};