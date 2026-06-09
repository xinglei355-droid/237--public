"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageLayout } from "@/components/layout/page-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiClient, Appeal, AppealMessage } from "@/lib/api";
import {
  ArrowLeft,
  MessageSquare,
  User,
  CheckCircle,
  AlertCircle,
  Send,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

function getStatusBadge(status: string) {
  switch (status) {
    case "open":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
          <AlertCircle className="h-4 w-4 mr-1" />
          处理中
        </span>
      );
    case "hr_replied":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
          <MessageSquare className="h-4 w-4 mr-1" />
          HR 已回复
        </span>
      );
    case "closed":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          <CheckCircle className="h-4 w-4 mr-1" />
          已关闭
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
          {status}
        </span>
      );
  }
}

function MessageBubble({ message }: { message: AppealMessage }) {
  const isHr = message.senderRole === "HR";

  return (
    <div className={`flex ${isHr ? "justify-start" : "justify-end"} mb-4`}>
      <div
        className={`max-w-[80%] ${
          isHr ? "flex-row" : "flex-row-reverse"
        } flex`}
      >
        <div
          className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
            isHr ? "bg-blue-100 mr-3" : "bg-green-100 ml-3"
          }`}
        >
          <User
            className={`h-5 w-5 ${isHr ? "text-blue-600" : "text-green-600"}`}
          />
        </div>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isHr
              ? "bg-gray-100 text-gray-900 rounded-tl-none"
              : "bg-blue-600 text-white rounded-tr-none"
          }`}
        >
          <div
            className={`text-xs mb-1 ${isHr ? "text-blue-600 font-medium" : "text-blue-100"}`}
          >
            {message.senderName}
            <span
              className={`ml-2 text-xs ${
                isHr ? "text-blue-500" : "text-blue-200"
              }`}
            >
              ({isHr ? "HR" : "员工"})
            </span>
          </div>
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          <div
            className={`text-xs mt-2 ${
              isHr ? "text-gray-400" : "text-blue-200"
            }`}
          >
            {new Date(message.createdAt).toLocaleString("zh-CN")}
          </div>
        </div>
      </div>
    </div>
  );
}

function AppealChat({ appeal }: { appeal: Appeal }) {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [replyContent, setReplyContent] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [appeal.messages]);

  const replyMutation = useMutation({
    mutationFn: () => apiClient.replyAppeal(appeal.id, replyContent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appeal", appeal.id] });
      setReplyContent("");
      setIsReplying(false);
    },
  });

  const closeMutation = useMutation({
    mutationFn: () => apiClient.closeAppeal(appeal.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appeal", appeal.id] });
      setIsClosing(false);
    },
  });

  const handleReply = async () => {
    if (!replyContent.trim()) return;
    setIsReplying(true);
    await replyMutation.mutateAsync();
  };

  const handleClose = async () => {
    setIsClosing(true);
    await closeMutation.mutateAsync();
  };

  const isClosed = appeal.status === "closed";

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (user?.role === "HR") {
              router.push("/hr/appeals");
            } else {
              router.push("/payslips");
            }
          }}
          className="flex items-center space-x-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回</span>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col">
            <CardHeader className="border-b pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5 text-blue-600" />
                    <span>{appeal.title}</span>
                  </CardTitle>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="text-sm text-gray-500">
                      申诉人：{appeal.employeeName}
                    </span>
                    {getStatusBadge(appeal.status)}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pt-6">
              <div className="space-y-1">
                {appeal.messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>
            </CardContent>
            {!isClosed && (
              <div className="border-t p-4">
                <div className="flex space-x-3">
                  <Textarea
                    placeholder={
                      user?.role === "HR"
                        ? "输入您的回复..."
                        : "输入您的留言..."
                    }
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        handleReply();
                      }
                    }}
                    className="resize-none"
                    rows={2}
                  />
                  <Button
                    onClick={handleReply}
                    disabled={!replyContent.trim() || isReplying}
                    className="flex-shrink-0"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {isReplying ? "发送中..." : "发送"}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">申诉信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">申诉人</span>
                <span className="font-medium">{appeal.employeeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">创建时间</span>
                <span className="font-medium">
                  {new Date(appeal.createdAt).toLocaleDateString("zh-CN")}
                </span>
              </div>
              {appeal.closedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-500">关闭时间</span>
                  <span className="font-medium">
                    {new Date(appeal.closedAt).toLocaleDateString("zh-CN")}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {!isClosed && user?.role === "EMPLOYEE" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">操作</CardTitle>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full flex items-center space-x-2"
                  onClick={handleClose}
                  disabled={isClosing}
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>{isClosing ? "关闭中..." : "确认关闭申诉"}</span>
                </Button>
                <p className="text-xs text-gray-500 mt-2">
                  如果问题已解决，请确认关闭申诉
                </p>
              </CardContent>
            </Card>
          )}

          {isClosed && (
            <Card>
              <CardContent className="py-6 text-center">
              <XCircle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 font-medium">申诉已关闭</p>
              <p className="text-sm text-gray-400 mt-1">
                无法再发送消息
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AppealPage({ params }: { params: { id: string } }) {
  const { data: appeal, isLoading, error } = useQuery({
    queryKey: ["appeal", params.id],
    queryFn: () => apiClient.getAppeal(params.id),
  });

  if (isLoading) {
    return (
      <PageLayout>
        <div className="space-y-6">
          <div className="h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card className="animate-pulse h-96"></Card>
            </div>
            <div>
              <Card className="animate-pulse h-48"></Card>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              无法访问申诉
            </h3>
            <p className="text-gray-500">
              {error instanceof Error ? error.message : "您没有权限访问此申诉"}
            </p>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  if (!appeal) {
    return (
      <PageLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              申诉不存在
            </h3>
            <p className="text-gray-500">您访问的申诉不存在或已被删除</p>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <AppealChat appeal={appeal} />
    </PageLayout>
  );
}