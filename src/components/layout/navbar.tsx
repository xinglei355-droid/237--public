"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { User, LogOut, FileText, MessageSquare, LayoutDashboard } from "lucide-react";

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (!user) return null;

  return (
    <nav className="border-b bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2">
              <FileText className="h-6 w-6 text-blue-600" />
              <span className="font-bold text-xl text-gray-900">薪资管理平台</span>
            </Link>
            
            <div className="hidden sm:flex sm:space-x-4">
              {user.role === "EMPLOYEE" && (
                <>
                  <Link
                    href="/payslips"
                    className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <FileText className="h-4 w-4" />
                    <span>我的工资单</span>
                  </Link>
                </>
              )}
              
              {user.role === "HR" && (
                <>
                  <Link
                    href="/hr/appeals"
                    className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    <span>申诉处理台</span>
                  </Link>
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-3 py-2 rounded-md bg-gray-50">
              <User className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">{user.name}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                {user.role === "HR" ? "HR" : "员工"}
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="flex items-center space-x-1">
              <LogOut className="h-4 w-4" />
              <span>退出</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}