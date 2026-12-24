import { Info } from 'lucide-react';

export function PracticeNotice() {
  return (
    <p className="flex items-start gap-2 text-sm text-secondary-foreground">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      Chế độ luyện tập tự do: kết quả hiển thị ngay nhưng không ghi vào bảng điểm chính thức.
    </p>
  );
}
