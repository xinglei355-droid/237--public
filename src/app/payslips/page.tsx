"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PageLayout } from "@/components/layout/page-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiClient, Payslip } from "@/lib/api";
import { FileText, Calendar, DollarSign, Eye, CheckCircle } from "lucide-react";

function getStatusBadge(status: string) {
  switch (status) {
    case "RELEASED":
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          已发布
        </span>
      );
    case "CONFIRMED":
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="h-3 w-3 mr-1" />
          已确认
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

function PayslipCard({ payslip }: { payslip: Payslip }) {
  const router = useRouter();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span>{payslip.batchName}</span>
            </CardTitle>
            <div className="flex items-center space-x-2 mt-1">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-500">{payslip.period}</span>
            </div>
          </div>
          {getStatusBadge(payslip.status)}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <div className="flex items-center space-x-1">
              <DollarSign className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-500">实发金额：</span>
              <span className="text-xl font-bold text-green-600">
                ¥{Number(payslip.netAmount).toLocaleString()}
              </span>
            </div>
            <div className="text-xs text-gray-400">
              银行卡尾号：{payslip.bankAccountLastFour}
            </div>
          </div>
          <Button
            onClick={() => router.push(`/payslips/${payslip.id}`)}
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

export default function PayslipsPage() {
  const { data: payslips, isLoading, error } = useQuery({
    queryKey: ["payslips"],
    queryFn: () => apiClient.getMyPayslips(),
  });

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">我的工资单</h1>
            <p className="text-gray-500 mt-1">查看您的历史工资单记录</p>
          </div>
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
                  <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-red-600">加载工资单失败：{error instanceof Error ? error.message : "未知错误"}</p>
            </CardContent>
          </Card>
        ) : payslips && payslips.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {payslips.map((payslip) => (
              <PayslipCard key={payslip.id} payslip={payslip} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无工资单</h3>
              <p className="text-gray-500">您目前还没有任何工资单记录</p>
            </CardContent>
          </Card>
        )}
      </div>
    </PageLayout>
  );
}