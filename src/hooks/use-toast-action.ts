"use client";

import { toast } from "sonner";

export function useToastAction() {
  const execute = async <T extends { success: boolean; message?: string }>(
    action: () => Promise<T>,
    loadingMsg?: string,
  ): Promise<T> => {
    const id = loadingMsg ? toast.loading(loadingMsg) : undefined;
    try {
      const result = await action();
      if (result.success) {
        if (id) {
          toast.success(result.message || "操作成功", { id });
        } else {
          toast.success(result.message || "操作成功");
        }
      } else {
        if (id) {
          toast.error(result.message || "操作失败", { id });
        } else {
          toast.error(result.message || "操作失败");
        }
      }
      return result;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "操作异常";
      if (id) {
        toast.error(msg, { id });
      } else {
        toast.error(msg);
      }
      throw e;
    }
  };

  return execute;
}
