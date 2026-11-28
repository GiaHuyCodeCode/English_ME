'use client';

import React, { useState, useEffect } from 'react';
import { GhostPaceConfig, getGhostPaceConfig, saveGhostPaceConfig, randomizeGhostSeed } from '@/lib/local-store';
import { Bot, Gauge, Shuffle, RotateCcw, Check, X, Zap, Clock, Sparkles, HelpCircle } from 'lucide-react';

interface GhostPaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

export function GhostPaceModal({ isOpen, onClose, onUpdated }: GhostPaceModalProps) {
  const [minSecInput, setMinSecInput] = useState<string>('8');
  const [maxSecInput, setMaxSecInput] = useState<string>('15');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [randomizedSuccess, setRandomizedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const cfg = getGhostPaceConfig();
      setMinSecInput(String(cfg.minSecPerWord));
      setMaxSecInput(String(cfg.maxSecPerWord));
      setSavedSuccess(false);
      setRandomizedSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const parsedMin = Math.max(5, parseInt(minSecInput, 10) || 5);
  const parsedMax = Math.max(parsedMin + 1, parseInt(maxSecInput, 10) || (parsedMin + 5));

  const handlePreset = (min: number, max: number) => {
    setMinSecInput(String(min));
    setMaxSecInput(String(max));
  };

  const handleSave = () => {
    let min = parseInt(minSecInput, 10);
    let max = parseInt(maxSecInput, 10);

    if (isNaN(min) || min < 5) min = 5;
    if (isNaN(max) || max <= min) max = min + 5;

    setMinSecInput(String(min));
    setMaxSecInput(String(max));

    saveGhostPaceConfig({
      minSecPerWord: min,
      maxSecPerWord: max,
    });

    setSavedSuccess(true);
    if (onUpdated) onUpdated();
    
    // Tự động đóng modal và trở về màn hình chính sau 400ms
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 400);
  };

  const handleRandomizeSeed = () => {
    randomizeGhostSeed();
    setRandomizedSuccess(true);
    if (onUpdated) onUpdated();
    setTimeout(() => {
      setRandomizedSuccess(false);
      onClose();
    }, 500);
  };

  const handleResetDefault = () => {
    setMinSecInput('8');
    setMaxSecInput('15');
    saveGhostPaceConfig({ minSecPerWord: 8, maxSecPerWord: 15 });
    setSavedSuccess(true);
    if (onUpdated) onUpdated();
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 400);
  };

  // Tính ước tính cho bài tập 10 câu
  const sampleWords = 10;
  const minTotalSec = sampleWords * parsedMin;
  const maxTotalSec = sampleWords * parsedMax;

  const formatMinSec = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs > 0 ? `${secs}s` : ''}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-violet-500/30 bg-slate-900/90 p-6 sm:p-8 shadow-2xl shadow-violet-950/50 backdrop-blur-xl">
        
        {/* Decorative background glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/10 border border-violet-500/30 text-violet-400 shadow-lg shadow-violet-500/10">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-heading text-foreground flex items-center gap-2">
                Cấu Hình Thời Gian Ghost
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-semibold border border-violet-500/30">
                  GhostRace
                </span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Tùy chỉnh khoảng thời gian hoàn thành 1 từ của các đối thủ mô phỏng. Mỗi học viên được phân bổ 1 tốc độ độc lập rải đều.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-white/10 hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Feedback alerts */}
        {savedSuccess && (
          <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
            <Check className="h-4 w-4 shrink-0" />
            Đã lưu cấu hình Ghost thành công! Đang trở về màn hình chính...
          </div>
        )}

        {randomizedSuccess && (
          <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
            <Sparkles className="h-4 w-4 shrink-0 animate-spin" />
            Đã xáo trộn mới seed Ghost! Đang trở về màn hình chính...
          </div>
        )}

        {/* Body content */}
        <div className="mt-6 space-y-6">
          
          {/* Quick Presets */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2 flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-400" /> Choose Preset Speed (Tốc Độ Mẫu)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: '⚡ Siêu Tốc', min: 5, max: 8, desc: '5s - 8s/từ' },
                { label: '🎲 Mặc Định', min: 8, max: 15, desc: '8s - 15s/từ' },
                { label: '⚖️ Vừa Phải', min: 15, max: 30, desc: '15s - 30s/từ' },
                { label: '🐢 Thư Thả', min: 30, max: 60, desc: '30s - 60s/từ' },
              ].map((p, i) => {
                const isActive = parsedMin === p.min && parsedMax === p.max;
                return (
                  <button
                    key={i}
                    onClick={() => handlePreset(p.min, p.max)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all ${
                      isActive
                        ? 'bg-violet-500/20 border-violet-500 text-violet-200 shadow-md shadow-violet-500/10'
                        : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10 hover:text-foreground hover:border-white/20'
                    }`}
                  >
                    <span className="text-xs font-bold">{p.label}</span>
                    <span className="text-[10px] opacity-75 mt-0.5">{p.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Range Inputs */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Gauge className="h-4 w-4 text-violet-400" />
                Thiết Lập Khoảng Thời Gian Chi Tiết (Giây / Từ)
              </label>
              <button
                onClick={handleResetDefault}
                className="text-[11px] font-semibold text-muted-foreground hover:text-violet-300 flex items-center gap-1 transition-colors"
                title="Khôi phục mặc định 8s - 15s"
              >
                <RotateCcw className="h-3 w-3" /> Mặc định
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground block">
                  Thời Gian Tối Thiểu (Min Sec)
                </span>
                <div className="relative">
                  <input
                    type="number"
                    min={5}
                    max={parsedMax - 1}
                    value={minSecInput}
                    onChange={(e) => setMinSecInput(e.target.value)}
                    onBlur={() => {
                      let val = parseInt(minSecInput, 10);
                      if (isNaN(val) || val < 5) setMinSecInput('5');
                    }}
                    className="w-full rounded-xl bg-slate-950/80 border border-white/15 px-3 py-2.5 text-sm font-bold text-foreground focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-muted-foreground font-semibold">giây/từ</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground block">
                  Thời Gian Tối Đa (Max Sec)
                </span>
                <div className="relative">
                  <input
                    type="number"
                    min={parsedMin + 1}
                    max={600}
                    value={maxSecInput}
                    onChange={(e) => setMaxSecInput(e.target.value)}
                    onBlur={() => {
                      let val = parseInt(maxSecInput, 10);
                      if (isNaN(val) || val <= parsedMin) setMaxSecInput(String(parsedMin + 5));
                    }}
                    className="w-full rounded-xl bg-slate-950/80 border border-white/15 px-3 py-2.5 text-sm font-bold text-foreground focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-muted-foreground font-semibold">giây/từ</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-950/40 via-purple-950/30 to-slate-900/50 border border-violet-500/20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-violet-400 shrink-0" />
              <div>
                <span className="text-xs font-semibold text-foreground block">
                  Ước Tính Tổng Thời Gian (Bài mẫu {sampleWords} từ)
                </span>
                <span className="text-xs text-muted-foreground">
                  Mỗi Ghost sẽ chạy trong khoảng thời gian này
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-extrabold text-amber-300 block">
                {formatMinSec(minTotalSec)} - {formatMinSec(maxTotalSec)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-5">
          <button
            onClick={handleRandomizeSeed}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 transition-all text-xs font-bold border border-purple-500/30 shadow-lg shadow-purple-500/5"
            title="Tạo seed ngẫu nhiên mới để xáo trộn lại thời gian của các Ghost"
          >
            <Shuffle className="h-4 w-4" />
            Set Random Seed Ngay
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground text-xs font-semibold transition-colors"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-violet-600/30 transition-all"
            >
              <Check className="h-4 w-4" />
              Lưu Cấu Hình
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
