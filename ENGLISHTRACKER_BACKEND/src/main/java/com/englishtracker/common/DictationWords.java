package com.englishtracker.common;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Turns different ways of writing the same thing into the same words (I'm = I am, 15 = fifteen,
 * £15 = 15 pounds, centre = center). A port of the word rules in `src/lib/dictation-scoring.ts`.
 */
public final class DictationWords {
    private static final Map<String, Integer> UNITS = numbered(0, "zero one two three four five six seven eight nine ten eleven twelve thirteen "
            + "fourteen fifteen sixteen seventeen eighteen nineteen", Map.of("nought", 0));
    private static final Map<String, Integer> TENS = Map.of("twenty", 20, "thirty", 30, "forty", 40, "fifty", 50, "sixty", 60,
            "seventy", 70, "eighty", 80, "ninety", 90);
    private static final Map<String, Integer> SCALES = Map.of("hundred", 100, "thousand", 1000, "million", 1000000);
    private static final Map<String, Integer> ORDINALS = numbered(1, "first second third fourth fifth sixth seventh eighth ninth tenth eleventh "
            + "twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth", Map.of("thirtieth", 30));
    private static final Map<String, List<String>> IRREGULAR = Map.of(
            "can't", List.of("can", "not"), "cannot", List.of("can", "not"), "won't", List.of("will", "not"),
            "shan't", List.of("shall", "not"), "let's", List.of("let", "us"), "ok", List.of("okay"));
    /** Forms typed without the apostrophe that cannot be mistaken for another word. */
    private static final Map<String, String> NO_APOSTROPHE = pairs("im i'm ive i've youre you're youve you've theyre they're theyve they've "
            + "weve we've dont don't doesnt doesn't didnt didn't isnt isn't arent aren't wasnt wasn't werent weren't cant can't "
            + "couldnt couldn't wouldnt wouldn't shouldnt shouldn't hasnt hasn't havent haven't hadnt hadn't mustnt mustn't "
            + "thats that's whats what's theres there's");
    private static final Set<String> S_IS_VERB = Set.of("it", "he", "she", "that", "there", "what", "where", "who", "how", "here", "when");
    private static final Map<String, String> CURRENCY = Map.of("pounds", "pound", "dollars", "dollar", "euros", "euro");

    private record Spelling(Pattern from, String to) {}

    /** British spelling to American, by stem so that endings (-s, -ed, -ing) come along. */
    private static final List<Spelling> SPELLING = List.of(
            spelling("^(un)?(col|fav|flav|hon|lab|neighb|behavi|harb|hum|rum|vap|end?eav)our", "$1$2or"),
            spelling("^(centi|kilo|milli)?metre", "$1meter"),
            spelling("^(cent|theat|lit|fib)re", "$1er"),
            spelling("^((?:re|dis)?organ|real|recogn|apolog|special|memor|summar|emphas|critic|minim|maxim|util|general|final|modern|symbol|civil|author|popular|priorit)is(e|ed|es|er|ers|ing|ation|ations)$", "$1iz$2"),
            spelling("^(anal|paral)ys(e|ed|es|ing)$", "$1yz$2"),
            spelling("^(travel|cancel|model|label|signal|jewel|marvel|fuel)l(ed|ing|er|ers|ery)$", "$1$2"),
            spelling("^grey", "gray"),
            spelling("^programme(s?)$", "program$1"),
            spelling("^(catal|dial|anal)ogue", "$1og"),
            spelling("^(def|off)ence", "$1ense"),
            spelling("^licence", "license"),
            spelling("^practis", "practic"),
            spelling("^tyre", "tire"),
            spelling("^aeroplane", "airplane"),
            spelling("^pyjama", "pajama"),
            spelling("^enrol(s|ment)?$", "enroll$1"),
            spelling("^fulfil(s|ment)?$", "fulfill$1"));

    private static final Pattern MONEY = Pattern.compile("^[^\\p{L}\\p{N}£$€]*([£$€])(\\d+)(?:\\.(\\d{1,2}))?");
    private static final Pattern CONTRACTION = Pattern.compile("^(.+)'(m|re|ve|ll|d)$");

    private DictationWords() {}

