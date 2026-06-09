"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageLayout } from "@/components/layout/page-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient, Appeal } from "@/lib/api";
import {
  MessageSquare,
  Plus,
  Calendar,
  User,
  Eye,
  AlertCircle,
  LayoutDashboard,
  FileText,
} from "lucide-react";

function getStatusBadge(status: string) {
  switch (status) {
    case "open":
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
          <AlertCircle className="h-3 w-3 mr-1" />
          待处理
        </span>
      );
    case "hr_replied":
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          <MessageSquare className="h-3 w-3 mr-1" />
          已回复
        </span>
      );
    case "closed":
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          已关闭
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          {status}
        </span>
      );
  }
}

function AppealCard({ appeal }: { appeal: Appeal }) {
  const router = useRouter();

  const latestMessage = appeal.messages?.[appeal.messages.length - 1];

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <span className="truncate">{appeal.title}</span>
            </CardTitle>
            <div className="flex items-center space-x-3 mt-1">
              <div className="flex items-center space-x-1 text-sm text-gray-500">
                <User className="h-4 w-4" />
                <span>{appeal.employeeName}</span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-gray-500">
                <Calendar className="h-4 w-4" />
                <span>
                  {new Date(appeal.createdAt).toLocaleDateString("zh-CN")}
                </span>
              </div>
            </div>
          </div>
          {getStatusBadge(appeal.status)}
        </div>
      </CardHeader>
      <CardContent>
        {latestMessage && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 line-clamp-2">
              <span className="font-medium text-gray-700">
                {latestMessage.senderName}：
              </span>
              {latestMessage.content}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {new Date(latestMessage.createdAt).toLocaleString("zh-CN")}
            </p>
          </div>
        )}
        <div className="flex justify-end">
          <Button
            onClick={() => router.push(`/appeals/${appeal.id}`)}
            className="flex items-center space-x-1"
          >
            <Eye className="h-4 w-4" />
            <span>查看详情</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateBatchDialog() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [period, setPeriod] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const createMutation = useMutation({
    mutationFn: () => apiClient.createPayrollBatch({ name, period }),
    onSuccess: async (batch) => {
      await apiClient.releaseBatch(batch.id);
      queryClient.invalidateQueries({ queryKey: ["batches"] });
      setOpen(false);
      setName("");
      setPeriod("");
    },
  });

  const handleCreate = async () => {
    if (!name.trim() || !period.trim()) return;
    setIsCreating(true);
    await createMutation.mutateAsync();
    setIsCreating(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>创建薪资批次</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <span>创建薪资批次</span>
          </DialogTitle>
          <DialogDescription>
            创建新的薪资批次并发布给员工。
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="batch-name">批次名称</Label>
            <Input
              id="batch-name"
              placeholder="例如：2024年2月工资"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="batch-period">期间</Label>
            <Input
              id="batch-period"
              placeholder="例如：2024-02"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="submit"
            onClick={handleCreate}
            disabled={!name.trim() || !period.trim() || isCreating}
          >
            {isCreating ? "创建中..." : "创建并发布"}
          </Button>
        </DialogFooter>
        {createMutation.error && (
          <div className="p-3 rounded-md bg-red-50 text-red-600 text-sm mt-4">
            创建失败：
            {createMutation.error instanceof Error
              ? createMutation.error.message
              : "未知错误"}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function HrAppealsPage() {
  const { data: appeals, isLoading, error } = useQuery({
    queryKey: ["hr-appeals"],
    queryFn: () => apiClient.getHrAppeals(),
  });

  const { data: batches } = useQuery({
    queryKey: ["batches"],
    queryFn: () => apiClient.getPayrollBatches(),
  });

  const stats = {
    total: appeals?.length || 0,
    open: appeals?.filter((a) => a.status === "open").length || 0,
    hr_replied: appeals?.filter((a) => a.status === "hr_replied").length || 0,
    closed: appeals?.filter((a) => a.status === "closed").length || 0,
  };

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">申诉处理台</h1>
            <p className="text-gray-500 mt-1">查看和处理员工申诉</p>
          </div>
          <CreateBatchDialog />
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">总申诉</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stats.total}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                  <MessageSquare className="h-6 w-6 text-gray-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">待处理</p>
                  <p className="text-2xl font-bold text-orange-600 mt-1">
                    {stats.open}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">已回复</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    {stats.hr_replied}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <MessageSquare className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">已关闭</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    {stats.closed}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                  <LayoutDashboard className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-3">
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mt-2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-16 bg-gray-100 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-red-600">
                加载申诉失败：
                {error instanceof Error ? error.message : "未知错误"}
              </p>
            </CardContent>
          </Card>
        ) : appeals && appeals.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {appeals.map((appeal) => (
              <AppealCard key={appeal.id} appeal={appeal} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                暂无申诉
              </h3>
              <p className="text-gray-500">目前没有员工申诉需要处理</p>
            </CardContent>
          </Card>
        )}
      </div>
    </PageLayout>
  );
}