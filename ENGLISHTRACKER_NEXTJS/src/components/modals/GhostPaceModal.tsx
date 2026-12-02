'use client';

import React, { useState, useEffect } from 'react';
import { getGhostPaceConfig, saveGhostPaceConfig, randomizeGhostSeed } from '@/lib/local-store';
import { Gauge, Shuffle, RotateCcw, Check, Clock } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface GhostPaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

const PRESETS = [
  { label: 'Nhanh', min: 5, max: 8, desc: '5–8 giây/từ' },
  { label: 'Mặc định', min: 8, max: 15, desc: '8–15 giây/từ' },
  { label: 'Vừa phải', min: 15, max: 30, desc: '15–30 giây/từ' },
  { label: 'Chậm', min: 30, max: 60, desc: '30–60 giây/từ' },
];

export function GhostPaceModal({ isOpen, onClose, onUpdated }: GhostPaceModalProps) {
  const [minSecInput, setMinSecInput] = useState<string>('8');
  const [maxSecInput, setMaxSecInput] = useState<string>('15');
  const [statusMessage, setStatusMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      const cfg = getGhostPaceConfig();
      setMinSecInput(String(cfg.minSecPerWord));
      setMaxSecInput(String(cfg.maxSecPerWord));
      setStatusMessage('');
    }
  }, [isOpen]);

  const parsedMin = Math.max(5, parseInt(minSecInput, 10) || 5);
  const parsedMax = Math.max(parsedMin + 1, parseInt(maxSecInput, 10) || parsedMin + 5);

  const handleSave = () => {
    let min = parseInt(minSecInput, 10);
    let max = parseInt(maxSecInput, 10);
    if (isNaN(min) || min < 5) min = 5;
    if (isNaN(max) || max <= min) max = min + 5;

    setMinSecInput(String(min));
    setMaxSecInput(String(max));
    saveGhostPaceConfig({ minSecPerWord: min, maxSecPerWord: max });
    setStatusMessage('Đã lưu cấu hình tốc độ.');
    onUpdated?.();
    setTimeout(() => onClose(), 350);
  };

  const handleRandomizeSeed = () => {
    randomizeGhostSeed();
    setStatusMessage('Đã tạo seed ngẫu nhiên mới.');
    onUpdated?.();
    setTimeout(() => onClose(), 400);
  };

  const handleResetDefault = () => {
    setMinSecInput('8');
    setMaxSecInput('15');
    saveGhostPaceConfig({ minSecPerWord: 8, maxSecPerWord: 15 });
    setStatusMessage('Đã khôi phục mặc định 8–15 giây/từ.');
    onUpdated?.();
    setTimeout(() => onClose(), 350);
  };

  const formatMinSec = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs > 0 ? `${secs}s` : ''}`;
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Cấu hình tốc độ đối thủ"
      description="Thiết lập khoảng thời gian hoàn thành mỗi từ cho đối thủ trong Cổng đấu."
      maxWidthClass="max-w-lg"
      footer={
        <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <Button variant="outline" size="sm" onClick={handleRandomizeSeed}>
            <Shuffle className="h-3.5 w-3.5" />
            Xáo trộn seed
          </Button>
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Hủy
            </Button>
            <Button size="sm" onClick={handleSave}>
              <Check className="h-3.5 w-3.5" />
              Lưu cấu hình
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {statusMessage && (
          <div className="px-3 py-2 rounded-md bg-success/12 border border-success/30 text-success text-xs font-medium flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        <div className="space-y-2">
          <p className="text-xs font-medium text-secondary-foreground">Mức tốc độ mẫu</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRESETS.map((p) => {
              const isActive = parsedMin === p.min && parsedMax === p.max;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setMinSecInput(String(p.min));
                    setMaxSecInput(String(p.max));
                  }}
                  className={cn(
                    'flex flex-col items-center justify-center p-2.5 rounded-md border text-center transition-colors cursor-pointer min-h-[56px]',
                    isActive
                      ? 'bg-primary/12 border-primary text-primary'
                      : 'bg-surface-elevated border-border text-secondary-foreground hover:border-border-strong hover:text-foreground'
                  )}
                >
                  <span className="text-xs font-semibold">{p.label}</span>
                  <span className="text-xs font-mono text-muted-foreground mt-0.5 tabular-nums">{p.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 rounded-md bg-rail border border-border space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground inline-flex items-center gap-1.5">
              <Gauge className="h-4 w-4 text-primary" />
              Khoảng chi tiết (giây/từ)
            </span>
            <button
              type="button"
              onClick={handleResetDefault}
              className="text-xs font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Mặc định
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Tối thiểu (giây)" htmlFor="ghost-min-sec">
              <Input
                id="ghost-min-sec"
                type="number"
                min={5}
                max={parsedMax - 1}
                value={minSecInput}
                onChange={(e) => setMinSecInput(e.target.value)}
                onBlur={() => {
                  const val = parseInt(minSecInput, 10);
                  if (isNaN(val) || val < 5) setMinSecInput('5');
                }}
                className="font-mono tabular-nums"
              />
            </Field>
            <Field label="Tối đa (giây)" htmlFor="ghost-max-sec">
              <Input
                id="ghost-max-sec"
                type="number"
                min={parsedMin + 1}
                max={600}
                value={maxSecInput}
                onChange={(e) => setMaxSecInput(e.target.value)}
                onBlur={() => {
                  const val = parseInt(maxSecInput, 10);
                  if (isNaN(val) || val <= parsedMin) setMaxSecInput(String(parsedMin + 5));
                }}
                className="font-mono tabular-nums"
              />
            </Field>
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-surface-elevated border border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-primary shrink-0" />
            <span className="text-xs text-secondary-foreground">Ước tính bài 10 từ</span>
          </div>
          <span className="text-sm font-mono font-semibold text-foreground tabular-nums">
            {formatMinSec(parsedMin * 10)} – {formatMinSec(parsedMax * 10)}
          </span>
        </div>
      </div>
    </Dialog>
  );
}
