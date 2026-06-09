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
import { apiClient, Payslip } from "@/lib/api";
import {
  ArrowLeft,
  FileText,
  Calendar,
  DollarSign,
  CreditCard,
  CheckCircle,
  MessageSquare,
  AlertCircle,
  Check,
  Minus,
  Plus,
} from "lucide-react";

function getStatusBadge(status: string) {
  switch (status) {
    case "RELEASED":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
          已发布
        </span>
      );
    case "CONFIRMED":
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          <CheckCircle className="h-4 w-4 mr-1" />
          已确认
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

function PayslipDetail({ payslip }: { payslip: Payslip }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [appealDialogOpen, setAppealDialogOpen] = useState(false);
  const [appealTitle, setAppealTitle] = useState("");
  const [appealMessage, setAppealMessage] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSubmittingAppeal, setIsSubmittingAppeal] = useState(false);

  const confirmMutation = useMutation({
    mutationFn: () => apiClient.confirmPayslip(payslip.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payslip", payslip.id] });
      queryClient.invalidateQueries({ queryKey: ["payslips"] });
      setIsConfirming(false);
    },
  });

  const appealMutation = useMutation({
    mutationFn: () =>
      apiClient.createAppeal({
        payslipId: payslip.id,
        title: appealTitle,
        initialMessage: appealMessage,
      }),
    onSuccess: (data) => {
      setAppealDialogOpen(false);
      setAppealTitle("");
      setAppealMessage("");
      router.push(`/appeals/${data.id}`);
    },
  });

  const handleConfirm = async () => {
    setIsConfirming(true);
    await confirmMutation.mutateAsync();
  };

  const handleSubmitAppeal = async () => {
    if (!appealTitle.trim() || !appealMessage.trim()) {
      return;
    }
    setIsSubmittingAppeal(true);
    await appealMutation.mutateAsync();
    setIsSubmittingAppeal(false);
  };

  const earnings = payslip.items.filter((item) => item.type === "EARNING");
  const deductions = payslip.items.filter((item) => item.type === "DEDUCTION");

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/payslips")}
          className="flex items-center space-x-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回</span>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl flex items-center space-x-2">
                    <FileText className="h-6 w-6 text-blue-600" />
                    <span>{payslip.batchName}</span>
                  </CardTitle>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center space-x-1 text-gray-500">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm">{payslip.period}</span>
                    </div>
                    {getStatusBadge(payslip.status)}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-blue-100 bg-blue-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-blue-800 flex items-center space-x-1">
                      <Plus className="h-4 w-4" />
                      <span>收入项</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {earnings.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between items-center py-1"
                        >
                          <span className="text-gray-700">{item.name}</span>
                          <span className="font-medium text-green-600">
                            +¥{Number(item.amount).toLocaleString()}
                          </span>
                        </div>
                      ))}
                      <div className="pt-2 mt-2 border-t border-blue-200">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-blue-800">总收入</span>
                          <span className="font-bold text-green-600 text-lg">
                            ¥{Number(payslip.grossAmount).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-red-100 bg-red-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-red-800 flex items-center space-x-1">
                      <Minus className="h-4 w-4" />
                      <span>扣除项</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {deductions.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between items-center py-1"
                        >
                          <span className="text-gray-700">{item.name}</span>
                          <span className="font-medium text-red-600">
                            -¥{Number(item.amount).toLocaleString()}
                          </span>
                        </div>
                      ))}
                      <div className="pt-2 mt-2 border-t border-red-200">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-red-800">总扣除</span>
                          <span className="font-bold text-red-600 text-lg">
                            -¥
                            {(
                              Number(payslip.grossAmount) - Number(payslip.netAmount)
                            ).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-green-700">实发金额</p>
                    <p className="text-3xl font-bold text-green-600">
                      ¥{Number(payslip.netAmount).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-gray-500 text-sm">
                      <CreditCard className="h-4 w-4" />
                      <span>银行卡尾号：{payslip.bankAccountLastFour}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">操作</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {payslip.status === "RELEASED" && (
                <>
                  <Button
                    className="w-full flex items-center space-x-2"
                    onClick={handleConfirm}
                    disabled={isConfirming}
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>{isConfirming ? "确认中..." : "确认工资单"}</span>
                  </Button>

                  <Dialog
                    open={appealDialogOpen}
                    onOpenChange={setAppealDialogOpen}
                  >
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full flex items-center space-x-2"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>发起申诉</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle className="flex items-center space-x-2">
                          <AlertCircle className="h-5 w-5 text-orange-500" />
                          <span>发起申诉</span>
                        </DialogTitle>
                        <DialogDescription>
                          如果您对工资单有疑问，请填写以下信息发起申诉。
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="appeal-title">申诉标题</Label>
                          <Input
                            id="appeal-title"
                            placeholder="例如：工资计算有误"
                            value={appealTitle}
                            onChange={(e) => setAppealTitle(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="appeal-message">申诉内容</Label>
                          <Textarea
                            id="appeal-message"
                            placeholder="请详细描述您的问题..."
                            value={appealMessage}
                            onChange={(e) => setAppealMessage(e.target.value)}
                            rows={4}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="submit"
                          onClick={handleSubmitAppeal}
                          disabled={
                            !appealTitle.trim() ||
                            !appealMessage.trim() ||
                            isSubmittingAppeal
                          }
                        >
                          {isSubmittingAppeal ? "提交中..." : "提交申诉"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </>
              )}

              {payslip.status === "CONFIRMED" && (
                <div className="text-center py-4">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                  <p className="text-green-600 font-medium">您已确认此工资单</p>
                </div>
              )}

              {confirmMutation.error && (
                <div className="p-3 rounded-md bg-red-50 text-red-600 text-sm">
                  操作失败：{confirmMutation.error instanceof Error ? confirmMutation.error.message : "未知错误"}
                </div>
              )}

              {appealMutation.error && (
                <div className="p-3 rounded-md bg-red-50 text-red-600 text-sm">
                  申诉失败：{appealMutation.error instanceof Error ? appealMutation.error.message : "未知错误"}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">员工信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">员工编号</span>
                <span className="font-medium">{payslip.employeeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">员工姓名</span>
                <span className="font-medium">{payslip.employeeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">薪资批次</span>
                <span className="font-medium">{payslip.batchName}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function PayslipDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { data: payslip, isLoading, error } = useQuery({
    queryKey: ["payslip", params.id],
    queryFn: () => apiClient.getPayslip(params.id),
  });

  if (isLoading) {
    return (
      <PageLayout>
        <div className="space-y-6">
          <div className="h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card className="animate-pulse">
                <CardHeader>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4 mt-2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-gray-100 rounded"></div>
                </CardContent>
              </Card>
            </div>
            <div>
              <Card className="animate-pulse">
                <CardContent className="h-48"></CardContent>
              </Card>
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
            <h3 className="text-lg font-medium text-gray-900 mb-2">无法访问工资单</h3>
            <p className="text-gray-500 mb-4">
              {error instanceof Error ? error.message : "您没有权限访问此工资单"}
            </p>
            <div className="text-sm text-gray-400">
              错误码：{error instanceof Error && error.message.includes("403") ? "403 Forbidden" : "Unknown"}
            </div>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  if (!payslip) {
    return (
      <PageLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">工资单不存在</h3>
            <p className="text-gray-500">您访问的工资单不存在或已被删除</p>
          </CardContent>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <PayslipDetail payslip={payslip} />
    </PageLayout>
  );
}