    /** The canonical words of a sentence. With `lenient`, a missing apostrophe ("dont") is forgiven, as in dictation. */
    public static List<String> words(String text, boolean lenient) {
        List<String> flat = new ArrayList<>();
        String plain = Normalizer.normalize(text == null ? "" : text, Normalizer.Form.NFC);
        if (Cjk.has(plain)) plain = Cjk.space(plain).replaceAll("\\p{Z}", " ");
        for (String raw : plain.split("[\\s\\u00a0]+")) flat.addAll(pieces(raw, lenient));

        List<String> out = new ArrayList<>();
        for (int i = 0; i < flat.size(); ) {
            if (flat.get(i).equals("per") && "cent".equals(at(flat, i + 1))) {
                out.add("percent");
                i += 2;
                continue;
            }
            Read num = readNumber(flat, i);
            if (num == null) { out.add(flat.get(i++)); continue; }
            int last = num.next() - 1;
            String key = num.key();
            String unit = at(flat, num.next());
            // Money: "fifteen pounds fifty" and "15.50 pounds" both become 1550 pound.
            if (unit != null && (CURRENCY.containsKey(unit) || CURRENCY.containsValue(unit)) && !key.endsWith("th")) {
                Read cents = CURRENCY.containsKey(unit) ? readNumber(flat, num.next() + 1) : null;
                if (cents != null && cents.key().matches("[1-9]\\d")) { key += cents.key(); last = cents.next() - 1; }
                else last = num.next();
                out.add(key);
                out.add(CURRENCY.getOrDefault(unit, unit));
            } else {
                out.add(key);
            }
            i = last + 1;
        }
        return out;
    }

    /** Equal canonical words; an unresolved `'s` is "is" or "has", an unresolved `'d` is "would" or "had". */
    public static boolean same(String a, String b) {
        return a.equals(b) || pair(a, b) || pair(b, a);
    }

    /** Every word right, as `alignDictation(target, typed).perfect` in the web app. */
    public static boolean perfect(String target, String typed) {
        List<String> a = words(target, true);
        List<String> b = words(typed, true);
        if (a.isEmpty() || a.size() != b.size()) return false;
        for (int i = 0; i < a.size(); i++) if (!same(a.get(i), b.get(i))) return false;
        return true;
    }

    private static boolean pair(String x, String y) {
        return (x.equals("'s") && (y.equals("is") || y.equals("has"))) || (x.equals("'d") && (y.equals("would") || y.equals("had")));
    }

    /** Splits one written word into lower-case pieces: money, clock times, contractions and hyphens. */
    private static List<String> pieces(String raw, boolean lenient) {
        String w = Cjk.foldWidth(raw).toLowerCase(Locale.ROOT).replaceAll("[’‘`´]", "'").replaceAll("^'+|'+$", "");
        w = w.replaceAll("(\\d),(?=\\d{3}(?!\\d))", "$1");
        Matcher money = MONEY.matcher(w);
        if (money.find()) {
            String unit = money.group(1).equals("£") ? "pound" : money.group(1).equals("$") ? "dollar" : "euro";
            String cents = money.group(3) == null ? "" : (money.group(3) + "0").substring(0, 2);
            return List.of(money.group(2) + (cents.matches("0*") ? "" : cents), unit);
        }
        w = w.replaceAll("^[^\\p{L}\\p{N}]+|[^\\p{L}\\p{N}%]+$", "");
        if (w.matches("(?:[a-z]\\.)+[a-z]")) return List.of(w.replace(".", "")); // a.m, U.K
        w = w.replaceAll("(\\d)[:.](\\d\\d)(?!\\d)", "$1$2").replaceAll("(\\d)\\.(\\d)", "$1 point $2").replace("%", " percent ");
        w = w.replaceAll("(\\d)(?!st\\b|nd\\b|rd\\b|th\\b)([a-z])", "$1 $2");

        List<String> out = new ArrayList<>();
        for (String part : Cjk.space(w).split("[^\\p{L}\\p{N}']+")) {
            String p = part.replaceAll("^'+|'+$", "");
            if (p.isEmpty()) continue;
            String word = lenient ? NO_APOSTROPHE.getOrDefault(p, p) : p;
            Matcher m = CONTRACTION.matcher(word);
            if (IRREGULAR.containsKey(word)) out.addAll(IRREGULAR.get(word));
            else if (word.endsWith("n't")) out.addAll(List.of(word.substring(0, word.length() - 3), "not"));
            else if (m.matches()) out.addAll(List.of(m.group(1), switch (m.group(2)) {
                case "m" -> "am";
                case "re" -> "are";
                case "ve" -> "have";
                case "ll" -> "will";
                default -> "'d";
            }));
            else if (word.endsWith("'s") && S_IS_VERB.contains(word.substring(0, word.length() - 2)))
                out.addAll(List.of(word.substring(0, word.length() - 2), "'s"));
            else out.add(canonicalSpelling(word));
        }
        return out;
    }

    private static String canonicalSpelling(String word) {
        for (Spelling s : SPELLING) {
            Matcher m = s.from().matcher(word);
            if (m.find()) return m.replaceFirst(s.to());
        }
        return word;
    }

