'use client';

import { TrendingUp, TrendingDown, Minus, Clock, Target } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
  CartesianGrid,
} from 'recharts';
import { toLocalDateString } from '@/lib/utils';
import { BAR_CURSOR, CHART_TOOLTIP } from '@/lib/chart-tooltip';
import { useTeacherData } from '@/components/teacher/useTeacherData';
import { TeacherHeader } from '@/components/teacher/TeacherShell';
import TeacherLockScreen from '@/components/TeacherLockScreen';
import { ClassMistakes } from '@/components/teacher/ClassMistakes';
import { ClassListeningErrors } from '@/components/teacher/ClassListeningErrors';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function TeacherAnalyticsPage() {
  const {
    isUnlocked,
    setIsUnlocked,
    assignments,
    submissions,
    trackings,
    selectedDate,
    setSelectedDate,
    isSyncing,
    setIsSyncing,
    isRefreshing,
    refreshData,
  } = useTeacherData();

  if (!isUnlocked) {
    return <TeacherLockScreen onUnlock={() => setIsUnlocked(true)} />;
  }

  const [_edy, _edm, _edd] = selectedDate.split('-').map(Number);
  const endOfDay = new Date(_edy, _edm - 1, _edd, 23, 59, 59, 999).toISOString();
  const filteredSubmissions = submissions.filter(
    (s) => s.id && s.submittedAt <= endOfDay && Number(s.durationMs) > 0
  );
  const filteredTrackings = trackings.filter((t) => t.submittedAt <= endOfDay);

  const timeDist = { 'Sáng (6–12h)': 0, 'Chiều (12–18h)': 0, 'Tối (18–24h)': 0, 'Đêm (0–6h)': 0 };
  [...filteredSubmissions, ...filteredTrackings].forEach((act) => {
    const hour = new Date(act.submittedAt).getHours();
    if (hour >= 6 && hour < 12) timeDist['Sáng (6–12h)']++;
    else if (hour >= 12 && hour < 18) timeDist['Chiều (12–18h)']++;
    else if (hour >= 18) timeDist['Tối (18–24h)']++;
    else timeDist['Đêm (0–6h)']++;
  });
  const timeDistributionData = Object.entries(timeDist).map(([time, count]) => ({ time, count }));

  const monday = (() => {
    const [year, month, day] = selectedDate.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    const dayOfWeek = d.getDay();
    const diff = d.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  })();

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  });

  const assignmentMap = new Map(assignments.map((a) => [a.id, a]));
  const classTrendData = last7Days.map((date) => {
    const dSubs = submissions.filter(
      (s) => s.id && toLocalDateString(s.submittedAt) === date && Number(s.durationMs) > 0
    );
    const dTrks = trackings.filter((t) => toLocalDateString(t.submittedAt) === date);

    const scores = {
      Vocab: [] as number[],
      Grammar: [] as number[],
      Reading: [] as number[],
      Listening: [] as number[],
      Writing: [] as number[],
      Speaking: [] as number[],
    };
    const allScores: number[] = [];

    dSubs.forEach((s) => {
      const skill = assignmentMap.get(s.assignmentId)?.skill || 'Vocab';
      if (skill === 'Vocab' || skill === 'Repetition') scores.Vocab.push(s.score);
      else if (skill === 'Grammar') scores.Grammar.push(s.score);
      else if (skill === 'Reading') scores.Reading.push(s.score);
      else if (skill === 'Listening') scores.Listening.push(s.score);
      else if (skill === 'Writing') scores.Writing.push(s.score);
      else if (skill === 'Speaking') scores.Speaking.push(s.score);
      allScores.push(s.score);
    });

    dTrks.forEach((t) => {
      if (t.category === 'Vocabulary') scores.Vocab.push(t.score);
      else if (t.category === 'Grammar') scores.Grammar.push(t.score);
      else if (t.category === 'Reading') scores.Reading.push(t.score);
      else if (t.category === 'Dictation' || t.category === 'Listening') scores.Listening.push(t.score);
      allScores.push(t.score);
    });

    const average = (arr: number[]) =>
      arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;
    const [year, month, day] = date.split('-').map(Number);
    const dObj = new Date(year, month - 1, day);
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return {
      date: `${dayNames[dObj.getDay()]} (${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')})`,
      Vocab: average(scores.Vocab),
      Grammar: average(scores.Grammar),
      Reading: average(scores.Reading),
      Listening: average(scores.Listening),
      Writing: average(scores.Writing),
      Speaking: average(scores.Speaking),
      Score: average(allScores),
    };
  });

  const getOverallSkillAverage = (skill: string) => {
    const scores: number[] = [];
    submissions
      .filter((s) => s.id && Number(s.durationMs) > 0)
      .forEach((s) => {
        const aSkill = assignmentMap.get(s.assignmentId)?.skill || 'Vocab';
        if (
          aSkill.toLowerCase() === skill.toLowerCase() ||
          (skill.toLowerCase() === 'vocab' && aSkill.toLowerCase() === 'repetition')
        ) {
          scores.push(s.score);
        }
      });
    trackings.forEach((t) => {
      let tSkill: string = t.category;
      if (tSkill === 'Vocabulary') tSkill = 'Vocab';
      else if (tSkill === 'Dictation') tSkill = 'Listening';
      if (tSkill.toLowerCase() === skill.toLowerCase()) scores.push(t.score);
    });
    return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  };

  const insights: { type: 'up' | 'down' | 'flat'; text: string }[] = [];
  if (classTrendData.length >= 2) {
    const skills = ['Vocab', 'Grammar', 'Reading', 'Listening', 'Writing', 'Speaking'] as const;
    const skillNames: Record<string, string> = {
      Vocab: 'Từ vựng',
      Grammar: 'Ngữ pháp',
      Reading: 'Đọc hiểu',
      Listening: 'Nghe chép',
      Writing: 'Viết',
      Speaking: 'Nói',
    };
    skills.forEach((skill) => {
      let start: number | null = null;
      let end: number | null = null;
      for (let i = 0; i < classTrendData.length; i++) {
        if (classTrendData[i][skill] !== null) {
          start = classTrendData[i][skill];
          break;
        }
      }
      for (let i = classTrendData.length - 1; i >= 0; i--) {
        if (classTrendData[i][skill] !== null) {
          end = classTrendData[i][skill];
          break;
        }
      }
      if (start !== null && end !== null && start !== end) {
        const diff = end - start;
        if (diff <= -15) {
          insights.push({
            type: 'down',
            text: `Kỹ năng ${skillNames[skill]} giảm ${Math.abs(diff)} điểm so với đầu tuần. Nên giao thêm bài luyện tập bổ trợ.`,
          });
        } else if (diff >= 15) {
          insights.push({
            type: 'up',
            text: `Kỹ năng ${skillNames[skill]} tăng +${diff} điểm so với đầu tuần.`,
          });
        }
      }
    });
  }
  if (insights.length === 0) {
    insights.push({ type: 'flat', text: 'Phong độ của lớp đang ổn định ở các kỹ năng trong tuần này.' });
  }

  const barColors = ['#5AB9FC', '#FBBF24', '#34D399', '#7A8599'];

  return (
    <div className="space-y-6">
      <TeacherHeader
        title="Phân tích điểm số & kỹ năng"
        description="Xu hướng điểm theo kỹ năng, khung giờ học và năng lực trung bình toàn lớp."
        isSyncing={isSyncing}
        isRefreshing={isRefreshing}
        setIsSyncing={setIsSyncing}
        refreshData={refreshData}
        onLock={() => setIsUnlocked(false)}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <CardTitle>Nhận định trong tuần</CardTitle>
          </div>
        </CardHeader>
        <div className="space-y-2">
          {insights.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-md bg-rail border border-border text-sm text-secondary-foreground"
            >
              {item.type === 'up' ? (
                <TrendingUp className="h-4 w-4 text-success shrink-0 mt-0.5" />
              ) : item.type === 'down' ? (
                <TrendingDown className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              ) : (
                <Minus className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              )}
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Xu hướng điểm theo kỹ năng</CardTitle>
              <CardDescription>Trung bình điểm trong 7 ngày của tuần được chọn.</CardDescription>
            </div>
          </CardHeader>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={classTrendData} margin={{ top: 10, right: 16, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232B3B" vertical={false} />
                <XAxis dataKey="date" stroke="#7A8599" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#7A8599" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  {...CHART_TOOLTIP}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="Score" name="Điểm TB" stroke="#5AB9FC" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
                <Line type="monotone" dataKey="Vocab" name="Từ vựng" stroke="#A6B0C2" strokeWidth={2} dot={{ r: 2 }} connectNulls />
                <Line type="monotone" dataKey="Grammar" name="Ngữ pháp" stroke="#34D399" strokeWidth={2} dot={{ r: 2 }} connectNulls />
                <Line type="monotone" dataKey="Reading" name="Đọc hiểu" stroke="#FBBF24" strokeWidth={2} dot={{ r: 2 }} connectNulls />
                <Line type="monotone" dataKey="Listening" name="Nghe chép" stroke="#38BDF8" strokeWidth={2} dot={{ r: 2 }} connectNulls />
                <Line type="monotone" dataKey="Writing" name="Viết" stroke="#F87171" strokeWidth={2} dot={{ r: 2 }} connectNulls />
                <Line type="monotone" dataKey="Speaking" name="Nói" stroke="#A78BFA" strokeWidth={2} dot={{ r: 2 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Khung giờ nộp bài</CardTitle>
              <CardDescription>Phân bổ số lượt hoàn thành bài trong ngày.</CardDescription>
            </div>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeDistributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232B3B" vertical={false} />
                <XAxis dataKey="time" stroke="#7A8599" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => v.split(' ')[0]} />
                <YAxis stroke="#7A8599" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  {...CHART_TOOLTIP}
                  itemStyle={{ color: '#F0F2F7' }}
                  cursor={BAR_CURSOR}
                />
                <Bar dataKey="count" name="Số lượt nộp" radius={[4, 4, 0, 0]} maxBarSize={48}>
                  {timeDistributionData.map((_, idx) => (
                    <Cell key={idx} fill={barColors[idx % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Năng lực trung bình 6 kỹ năng</CardTitle>
              <CardDescription>Tổng hợp toàn bộ lịch sử làm bài của lớp.</CardDescription>
            </div>
          </CardHeader>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="65%"
                data={[
                  { subject: 'Từ vựng', A: getOverallSkillAverage('Vocab'), fullMark: 100 },
                  { subject: 'Ngữ pháp', A: getOverallSkillAverage('Grammar'), fullMark: 100 },
                  { subject: 'Đọc hiểu', A: getOverallSkillAverage('Reading'), fullMark: 100 },
                  { subject: 'Nghe chép', A: getOverallSkillAverage('Listening'), fullMark: 100 },
                  { subject: 'Viết', A: getOverallSkillAverage('Writing'), fullMark: 100 },
                  { subject: 'Nói', A: getOverallSkillAverage('Speaking'), fullMark: 100 },
                ]}
              >
                <PolarGrid stroke="#232B3B" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#A6B0C2', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Điểm TB" dataKey="A" stroke="#5AB9FC" fill="#5AB9FC" fillOpacity={0.25} />
                <Tooltip
                  {...CHART_TOOLTIP}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <ClassMistakes assignments={assignments} submissions={submissions} />
      <ClassListeningErrors assignments={assignments} submissions={submissions} />
    </div>
  );
}
