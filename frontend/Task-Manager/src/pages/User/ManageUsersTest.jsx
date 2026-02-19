import React from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";

const ManageUsersTest = () => {
  return (
    <DashboardLayout activeMenu="Team Members">
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">Team Members Test</h1>
                <p className="text-gray-600">Testing if the component loads</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManageUsersTest;