    private record Read(String key, int next) {}

    private record Cardinal(long value, int next, boolean ordinal) {}

    private static String at(List<String> list, int i) {
        return i >= 0 && i < list.size() ? list.get(i) : null;
    }

    private static boolean digits(String w) {
        return w.matches("\\d+");
    }

    /** Reads a run of number words and digits starting at i. "fifteen" -> 15, "oh seven seven" -> 077, "seven thirty" -> 730. */
    private static Read readNumber(List<String> list, int i) {
        StringBuilder out = new StringBuilder();
        int j = i;
        while (j < list.size()) {
            String w = list.get(j);
            String next = at(list, j + 1);
            if (digits(w) && !(next != null && SCALES.containsKey(next))) { out.append(w); j++; continue; }
            if (w.matches("\\d+(?:st|nd|rd|th)")) return new Read(out + trimZeros(w.substring(0, w.length() - 2)) + "th", j + 1);
            // "oh" is a digit only next to other digits; elsewhere it is an exclamation.
            if (w.equals("oh") || w.equals("o")) {
                if (out.isEmpty() && !(next != null && (UNITS.containsKey(next) || next.equals("double") || next.equals("oh") || digits(next)))) break;
                out.append('0'); j++; continue;
            }
            if (w.equals("double") && next != null && UNITS.containsKey(next) && UNITS.get(next) < 10) {
                out.append(UNITS.get(next).toString().repeat(2)); j += 2; continue;
            }
            Cardinal cardinal = readCardinal(list, j);
            if (cardinal != null) {
                if (cardinal.ordinal()) return new Read(out + Long.toString(cardinal.value()) + "th", cardinal.next());
                out.append(cardinal.value()); j = cardinal.next(); continue;
            }
            // "second" on its own is ambiguous but both sentences are read the same way.
            if (ORDINALS.containsKey(w)) return new Read(out + ORDINALS.get(w).toString() + "th", j + 1);
            break;
        }
        return j > i ? new Read(out.toString(), j) : null;
    }

    private static Cardinal small(List<String> list, int k) {
        String w = at(list, k);
        if (w == null) return null;
        if (TENS.containsKey(w)) {
            String n = at(list, k + 1);
            if (n != null && UNITS.containsKey(n) && UNITS.get(n) > 0 && UNITS.get(n) < 10) return new Cardinal(TENS.get(w) + UNITS.get(n), k + 2, false);
            if (n != null && ORDINALS.containsKey(n) && ORDINALS.get(n) < 10) return new Cardinal(TENS.get(w) + ORDINALS.get(n), k + 2, true);
            return new Cardinal(TENS.get(w), k + 1, false);
        }
        if (UNITS.containsKey(w)) return new Cardinal(UNITS.get(w), k + 1, false);
        // A run of digits too long for a number (an account number) is left as written.
        if (w.matches("\\d{1,15}")) return new Cardinal(Long.parseLong(w), k + 1, false);
        return null;
    }

    /** One spoken cardinal, optionally ending in an ordinal: "one hundred and five", "twenty first". */
    private static Cardinal readCardinal(List<String> list, int i) {
        Cardinal head = small(list, i);
        if (head == null || head.ordinal()) return head;
        long total = 0;
        long part = head.value();
        int j = head.next();
        boolean scaled = false;
        while (j < list.size() && SCALES.containsKey(list.get(j))) {
            int scale = SCALES.get(list.get(j));
            if (scale == 100) part *= 100;
            else { total += part * scale; part = 0; }
            scaled = true;
            j++;
            Cardinal rest = small(list, "and".equals(at(list, j)) ? j + 1 : j);
            if (rest == null) break;
            part += rest.value();
            j = rest.next();
            if (rest.ordinal()) return new Cardinal(total + part, j, true);
        }
        return scaled || !digits(list.get(i)) ? new Cardinal(total + part, j, false) : null;
    }

    private static String trimZeros(String number) {
        return number.replaceFirst("^0+(?=\\d)", "");
    }

    private static Spelling spelling(String from, String to) {
        return new Spelling(Pattern.compile(from), to);
    }

    private static Map<String, Integer> numbered(int start, String words, Map<String, Integer> extra) {
        Map<String, Integer> out = new java.util.HashMap<>(extra);
        int n = start;
        for (String w : words.split(" ")) out.put(w, n++);
        return Map.copyOf(out);
    }

    private static Map<String, String> pairs(String text) {
        Map<String, String> out = new java.util.HashMap<>();
        String[] parts = text.split(" ");
        for (int i = 0; i < parts.length; i += 2) out.put(parts[i], parts[i + 1]);
        return Map.copyOf(out);
    }
}
