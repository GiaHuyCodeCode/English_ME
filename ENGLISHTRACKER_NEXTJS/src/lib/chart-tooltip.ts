/** Hover band behind a bar; Recharts' own is a light grey slab. */
export const BAR_CURSOR = { fill: '#232B3B', fillOpacity: 0.5 };

/**
 * Tooltip look for the teacher's charts (dark theme). Recharts paints a white box by default, on which the theme's light
 * text cannot be read. Values keep their series colour; a chart whose series has none must also set itemStyle, or
 * Recharts writes the value in black.
 */
export const CHART_TOOLTIP = {
  contentStyle: {
    backgroundColor: '#131823',
    border: '1px solid #323D54',
    borderRadius: '8px',
    fontSize: '12px',
  },
  labelStyle: { color: '#F0F2F7' },
};
