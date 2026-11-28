package com.englishtracker.common;

public final class FuzzyMatchUtils {
    private FuzzyMatchUtils() {}

    public static int levenshtein(String a, String b) {
        int m = a.length();
        int n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;

        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(
                        Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                        dp[i - 1][j - 1] + cost
                );
            }
        }
        return dp[m][n];
    }

    public static boolean isFuzzyMatch(String student, String correct) {
        return isFuzzyMatch(student, correct, 0.8);
    }

    public static boolean isFuzzyMatch(String student, String correct, double threshold) {
        if (student == null || correct == null) return false;
        String a = student.trim().toLowerCase();
        String b = correct.trim().toLowerCase();
        if (a.isEmpty() || b.isEmpty()) return false;
        if (a.equals(b)) return true;
        int maxLen = Math.max(a.length(), b.length());
        return maxLen == 0 || (1.0 - ((double) levenshtein(a, b) / maxLen)) >= threshold;
    }
}
